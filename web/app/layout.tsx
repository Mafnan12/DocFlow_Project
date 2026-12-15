import type { Metadata, Viewport } from "next";
import "./globals.css";

// On Vercel, VERCEL_PROJECT_PRODUCTION_URL is set automatically (no https://).
// It lets social previews use absolute image URLs. Locally we fall back to localhost.
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

const title = "DocFlow | From pixels to verified records";
const description =
  "A portfolio engineering case study about reliable multimodal document AI: two independent extractors, deterministic Decimal validation, and a self-correction agent that cannot game its own checks.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  authors: [{ name: "Muhammad Afnan", url: "https://github.com/Mafnan12" }],
  openGraph: {
    title,
    description,
    type: "website",
    images: [{ url: "/document-lab.jpg", width: 1440, height: 1080, alt: "An invoice under a document camera" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/document-lab.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0c1013",
};

// Runs before first paint so there is no dark-to-light flash.
// Saved choice wins; otherwise follow the visitor's OS setting; default dark.
const themeScript = `
try {
  var saved = localStorage.getItem("docflow-theme");
  var theme = saved || (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  document.documentElement.dataset.theme = theme;
} catch (e) {}
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
