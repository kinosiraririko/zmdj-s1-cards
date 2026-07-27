import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "正面对决 S1",
  description: "离线卡牌查询和组牌工具",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
