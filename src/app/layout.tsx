import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IT3030 · Datapath RISC-V đơn chu kỳ",
  description:
    "Mô phỏng tương tác datapath đơn chu kỳ cho bài tập Chương 5: lw, sw, or, beq.",
  authors: [{ name: "Nguyễn Quang Trung (202516277)" }],
  creator: "Nguyễn Quang Trung",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
