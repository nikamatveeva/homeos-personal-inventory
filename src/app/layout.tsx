import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HomeOS — Personal inventory",
  description: "A private, self-hostable spatial index for the things in your home.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
