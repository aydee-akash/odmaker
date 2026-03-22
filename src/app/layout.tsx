import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OD List Generator | ISTE-SRM NCR",
  description: "Generate formatted OD List documents from student registration data",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen antialiased">{children}</body>
    </html>
  );
}
