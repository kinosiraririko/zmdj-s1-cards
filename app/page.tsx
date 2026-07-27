import type { Metadata } from "next";
import { CardApp } from "./CardApp";

export const metadata: Metadata = {
  title: "正面对决 S1 卡查与组牌",
  description: "正面对决 S1 离线卡牌查询和组牌工具",
};

export default function Home() {
  return <CardApp />;
}
