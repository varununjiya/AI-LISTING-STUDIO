export const EXTENSION_RELEASE = {
  name: "Flipkart Listing Studio",
  version: "2.2.0",
  manifestVersion: "MV3",
  fileName: "flipkart-listing-studio-v2.2.0.zip",
  downloadUrl: "/downloads/flipkart-listing-studio-v2.2.0.zip",
  sizeLabel: "83.4 KB",
  sha256: "509C5612BCE37E4DB70698A58ECDBC328CAF84F0327B97028349AB050137A13D",
  targetHost: "seller.flipkart.com",
  permissions: [
    "storage & unlimitedStorage (local templates, photos, AI & license settings)",
    "seller.flipkart.com (capture & fill listing forms directly in your tab)",
    "License verification API (validates your FLS-XXXX-XXXX-XXXX Pro key)",
    "Optional AI APIs: OpenRouter, Google Gemini, or OpenAI (your own key)",
  ],
  highlights: [
    "Built-in FLS-XXXX-XXXX-XXXX Pro license activation gate",
    "Live Key–Value form capture & non-blocking Scan Whole Page",
    "Auto tab-switch replay across Price, Stock, Product & Additional Description",
    "Multi-select chip & unit dropdown support with SKU auto-increment",
    "Built-in Flipkart QC-safe AI Description & Search Keywords writer",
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
      title: "Activate with your Pro key",
      detail: "Pin the extension, enter your FLS-XXXX-XXXX-XXXX license key from Settings & Billing, open seller.flipkart.com, and press F5 once.",
    },
  ],
};
