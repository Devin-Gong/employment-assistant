import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "创业机会研究工作台",
  description: "基于新成立公司信号生成行业机会和个人创业方向。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
