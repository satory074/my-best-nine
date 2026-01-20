import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "マイベストナイン - プロ野球ドリームチーム作成",
  description: "歴代のプロ野球選手から自分だけのドリームチームを作成し、共有できるWebアプリ",
  openGraph: {
    title: "マイベストナイン",
    description: "歴代のプロ野球選手から自分だけのドリームチームを作成",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "マイベストナイン",
    description: "歴代のプロ野球選手から自分だけのドリームチームを作成",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className={`${notoSansJP.variable} font-sans antialiased bg-gray-50`}>
        {children}
      </body>
    </html>
  );
}
