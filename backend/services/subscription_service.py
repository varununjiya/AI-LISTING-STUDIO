"""Subscription, Billing & Extension License Service with Razorpay Integration.

Manages subscription plans:
- Free Plan: 1 AI generation trial (web workspace only)
- Monthly Pro: ₹100/month — Unlimited AI generations + Flipkart Listing Studio Chrome Extension license
- Yearly Pro: ₹1,000/year — Everything in Monthly Pro + Dashboard Analytics (save ₹200/yr)

Security:
- Fails closed (HTTP 503) if live Razorpay credentials are not configured (no mock payment bypass).
- Always verifies HMAC-SHA256 payment and webhook signatures.
- Issues and verifies FLS-XXXX-XXXX-XXXX license keys for paid Chrome Extension access.
"""
from __future__ import annotations

import hashlib
import hmac
import json
import logging
import os
import secrets
import uuid
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional

import httpx
from fastapi import HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase

logger = logging.getLogger("subscription_service")

PLANS: Dict[str, Dict[str, Any]] = {
    "free": {
        "name": "Free Plan",
        "price": 0,
        "period": "lifetime",
        "limit": 1,
        "priority_queue": False,
        "analytics": False,
        "extension_access": False,
    },
    "monthly_pro": {
        "name": "Monthly Pro",
        "price": 100,  # INR 100
        "amount_paise": 10000,
        "period": "monthly",
        "limit": -1,  # Unlimited
        "priority_queue": True,
        "analytics": False,
        "extension_access": True,
    },
    "yearly_pro": {
        "name": "Yearly Pro",
        "price": 1000,  # INR 1000 (save INR 200 vs monthly)
        "amount_paise": 100000,
        "period": "yearly",
        "limit": -1,  # Unlimited
        "priority_queue": True,
        "analytics": True,
        "extension_access": True,
    },
}


def _razorpay_credentials() -> tuple[str, str, str]:
    """Read Razorpay env vars dynamically so runtime env updates take effect."""
    key_id = os.getenv("RAZORPAY_KEY_ID", "").strip()
    key_secret = os.getenv("RAZORPAY_KEY_SECRET", "").strip()
    webhook_secret = os.getenv("RAZORPAY_WEBHOOK_SECRET", "").strip()
    return key_id, key_secret, webhook_secret


def _is_razorpay_configured(key_id: str, key_secret: str) -> bool:
    if not key_id or not key_secret:
        return False
    if key_id.startswith("rzp_test_mock") or key_secret.startswith("mock_"):
        return False
    return True


def _generate_license_key() -> str:
    """Generate a readable FLS-XXXX-XXXX-XXXX license key."""
    alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    parts = ["".join(secrets.choice(alphabet) for _ in range(4)) for _ in range(3)]
    return f"FLS-{'-'.join(parts)}"


