import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UPU Web Reviewer",
  description:
    "Review web content against UPU/UN editorial standards, accessibility, and web best practices",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 min-h-screen">{children}</body>
    </html>
  );
}
