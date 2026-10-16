import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import "./globals.css";
import { getGroups } from "@/lib/repository/groupRepository";

export const metadata: Metadata = {
  title: "POSSEポータル",
  description: "POSSE生向けの情報ポータル",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const groups = await getGroups();
  return (
    <html lang="ja">
      <body>
        <div className="flex min-h-screen">
          <Sidebar groups={groups} />
          <div className="flex-1">
            <Header />
            <main>{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