class SubscriptionService:
    """Manages subscription creation, Razorpay verification, usage limits, and extension licenses."""

    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db

    async def _is_admin_email(self, user_id: str) -> bool:
        admin_emails = [
            e.strip().lower()
            for e in os.getenv("ADMIN_EMAILS", "").split(",")
            if e.strip()
        ]
        if not admin_emails:
            return False
        user_doc = await self.db.users.find_one(
            {"user_id": user_id}, {"_id": 0, "email": 1}
        )
        return bool(user_doc and user_doc.get("email", "").lower() in admin_emails)

    async def _ensure_license_key(
        self, user_id: str, plan_id: str, expires_at: Optional[str]
    ) -> str:
        """Return the user's active license key or create a new one."""
        existing = await self.db.extension_licenses.find_one(
            {"user_id": user_id, "status": "active"}, {"_id": 0}
        )
        now = datetime.now(timezone.utc).isoformat()
        if existing and existing.get("license_key"):
            await self.db.extension_licenses.update_one(
                {"license_key": existing["license_key"]},
                {
                    "$set": {
                        "plan_id": plan_id,
                        "expires_at": expires_at,
                        "updated_at": now,
                    }
                },
            )
            return existing["license_key"]

        license_key = _generate_license_key()
        await self.db.extension_licenses.insert_one(
            {
                "id": f"lic_{uuid.uuid4().hex[:12]}",
                "user_id": user_id,
                "license_key": license_key,
                "plan_id": plan_id,
                "status": "active",
                "expires_at": expires_at,
                "created_at": now,
                "updated_at": now,
            }
        )
        return license_key

    async def get_user_subscription(self, user_id: str) -> Dict[str, Any]:
        """Fetch active user subscription or default to Free Plan."""
        if await self._is_admin_email(user_id):
            license_key = await self._ensure_license_key(user_id, "yearly_pro", None)
            return {
                "user_id": user_id,
                "plan_id": "yearly_pro",
                "plan_name": "Pro Plan (VIP Admin)",
                "status": "active",
                "limit": -1,
                "is_unlimited": True,
                "priority_queue": True,
                "analytics": True,
                "extension_access": True,
                "license_key": license_key,
                "current_period_end": None,
            }

        sub = await self.db.subscriptions.find_one(
            {"user_id": user_id, "status": "active"}, {"_id": 0}
        )
        now = datetime.now(timezone.utc)

        if sub:
            expires_at = sub.get("current_period_end")
            if isinstance(expires_at, str):
                expires_at = datetime.fromisoformat(expires_at)
            if expires_at and expires_at.tzinfo is None:
                expires_at = expires_at.replace(tzinfo=timezone.utc)

            if expires_at and expires_at < now:
                await self.db.subscriptions.update_one(
                    {"user_id": user_id, "id": sub.get("id")},
                    {"$set": {"status": "expired", "updated_at": now.isoformat()}},
                )
                await self.db.extension_licenses.update_many(
                    {"user_id": user_id, "status": "active"},
                    {"$set": {"status": "expired", "updated_at": now.isoformat()}},
                )
                sub = None

        if not sub:
            return {
                "user_id": user_id,
                "plan_id": "free",
                "plan_name": PLANS["free"]["name"],
                "status": "active",
                "limit": PLANS["free"]["limit"],
                "is_unlimited": False,
                "priority_queue": False,
                "analytics": False,
                "extension_access": False,
                "license_key": None,
                "current_period_end": None,
            }

        plan_id = sub.get("plan_id", "free")
        plan_info = PLANS.get(plan_id, PLANS["free"])
        extension_access = bool(plan_info.get("extension_access"))
        license_key = None
        if extension_access:
            license_key = await self._ensure_license_key(
                user_id, plan_id, sub.get("current_period_end")
            )

        return {
            **sub,
            "plan_name": plan_info["name"],
            "limit": plan_info["limit"],
            "is_unlimited": plan_info["limit"] == -1,
            "priority_queue": plan_info["priority_queue"],
            "analytics": plan_info["analytics"],
            "extension_access": extension_access,
            "license_key": license_key,
        }

    async def get_license_info(self, user_id: str) -> Dict[str, Any]:
        """Return extension license status for the authenticated user."""
        sub = await self.get_user_subscription(user_id)
        if not sub.get("extension_access"):
            return {
                "has_license": False,
                "status": "upgrade_required",
                "license_key": None,
                "plan_id": sub["plan_id"],
                "plan_name": sub["plan_name"],
                "expires_at": None,
            }
        return {
            "has_license": True,
            "status": "active",
            "license_key": sub["license_key"],
            "plan_id": sub["plan_id"],
            "plan_name": sub["plan_name"],
            "expires_at": sub.get("current_period_end"),
        }

    async def verify_license_key(self, license_key: str) -> Dict[str, Any]:
        """Verify an FLS-XXXX-XXXX-XXXX license key for the Chrome Extension."""
        normalized = (license_key or "").strip().upper()
        if not normalized.startswith("FLS-"):
            return {"valid": False, "reason": "Invalid license key format"}

        lic = await self.db.extension_licenses.find_one(
            {"license_key": normalized}, {"_id": 0}
        )
        if not lic or lic.get("status") != "active":
            return {"valid": False, "reason": "License key not found or inactive"}

        expires_at = lic.get("expires_at")
        if expires_at:
            exp_dt = datetime.fromisoformat(expires_at)
            if exp_dt.tzinfo is None:
                exp_dt = exp_dt.replace(tzinfo=timezone.utc)
            if exp_dt < datetime.now(timezone.utc):
                await self.db.extension_licenses.update_one(
                    {"license_key": normalized},
                    {"$set": {"status": "expired", "updated_at": datetime.now(timezone.utc).isoformat()}},
                )
                return {"valid": False, "reason": "License key expired"}

        plan_id = lic.get("plan_id", "monthly_pro")
        return {
            "valid": True,
            "plan_id": plan_id,
            "plan_name": PLANS.get(plan_id, {}).get("name", "Pro"),
            "expires_at": expires_at,
        }

    async def check_and_increment_usage(
        self, user_id: str, action: str, details: Optional[Dict[str, Any]] = None
    ) -> bool:
        """Verify usage limits before executing AI generation and log usage."""
        sub = await self.get_user_subscription(user_id)

        if not sub["is_unlimited"]:
            usage_count = await self.db.ai_generations.count_documents({"user_id": user_id})
            if usage_count >= sub["limit"]:
                raise HTTPException(
                    status_code=402,
                    detail=(
                        f"Free plan limit of {sub['limit']} AI generation reached. "
                        "Upgrade to Monthly Pro (₹100/mo) or Yearly Pro (₹1,000/yr) for unlimited access + Chrome Extension."
                    ),
                )

        now = datetime.now(timezone.utc).isoformat()
        await self.db.ai_generations.insert_one(
            {
                "id": f"gen_{os.urandom(8).hex()}",
                "user_id": user_id,
                "action": action,
                "created_at": now,
                "details": details or {},
            }
        )
        await self.db.usage_logs.insert_one(
            {
                "id": f"log_{os.urandom(8).hex()}",
                "user_id": user_id,
                "action": action,
                "plan_id": sub["plan_id"],
                "created_at": now,
            }
        )
        return True

    async def create_razorpay_order(self, user_id: str, plan_id: str) -> Dict[str, Any]:
        """Create a real Razorpay order for Monthly Pro or Yearly Pro (fails closed if unconfigured)."""
        if plan_id not in ("monthly_pro", "yearly_pro"):
            raise HTTPException(status_code=400, detail="Invalid subscription plan")

        key_id, key_secret, _ = _razorpay_credentials()
        if not _is_razorpay_configured(key_id, key_secret):
            raise HTTPException(
                status_code=503,
                detail="Payment gateway is not configured yet. Please contact support.",
            )

        plan = PLANS[plan_id]
        amount_paise = plan["amount_paise"]
        receipt = f"rcpt_{uuid.uuid4().hex[:12]}"

        order_payload = {
            "amount": amount_paise,
            "currency": "INR",
            "receipt": receipt,
            "notes": {"user_id": user_id, "plan_id": plan_id},
        }

        try:
            async with httpx.AsyncClient() as client:
                resp = await client.post(
                    "https://api.razorpay.com/v1/orders",
                    auth=(key_id, key_secret),
                    json=order_payload,
                    timeout=10.0,
                )
        except Exception as exc:
            logger.error("Razorpay order creation request failed: %s", exc)
            raise HTTPException(status_code=502, detail="Unable to reach Razorpay. Please try again.")

        if resp.status_code not in (200, 201):
            logger.error("Razorpay order creation rejected (%s): %s", resp.status_code, resp.text)
            raise HTTPException(status_code=502, detail="Razorpay rejected order creation.")

        order_id = resp.json()["id"]

        await self.db.subscriptions.insert_one(
            {
                "id": f"sub_{uuid.uuid4().hex[:12]}",
                "user_id": user_id,
                "plan_id": plan_id,
                "razorpay_order_id": order_id,
                "amount": plan["price"],
                "currency": "INR",
                "status": "pending",
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
        )

        return {
            "order_id": order_id,
            "key_id": key_id,
            "amount": amount_paise,
            "currency": "INR",
            "plan_id": plan_id,
            "plan_name": plan["name"],
        }

    async def create_razorpay_subscription(self, user_id: str, plan_id: str) -> Dict[str, Any]:
        """Create a recurring Razorpay Subscription via /v1/subscriptions API."""
        if plan_id not in ("monthly_pro", "yearly_pro"):
            raise HTTPException(status_code=400, detail="Invalid subscription plan")

        key_id, key_secret, _ = _razorpay_credentials()
        if not _is_razorpay_configured(key_id, key_secret):
            raise HTTPException(
                status_code=503,
                detail="Recurring payment gateway is not configured yet.",
            )

        plan = PLANS[plan_id]
        rzp_plan_id = os.getenv(f"RAZORPAY_{plan_id.upper()}_PLAN_ID", "").strip()
        if not rzp_plan_id:
            raise HTTPException(
                status_code=503,
                detail=f"Missing RAZORPAY_{plan_id.upper()}_PLAN_ID configuration.",
            )

        total_count = 12 if plan_id == "monthly_pro" else 1
        try:
            async with httpx.AsyncClient() as client:
                resp = await client.post(
                    "https://api.razorpay.com/v1/subscriptions",
                    auth=(key_id, key_secret),
                    json={
                        "plan_id": rzp_plan_id,
                        "total_count": total_count,
                        "quantity": 1,
                        "customer_notify": 1,
                        "notes": {"user_id": user_id, "plan_id": plan_id},
                    },
                    timeout=10.0,
                )
        except Exception as exc:
            logger.error("Razorpay subscription request failed: %s", exc)
            raise HTTPException(status_code=502, detail="Unable to reach Razorpay. Please try again.")

        if resp.status_code not in (200, 201):
            logger.error("Razorpay subscription rejected (%s): %s", resp.status_code, resp.text)
            raise HTTPException(status_code=502, detail="Razorpay rejected subscription creation.")

        sub_id = resp.json()["id"]
        await self.db.subscriptions.insert_one(
            {
                "id": f"sub_{uuid.uuid4().hex[:12]}",
                "user_id": user_id,
                "plan_id": plan_id,
                "razorpay_subscription_id": sub_id,
                "amount": plan["price"],
                "currency": "INR",
                "status": "pending",
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
        )

        return {
            "subscription_id": sub_id,
            "key_id": key_id,
            "amount": plan["amount_paise"],
            "currency": "INR",
            "plan_id": plan_id,
            "plan_name": plan["name"],
        }

    async def _activate_subscription(
        self, user_id: str, razorpay_order_id: str, razorpay_payment_id: str
    ) -> Dict[str, Any]:
        """Activate a verified pending subscription order and issue an extension license key."""
        pending_sub = await self.db.subscriptions.find_one(
            {"user_id": user_id, "razorpay_order_id": razorpay_order_id}
        )
        if not pending_sub:
            raise HTTPException(status_code=404, detail="Pending subscription order not found")

        plan_id = pending_sub.get("plan_id")
        if plan_id not in ("monthly_pro", "yearly_pro"):
            raise HTTPException(status_code=400, detail="Invalid plan on pending order")

        now = datetime.now(timezone.utc)
        duration_days = 365 if plan_id == "yearly_pro" else 30
        expires_at = (now + timedelta(days=duration_days)).isoformat()

        # Idempotent: avoid double-cancelling if already activated for this exact payment
        if pending_sub.get("status") == "active" and pending_sub.get("razorpay_payment_id") == razorpay_payment_id:
            return await self.get_user_subscription(user_id)

        await self.db.subscriptions.update_many(
            {"user_id": user_id, "status": "active", "id": {"$ne": pending_sub["id"]}},
            {"$set": {"status": "cancelled", "updated_at": now.isoformat()}},
        )

        await self.db.subscriptions.update_one(
            {"user_id": user_id, "id": pending_sub["id"]},
            {
                "$set": {
                    "razorpay_payment_id": razorpay_payment_id,
                    "status": "active",
                    "current_period_start": now.isoformat(),
                    "current_period_end": expires_at,
                    "updated_at": now.isoformat(),
                }
            },
        )

        await self._ensure_license_key(user_id, plan_id, expires_at)
        return await self.get_user_subscription(user_id)

    async def verify_payment(
        self,
        user_id: str,
        razorpay_order_id: str,
        razorpay_payment_id: str,
        razorpay_signature: str,
    ) -> Dict[str, Any]:
        """Strictly verify Razorpay HMAC-SHA256 payment signature before activating plan."""
        key_id, key_secret, _ = _razorpay_credentials()
        if not _is_razorpay_configured(key_id, key_secret):
            raise HTTPException(status_code=503, detail="Payment gateway is not configured.")

        if not razorpay_order_id or not razorpay_payment_id or not razorpay_signature:
            raise HTTPException(status_code=400, detail="Missing payment verification fields")

        msg = f"{razorpay_order_id}|{razorpay_payment_id}"
        expected_sig = hmac.new(
            key_secret.encode("utf-8"),
            msg.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        if not hmac.compare_digest(expected_sig, razorpay_signature):
            raise HTTPException(status_code=400, detail="Invalid Razorpay payment signature")

        return await self._activate_subscription(user_id, razorpay_order_id, razorpay_payment_id)

    async def verify_and_process_webhook(self, body_bytes: bytes, signature: str) -> Dict[str, Any]:
        """Strictly verify Razorpay webhook HMAC-SHA256 signature and process lifecycle events."""
        _, _, webhook_secret = _razorpay_credentials()
        if not webhook_secret or webhook_secret.startswith("mock_"):
            raise HTTPException(status_code=503, detail="Webhook secret is not configured.")

        if not signature:
            raise HTTPException(status_code=400, detail="Missing X-Razorpay-Signature header")

        expected_sig = hmac.new(
            webhook_secret.encode("utf-8"),
            body_bytes,
            hashlib.sha256,
        ).hexdigest()
        if not hmac.compare_digest(expected_sig, signature):
            raise HTTPException(status_code=400, detail="Invalid webhook signature")

        event = json.loads(body_bytes.decode("utf-8")) if body_bytes else {}
        event_name = event.get("event", "")
        payment = event.get("payload", {}).get("payment", {}).get("entity", {})
        order_id = payment.get("order_id")
        payment_id = payment.get("id", "")
        notes = payment.get("notes") or {}
        user_id = notes.get("user_id")

        if event_name == "payment.captured" and user_id and order_id and payment_id:
            await self._activate_subscription(user_id, order_id, payment_id)
            return {"status": "success", "event": event_name}

        if event_name in ("subscription.cancelled", "subscription.halted"):
            sub_entity = event.get("payload", {}).get("subscription", {}).get("entity", {})
            sub_notes = sub_entity.get("notes") or {}
            sub_user = sub_notes.get("user_id")
            if sub_user:
                await self.cancel_subscription(sub_user)
                return {"status": "cancelled", "event": event_name}

        return {"status": "ignored", "event": event_name}

    async def cancel_subscription(self, user_id: str) -> Dict[str, Any]:
        """Cancel active subscription and deactivate its Chrome Extension license."""
        now = datetime.now(timezone.utc).isoformat()
        await self.db.subscriptions.update_many(
            {"user_id": user_id, "status": "active"},
            {"$set": {"status": "cancelled", "updated_at": now}},
        )
        await self.db.extension_licenses.update_many(
            {"user_id": user_id, "status": "active"},
            {"$set": {"status": "cancelled", "updated_at": now}},
        )
        return await self.get_user_subscription(user_id)
