import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@/app/globals.css";
import { Analytics } from '@vercel/analytics/next';
import QueryClientProvider from "@/components/QueryClientProvider";
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "小鱼导航站",
  description: "Neko巨献",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body>
          <AppRouterCacheProvider>
            <QueryClientProvider>
              {children}
            </QueryClientProvider>
          </AppRouterCacheProvider>
        <Analytics />
      </body>
    </html>
  );
}