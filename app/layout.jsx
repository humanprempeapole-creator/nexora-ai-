
import "./globals.css";

export const metadata = {
  title: "NEXORA AI",
  description: "Your Ultimate AI Super Platform"
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
