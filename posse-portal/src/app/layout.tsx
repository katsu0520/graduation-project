import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "POSSEポータル",
  description: "POSSE生向けの情報ポータル",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja">
      <body className="min-h-full">
        <Header />
        {children}
      </body>
    </html>
  );
}
