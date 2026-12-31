export const EXTENSION_RELEASE = {
  name: "Flipkart Listing Studio",
  version: "2.1.0",
  manifestVersion: "MV3",
  fileName: "flipkart-listing-studio-v2.1.0.zip",
  downloadUrl: "/downloads/flipkart-listing-studio-v2.1.0.zip",
  sizeLabel: "80.4 KB",
  sha256: "FA142C39E057AB176323A1031F485CBDE093F57B1889307AC693E66C74120566",
  targetHost: "seller.flipkart.com",
  permissions: [
    "storage & unlimitedStorage (local templates, photos & AI settings)",
    "seller.flipkart.com (capture & fill listing forms directly in your tab)",
    "Optional AI APIs: OpenRouter, Google Gemini, or OpenAI (your own key)",
  ],
  highlights: [
    "Live Key–Value form capture & non-blocking Scan Whole Page",
    "Auto tab-switch replay across Price, Stock, Product & Additional Description",
    "Multi-select chip & unit dropdown support with SKU auto-increment",
    "Built-in Flipkart QC-safe AI Description & Search Keywords writer",
    "Bulk Excel / pipe-separated product queue & local photo storage",
    "100% browser-local — never asks for your Seller Hub password or OTP",
  ],
  installSteps: [
    {
      title: "Download & extract the ZIP",
      detail: "Click Download Extension (.zip) and extract it to a permanent folder on your computer.",
    },
    {
      title: "Open Chrome Extensions",
      detail: "Visit chrome://extensions in Google Chrome (or Edge / Brave).",
    },
    {
      title: "Enable Developer Mode",
      detail: "Toggle Developer mode ON in the top-right corner of the Extensions page.",
    },
    {
      title: "Load unpacked folder",
      detail: "Click Load unpacked and select the extracted folder containing manifest.json.",
    },
    {
      title: "Pin & launch on Seller Hub",
      detail: "Pin Flipkart Listing Studio to your toolbar, open seller.flipkart.com, and press F5 once.",
    },
  ],
};
