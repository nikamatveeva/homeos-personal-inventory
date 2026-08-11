import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Home OS — Private home catalog",
  description: "A self-hostable catalog for books, wardrobe, medicine, documents, cosmetics, and household objects.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
