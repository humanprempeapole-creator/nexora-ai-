import PWARegister from "./PWARegister";

import "./globals.css";

export const metadata = {
  title: "NEXORA AI",
  description: "Your Ultimate AI Super Platform",
  applicationName: "NEXORA AI",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "NEXORA AI",
    statusBarStyle: "black-translucent"
  },
  icons: {
    icon: "/nexora-icon.svg",
    apple: "/nexora-icon.svg"
  }
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
    <body>
  <PWARegister />
  {children}
</body>
    </html>
  );
}
