import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jobspace",
  description: "Find opportunities and manage your job search",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
