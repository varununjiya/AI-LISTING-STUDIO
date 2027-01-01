import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MarketplaceIcon } from "@/components/MarketplaceIcons";
import { EXTENSION_RELEASE } from "@/lib/extensionRelease";
import { CheckCircle2, Clock, Download, BookOpen, Sparkles, Crown } from "lucide-react";

const TOOLS = [
  {
    id: "flipkart",
    name: "Flipkart Chrome Extension",
    subtitle: `Flipkart Listing Studio v${EXTENSION_RELEASE.version}`,
    status: "live",
    accentBar: "bg-blue-500",
    description:
      "Capture & replay Seller Hub forms, auto-switch tabs, handle multi-select chips, bulk fill rows, and generate QC-safe Description & Search Keywords.",
    bullets: [
      "Direct .zip download + Pro license key",
      "No Flipkart API keys or OTP needed",
      "100% browser-local templates & photos",
    ],
  },
  {
    id: "amazon",
    name: "Amazon Listing Extension",
    subtitle: "Seller Central Helper (Roadmap)",
    status: "soon",
    accentBar: "bg-amber-500",
    description:
      "Browser extension support for Amazon Seller Central is planned next. Today, generate SEO titles, bullets & backend keywords and export clean XLSX/CSV sheets.",
    bullets: [
      "AI Copy & Backend Keywords live now",
      "Excel / CSV export ready today",
      "Included free for Yearly Pro members",
    ],
  },
  {
    id: "meesho",
    name: "Meesho Supplier Extension",
    subtitle: "Supplier Panel Helper (Roadmap)",
    status: "soon",
    accentBar: "bg-pink-500",
    description:
      "Browser extension support for Meesho Supplier Panel is planned next. Generate clean Meesho titles, highlights & tags and export spreadsheets today.",
    bullets: [
      "AI Copy & Tags live in workspace",
      "Bulk CSV / XLSX export ready today",
      "Included free for Yearly Pro members",
    ],
  },
];

export default function MarketplaceCards({ onConnect, isPro = false, onUpgrade }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {TOOLS.map((tool) => {
        const isLive = tool.status === "live";
        const badgeLabel = isLive ? (isPro ? "Unlocked" : "1 Free Trial") : "Coming Soon";
        return (
          <Card
            key={tool.id}
            className="bg-slate-900 border-slate-800 text-slate-100 relative overflow-hidden group hover:border-slate-700 transition-all duration-300 shadow-xl flex flex-col"
          >
            <div className={`h-1 w-full ${tool.accentBar}`} />

            <CardContent className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 shadow-inner shrink-0">
                      <MarketplaceIcon marketplace={tool.id} className="w-7 h-7" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-slate-100 text-base truncate">{tool.name}</h3>
                      <p className="text-slate-400 text-xs truncate">{tool.subtitle}</p>
                    </div>
                  </div>

                  <Badge
                    variant="outline"
                    className={`text-[10px] px-2.5 py-0.5 rounded-full flex items-center gap-1 font-semibold shrink-0 ${
                      isLive
                        ? isPro
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                          : "bg-indigo-500/15 text-indigo-300 border-indigo-500/30"
                        : "bg-amber-500/10 text-amber-300 border-amber-500/30"
                    }`}
                  >
                    {isLive ? (
                      isPro ? <CheckCircle2 className="w-3 h-3" /> : <Crown className="w-3 h-3" />
                    ) : (
                      <Clock className="w-3 h-3" />
                    )}
                    {badgeLabel}
                  </Badge>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{tool.description}</p>

                <ul className="space-y-1.5 text-xs text-slate-400">
                  {tool.bullets.map((b) => (
                    <li key={b} className="flex items-center gap-2">
                      <Sparkles className={`w-3.5 h-3.5 shrink-0 ${isLive ? "text-blue-400" : "text-slate-500"}`} />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 space-y-2">
                {isLive ? (
                  isPro ? (
                    <>
                      <Button
                        asChild
                        className="w-full text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-1.5"
                      >
                        <a href={EXTENSION_RELEASE.downloadUrl} download={EXTENSION_RELEASE.fileName}>
                          <Download className="w-4 h-4" /> Download Extension ({EXTENSION_RELEASE.sizeLabel})
                        </a>
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => onConnect && onConnect(tool.id)}
                        className="w-full text-xs border-slate-800 bg-slate-950 hover:bg-slate-800 text-slate-300 flex items-center justify-center gap-1.5"
                      >
                        <BookOpen className="w-3.5 h-3.5" /> License Key &amp; Install Guide
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        asChild
                        className="w-full text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-1.5"
                      >
                        <a href={EXTENSION_RELEASE.downloadUrl} download={EXTENSION_RELEASE.fileName}>
                          <Download className="w-4 h-4" /> Download Free Trial ({EXTENSION_RELEASE.sizeLabel})
                        </a>
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => (onUpgrade ? onUpgrade() : onConnect && onConnect(tool.id))}
                        className="w-full text-xs border-indigo-500/40 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 flex items-center justify-center gap-1.5"
                      >
                        <Crown className="w-3.5 h-3.5 text-amber-300" /> Upgrade to Pro — ₹100/mo
                      </Button>
                    </>
                  )
                ) : (
                  <Button
                    variant="outline"
                    onClick={() => onConnect && onConnect(tool.id)}
                    className="w-full text-xs border-slate-800 bg-slate-950 hover:bg-slate-800 text-slate-300"
                  >
                    View Roadmap &amp; Alternatives
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
