import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MarketplaceIcon } from "@/components/MarketplaceIcons";
import { EXTENSION_RELEASE } from "@/lib/extensionRelease";
import { toast } from "sonner";
import { Copy, Download, ExternalLink, CheckCircle2, Clock } from "lucide-react";

export default function PushListingModal({ isOpen, onClose, marketplace, product }) {
  if (!product || !marketplace) return null;

  const mp = marketplace.toLowerCase();
  const isFlipkart = mp === "flipkart";
  const listing = product.listing || {};

  const bundleTitle =
    mp === "flipkart"
      ? listing.flipkart_title
      : mp === "amazon"
      ? listing.amazon_title
      : listing.meesho_title;
  const bundleBullets =
    mp === "flipkart"
      ? listing.flipkart_highlights
      : mp === "amazon"
      ? listing.amazon_bullets
      : listing.meesho_highlights;
  const bundleDesc =
    mp === "flipkart"
      ? listing.flipkart_description
      : mp === "amazon"
      ? listing.amazon_description
      : listing.meesho_description;
  const bundleKeywords =
    mp === "flipkart"
      ? listing.flipkart_search_keywords
      : mp === "amazon"
      ? listing.amazon_backend_keywords || listing.amazon_search_terms
      : listing.meesho_tags;

  const asText = (v) => (Array.isArray(v) ? v.join("\n") : v || "");

  const copyText = (label, text) => {
    if (!text) return toast.error(`No ${label} generated yet`);
    navigator.clipboard?.writeText(text);
    toast.success(`${label} copied`);
  };

  const copyAll = () => {
    const parts = [
      bundleTitle ? `TITLE:\n${asText(bundleTitle)}` : "",
      bundleBullets ? `HIGHLIGHTS:\n${asText(bundleBullets)}` : "",
      bundleDesc ? `DESCRIPTION:\n${asText(bundleDesc)}` : "",
      bundleKeywords ? `SEARCH KEYWORDS:\n${asText(bundleKeywords)}` : "",
    ].filter(Boolean);
    if (!parts.length) return toast.error("Generate listing copy first");
    navigator.clipboard?.writeText(parts.join("\n\n"));
    toast.success(`Full ${mp.toUpperCase()} bundle copied`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-xl bg-slate-900 text-slate-100 border-slate-800 p-6 space-y-5 rounded-2xl shadow-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
              <MarketplaceIcon marketplace={mp} className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <DialogTitle className="text-lg font-bold text-slate-100">
                  {isFlipkart ? "Fill with Flipkart Extension" : `Copy Ready for ${mp.toUpperCase()}`}
                </DialogTitle>
                <Badge
                  variant="outline"
                  className={
                    isFlipkart
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 text-[10px]"
                      : "bg-amber-500/10 text-amber-300 border-amber-500/30 text-[10px]"
                  }
                >
                  {isFlipkart ? `v${EXTENSION_RELEASE.version}` : "Extension Soon"}
                </Badge>
              </div>
              <DialogDescription className="text-xs text-slate-400">
                {isFlipkart
                  ? "Copy your generated listing fields or download the Chrome extension to auto-fill Seller Hub safely without API keys."
                  : `Direct ${mp.toUpperCase()} Chrome extension is coming soon. Copy your verified listing bundle below.`}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-2.5">
          {[
            { label: "Title", value: asText(bundleTitle) },
            { label: "Description", value: asText(bundleDesc) },
            { label: "Keywords / Tags", value: asText(bundleKeywords) },
          ].map((row) => (
            <div
              key={row.label}
              className="flex items-start justify-between gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800"
            >
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{row.label}</p>
                <p className="text-xs text-slate-200 mt-1 line-clamp-2">{row.value || "Not generated yet"}</p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => copyText(row.label, row.value)}
                className="shrink-0 text-xs border-slate-700 hover:bg-slate-800 text-slate-200"
              >
                <Copy className="w-3.5 h-3.5 mr-1" /> Copy
              </Button>
            </div>
          ))}
        </div>

        {isFlipkart ? (
          <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/25 text-xs text-blue-100 space-y-2">
            <p className="font-semibold flex items-center gap-1.5 text-blue-300">
              <CheckCircle2 className="w-4 h-4" /> How to fill on Flipkart Seller Hub
            </p>
            <p>1. Open your product tab on <strong>seller.flipkart.com</strong>.</p>
            <p>2. Launch <strong>Flipkart Listing Studio</strong> from your Chrome toolbar.</p>
            <p>3. Use your saved template to fill attributes &amp; the AI Writer tab to fill Description + Search Keywords.</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button asChild size="sm" className="bg-blue-600 hover:bg-blue-700 text-white text-xs">
                <a href={EXTENSION_RELEASE.downloadUrl} download={EXTENSION_RELEASE.fileName}>
                  <Download className="w-3.5 h-3.5 mr-1" /> Download Extension (.zip)
                </a>
              </Button>
              <Button asChild size="sm" variant="outline" className="border-blue-500/40 text-blue-200 hover:bg-blue-500/10 text-xs">
                <a href="https://seller.flipkart.com/" target="_blank" rel="noreferrer">
                  <ExternalLink className="w-3.5 h-3.5 mr-1" /> Open Seller Hub
                </a>
              </Button>
            </div>
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 flex items-start gap-2">
            <Clock className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
            <span>
              Paste the copied bundle into {mp.toUpperCase()} Seller Panel, or export a spreadsheet from the Exports page.
            </span>
          </div>
        )}

        <DialogFooter className="flex gap-2 justify-end">
          <Button variant="outline" onClick={onClose} className="border-slate-800 hover:bg-slate-800 text-slate-300">
            Close
          </Button>
          <Button onClick={copyAll} className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold">
            <Copy className="w-4 h-4 mr-1.5" /> Copy Full Bundle
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
