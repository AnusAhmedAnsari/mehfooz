import "./globals.css";
import "leaflet/dist/leaflet.css";

export const metadata = {
  title: "Mehfooz — Safer streets, together",
  description:
    "Report public hazards, share a precise location, and follow community incident reports through review.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
