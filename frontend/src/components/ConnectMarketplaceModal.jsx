import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MarketplaceIcon } from "@/components/MarketplaceIcons";
import { EXTENSION_RELEASE } from "@/lib/extensionRelease";
import { toast } from "sonner";
import { Download, ShieldCheck, Copy, CheckCircle2, Clock, FileSpreadsheet, KeyRound, Lock, Crown } from "lucide-react";

export default function ConnectMarketplaceModal({
  isOpen,
  onClose,
  marketplace,
  isPro = false,
  licenseKey = null,
  onUpgrade,
}) {
  if (!marketplace) return null;

  const isFlipkart = marketplace === "flipkart";
  const mpName = marketplace.charAt(0).toUpperCase() + marketplace.slice(1);

  const copyText = (label, value) => {
    if (!value) return;
    navigator.clipboard?.writeText(value);
    toast.success(`${label} copied`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg bg-slate-900 border-slate-800 text-slate-100 max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
              <MarketplaceIcon marketplace={marketplace} className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <DialogTitle className="text-lg font-bold">
                  {isFlipkart ? `${EXTENSION_RELEASE.name} v${EXTENSION_RELEASE.version}` : `${mpName} Extension`}
                </DialogTitle>
                <Badge
                  variant="outline"
                  className={
                    isFlipkart
                      ? isPro
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 text-[10px]"
                        : "bg-indigo-500/15 text-indigo-300 border-indigo-500/30 text-[10px]"
                      : "bg-amber-500/10 text-amber-300 border-amber-500/30 text-[10px]"
                  }
                >
                  {isFlipkart ? (isPro ? "PRO UNLOCKED" : "PRO PLAN") : "COMING SOON"}
                </Badge>
              </div>
              <DialogDescription className="text-slate-400 text-xs">
                {isFlipkart
                  ? "Chrome Extension (MV3) — works directly inside seller.flipkart.com without API keys."
                  : `Direct Chrome extension support for ${mpName} is on our roadmap.`}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {isFlipkart ? (
          <div className="space-y-4">
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/25 rounded-xl text-xs text-emerald-200 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
              <div>
                <strong>100% Browser-Local Security:</strong> Never asks for your Seller Hub password, OTP, PAN, or bank details. Templates and photos stay in your own Chrome storage.
              </div>
            </div>

            {isPro ? (
              <div className="space-y-3">
                {licenseKey && (
                  <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                        <KeyRound className="w-3.5 h-3.5" /> Your Extension License Key
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText("License key", licenseKey)}
                        className="text-[11px] text-indigo-300 hover:text-white flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3" /> Copy
                      </button>
                    </div>
                    <p className="font-mono text-sm font-bold text-white tracking-wider">{licenseKey}</p>
                  </div>
                )}

                <Button
                  asChild
                  className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center justify-center gap-2"
                >
                  <a href={EXTENSION_RELEASE.downloadUrl} download={EXTENSION_RELEASE.fileName}>
                    <Download className="w-4 h-4" /> Download {EXTENSION_RELEASE.fileName} ({EXTENSION_RELEASE.sizeLabel})
                  </a>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <Button
                  asChild
                  className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center justify-center gap-2"
                >
                  <a href={EXTENSION_RELEASE.downloadUrl} download={EXTENSION_RELEASE.fileName}>
                    <Download className="w-4 h-4" /> Download &amp; Try 1 Free Listing ({EXTENSION_RELEASE.sizeLabel})
                  </a>
                </Button>
                <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/30 space-y-3">
                  <div className="flex items-start gap-2.5 text-xs text-indigo-100">
                    <Crown className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-sm text-white">Want Unlimited Listings?</p>
                      <p className="text-indigo-200/80 mt-0.5">
                        Upgrade to Pro to get your personal <strong>FLS-XXXX-XXXX-XXXX</strong> license key for unlimited auto-fills, bulk queues &amp; AI Writer.
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    onClick={() => {
                      onClose?.();
                      onUpgrade?.();
                    }}
                    className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center justify-center gap-2"
                  >
                    <Lock className="w-4 h-4" /> Upgrade — ₹100/mo or ₹1,000/yr
                  </Button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">5-Step Installation Guide</p>
              <ol className="space-y-2">
                {EXTENSION_RELEASE.installSteps.map((step, i) => (
                  <li key={step.title} className="flex gap-3 p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80 text-xs">
                    <span className="h-5 w-5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/40 font-bold flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-slate-100">{step.title}</p>
                      <p className="text-slate-400 mt-0.5">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">SHA-256 Checksum</span>
                <button
                  type="button"
                  onClick={() => copyText("SHA-256 checksum", EXTENSION_RELEASE.sha256)}
                  className="text-[11px] text-blue-400 hover:text-blue-300 flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" /> Copy
                </button>
              </div>
              <p className="font-mono text-[10px] text-slate-300 break-all">{EXTENSION_RELEASE.sha256}</p>
            </div>

            <div className="text-[11px] text-slate-400 space-y-1">
              <p className="font-semibold text-slate-300">Extension Permissions</p>
              {EXTENSION_RELEASE.permissions.map((perm) => (
                <p key={perm} className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{perm}</span>
                </p>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 flex items-start gap-2.5">
              <Clock className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <div className="space-y-1">
                <p className="font-semibold">Roadmap Extension</p>
                <p className="text-amber-100/80 leading-relaxed">
                  Direct browser extension support for {mpName} is currently in development. Yearly Pro members receive roadmap extensions as soon as they ship.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs text-slate-300">
              <p className="font-semibold text-slate-100 flex items-center gap-1.5">
                <FileSpreadsheet className="w-4 h-4 text-blue-400" /> What you can use today
              </p>
              <p>• Generate compliant {mpName} titles, highlights, descriptions &amp; keywords inside AI Listing Studio.</p>
              <p>• Export structured CSV / XLSX sheets from the Exports page.</p>
              <p>• Unlock the live Flipkart Chrome Extension v{EXTENSION_RELEASE.version} with Pro.</p>
            </div>
          </div>
        )}

        <div className="flex justify-end pt-3 border-t border-slate-800">
          <Button type="button" variant="outline" onClick={onClose} className="border-slate-700 text-slate-200 hover:bg-slate-800">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
