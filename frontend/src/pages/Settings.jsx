import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Save, Loader2, Cpu, CheckCircle2, Sparkles, CreditCard, Zap, Puzzle, KeyRound, Copy, Download, Lock } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import { EXTENSION_RELEASE } from "@/lib/extensionRelease";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import Breadcrumbs from "@/components/Breadcrumbs";
import MarketplaceCards from "@/components/MarketplaceCards";
import ConnectMarketplaceModal from "@/components/ConnectMarketplaceModal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const DEFAULTS = {
  ai_provider: "gemini",
  image_service: "gemini",
  api_key: "",
  use_own_key: false,
  text_model: "",
  image_model: "gemini-3.1-flash-image-preview",
  default_marketplace: "amazon",
  brand_tone: "professional",
  language: "English",
  title_char_limit: 200,
  description_char_limit: 2000,
  default_export_format: "generic",
};

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function Settings() {
  const location = useLocation();
  const [form, setForm] = useState(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Extension guide / roadmap modal state
  const [connectModalMp, setConnectModalMp] = useState(null);

  // Subscription state
  const [subData, setSubData] = useState(null);
  const [upgradingPlan, setUpgradingPlan] = useState(null);

  const loadSubscription = async () => {
    try {
      const res = await api.get("/subscriptions/my-subscription");
      setSubData(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    Promise.all([
      api.get("/settings"),
      loadSubscription(),
    ]).then(([{ data }]) => {
      setForm({ ...DEFAULTS, ...data, api_key: "" });
      setLoading(false);
    }).catch(() => {
      setLoading(false);
      toast.error("Failed to load settings");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!loading && location.hash === "#billing") {
      document.getElementById("billing")?.scrollIntoView({ behavior: "smooth" });
    }
  }, [loading, location.hash]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const isPro = Boolean(subData?.extension_access || subData?.is_unlimited);

  const copyLicense = () => {
    if (!subData?.license_key) return;
    navigator.clipboard?.writeText(subData.license_key);
    toast.success("Extension license key copied");
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        ...form,
        title_char_limit: parseInt(form.title_char_limit, 10) || 200,
        description_char_limit: parseInt(form.description_char_limit, 10) || 2000,
      };
      await api.put("/settings", payload);
      setForm((f) => ({ ...f, api_key: "" }));
      toast.success("Settings saved successfully");
    } catch {
      toast.error("Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleUpgrade = async (planId) => {
    setUpgradingPlan(planId);
    try {
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        toast.error("Failed to load Razorpay SDK. Please check your internet connection.");
        setUpgradingPlan(null);
        return;
      }

      const { data: order } = await api.post("/subscriptions/create-order", { plan_id: planId });

      const options = {
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: "AI Listing Studio",
        description: `${order.plan_name} + Flipkart Extension License`,
        order_id: order.order_id,
        handler: async (response) => {
          try {
            await api.post("/subscriptions/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            toast.success(`Upgraded to ${order.plan_name}! Your extension license is now active.`);
            loadSubscription();
          } catch (err) {
            toast.error(err?.response?.data?.detail || "Payment verification failed");
          }
        },
        prefill: {},
        theme: {
          color: "#4F46E5",
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.detail || "Failed to initiate checkout");
    } finally {
      setUpgradingPlan(null);
    }
  };

  const handleCancelSub = async () => {
    if (!window.confirm("Are you sure you want to cancel your Pro subscription? Your Chrome Extension license will be deactivated.")) return;
    try {
      await api.post("/subscriptions/cancel");
      toast.success("Subscription cancelled");
      loadSubscription();
    } catch {
      toast.error("Failed to cancel subscription");
    }
  };

  const scrollToBilling = () => {
    document.getElementById("billing")?.scrollIntoView({ behavior: "smooth" });
  };

  if (loading) return <div className="h-64 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>;

  return (
    <div className="space-y-8 max-w-5xl pb-12" data-testid="settings-page">
      <Breadcrumbs items={[{ label: "Dashboard", to: "/dashboard" }, { label: "Settings & Billing" }]} />

      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-accent mb-2">Configuration, Billing &amp; License</p>
        <h1 className="font-heading font-black text-3xl sm:text-4xl tracking-tight">Settings &amp; Billing</h1>
        <p className="text-slate-400 text-sm mt-1">Manage your Pro plan, copy your Chrome Extension license key, and configure AI generation.</p>
      </div>

      {/* ---------------- Subscriptions, Billing & License Section ---------------- */}
      <div id="billing" className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 space-y-6 scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <CreditCard className="h-5 w-5 text-indigo-400" />
            <h2 className="font-heading font-bold text-lg text-slate-100">Subscription &amp; Extension License</h2>
          </div>
          <Badge className={isPro ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase text-xs" : "bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 uppercase text-xs"}>
            {subData?.plan_name || "Free Plan"}
          </Badge>
        </div>

        {/* Extension License Key Card */}
        {isPro && subData?.license_key ? (
          <div className="p-5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-[11px] font-mono uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" /> Active Chrome Extension License Key
              </p>
              <p className="font-mono text-lg font-bold text-white tracking-wider">{subData.license_key}</p>
              <p className="text-xs text-slate-400">
                {subData.current_period_end
                  ? `Valid until ${new Date(subData.current_period_end).toLocaleDateString()}`
                  : "Lifetime VIP access"}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button size="sm" variant="outline" onClick={copyLicense} className="border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10 text-xs">
                <Copy className="w-3.5 h-3.5 mr-1.5" /> Copy Key
              </Button>
              <Button asChild size="sm" className="bg-blue-600 hover:bg-blue-700 text-white text-xs">
                <a href={EXTENSION_RELEASE.downloadUrl} download={EXTENSION_RELEASE.fileName}>
                  <Download className="w-3.5 h-3.5 mr-1.5" /> Download v{EXTENSION_RELEASE.version}
                </a>
              </Button>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/60 flex items-start gap-3">
            <Lock className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-300">
              <strong className="text-slate-100">Chrome Extension License locked.</strong> Upgrade to Monthly Pro (₹100/mo) or Yearly Pro (₹1,000/yr) below to automatically receive your <span className="font-mono text-indigo-300">FLS-XXXX-XXXX-XXXX</span> license key and download Flipkart Listing Studio v{EXTENSION_RELEASE.version}.
            </div>
          </div>
        )}

        {/* Current Usage Progress */}
        <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/60 space-y-3">
          <div className="flex justify-between text-xs text-slate-300">
            <span className="flex items-center gap-1.5 font-medium">
              <Zap className="w-4 h-4 text-amber-400" /> AI Generation Usage
            </span>
            <span>
              {subData?.usage_count ?? 0} / {subData?.is_unlimited ? "Unlimited" : subData?.limit ?? 1} Generations Used
            </span>
          </div>

          {!subData?.is_unlimited && (
            <Progress value={Math.min(100, (((subData?.usage_count || 0) / (subData?.limit || 1)) * 100))} className="h-2 bg-slate-800" />
          )}
        </div>

        {/* Plan Upgrade Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Monthly Pro */}
          <div className={`p-5 rounded-xl border flex flex-col justify-between space-y-4 ${
            subData?.plan_id === "monthly_pro" ? "border-indigo-500 bg-indigo-500/5 ring-1 ring-indigo-500" : "border-slate-800 bg-slate-950/60"
          }`}>
            <div>
              <div className="flex justify-between items-start">
                <h4 className="font-bold text-slate-100 text-lg">Monthly Pro</h4>
                <div className="text-xl font-extrabold text-indigo-400">₹100<span className="text-xs font-normal text-slate-400">/mo</span></div>
              </div>
              <ul className="text-xs text-slate-300 space-y-2 mt-3">
                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> Unlimited AI Generations</li>
                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> Flipkart Listing Studio v{EXTENSION_RELEASE.version} + License Key</li>
                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> Priority Processing Queue &amp; Bulk Exports</li>
              </ul>
            </div>

            {subData?.plan_id === "monthly_pro" ? (
              <Button variant="outline" disabled className="w-full text-xs border-emerald-500/30 text-emerald-400 bg-emerald-500/10">
                Active Plan
              </Button>
            ) : (
              <Button
                onClick={() => handleUpgrade("monthly_pro")}
                disabled={upgradingPlan === "monthly_pro"}
                className="w-full text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                {upgradingPlan === "monthly_pro" ? "Processing..." : "Upgrade to Monthly Pro (₹100)"}
              </Button>
            )}
          </div>

          {/* Yearly Pro */}
          <div className={`p-5 rounded-xl border flex flex-col justify-between space-y-4 relative overflow-hidden ${
            subData?.plan_id === "yearly_pro" ? "border-purple-500 bg-purple-500/5 ring-1 ring-purple-500" : "border-purple-500/40 bg-slate-950/60"
          }`}>
            <div>
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h4 className="font-bold text-slate-100 text-lg flex items-center gap-1.5">
                    Yearly Pro <Sparkles className="w-4 h-4 text-amber-300" />
                  </h4>
                  <Badge className="mt-1 bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px]">Save ₹200 · Best Value</Badge>
                </div>
                <div className="text-xl font-extrabold text-purple-400">₹1,000<span className="text-xs font-normal text-slate-400">/yr</span></div>
              </div>
              <ul className="text-xs text-slate-300 space-y-2 mt-3">
                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> Everything in Monthly Pro</li>
                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> Advanced Dashboard Analytics</li>
                <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> Early Access to Amazon &amp; Meesho Extensions</li>
              </ul>
            </div>

            {subData?.plan_id === "yearly_pro" ? (
              <Button variant="outline" disabled className="w-full text-xs border-emerald-500/30 text-emerald-400 bg-emerald-500/10">
                Active Plan
              </Button>
            ) : (
              <Button
                onClick={() => handleUpgrade("yearly_pro")}
                disabled={upgradingPlan === "yearly_pro"}
                className="w-full text-xs font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white"
              >
                {upgradingPlan === "yearly_pro" ? "Processing..." : "Upgrade to Yearly Pro (₹1,000)"}
              </Button>
            )}
          </div>
        </div>

        {subData && subData.plan_id !== "free" && (
          <div className="flex justify-end pt-2">
            <Button variant="ghost" onClick={handleCancelSub} className="text-xs text-rose-400 hover:bg-rose-500/10">
              Cancel Subscription
            </Button>
          </div>
        )}
      </div>

      {/* ---------------- Browser Extensions & Listing Tools Section ---------------- */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Puzzle className="h-5 w-5 text-blue-400" />
            <h2 className="font-heading font-bold text-lg text-slate-100">Browser Extensions &amp; Listing Tools</h2>
          </div>
          <p className="text-xs text-slate-400">No Seller API keys, OAuth apps, or OTP required</p>
        </div>

        <MarketplaceCards
          isPro={isPro}
          onConnect={(mp) => setConnectModalMp(mp)}
          onUpgrade={scrollToBilling}
        />
      </div>

      {/* ---------------- AI Engine & Image Generation Provider Section ---------------- */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-4">
          <Cpu className="h-5 w-5 text-indigo-400" />
          <h2 className="font-heading font-bold text-lg text-slate-100">AI &amp; Image Generation Engine</h2>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label className="text-xs text-slate-300">Image Generation Provider</Label>
            <Select value={form.image_service || "gemini"} onValueChange={(v) => set("image_service", v)}>
              <SelectTrigger className="rounded-xl bg-slate-950 border-slate-800 text-slate-100">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-800 text-slate-100">
                <SelectItem value="gemini">Google Gemini (Imagen 3)</SelectItem>
                <SelectItem value="huggingface">HuggingFace (FLUX.1 / SD)</SelectItem>
                <SelectItem value="pollinations">Pollinations AI (Fast)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs text-slate-300">Default Brand Tone</Label>
            <Select value={form.brand_tone || "professional"} onValueChange={(v) => set("brand_tone", v)}>
              <SelectTrigger className="rounded-xl bg-slate-950 border-slate-800 text-slate-100">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-800 text-slate-100">
                <SelectItem value="professional">Professional &amp; Premium</SelectItem>
                <SelectItem value="engaging">Engaging &amp; Casual</SelectItem>
                <SelectItem value="luxury">Luxury &amp; High-End</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button onClick={handleSave} disabled={saving} className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium flex items-center gap-2">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Settings
          </Button>
        </div>
      </div>

      {/* Extension Install Guide / License / Roadmap Modal */}
      <ConnectMarketplaceModal
        isOpen={!!connectModalMp}
        onClose={() => setConnectModalMp(null)}
        marketplace={connectModalMp}
        isPro={isPro}
        licenseKey={subData?.license_key || null}
        onUpgrade={scrollToBilling}
      />
    </div>
  );
}
