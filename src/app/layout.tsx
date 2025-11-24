import ResponsiveHandler from "@/components/ResponsiveHandler";
import type { Metadata } from "next";
import "./globals.css";
import { appConfig } from "@/lib/app-config";
import { GoogleAnalytics } from '@next/third-parties/google'
import { headers } from 'next/headers'

export const metadata: Metadata = {
  title: `Welcome to ${appConfig.appName}`,
  description: `Discover ${appConfig.appName} and find your next favorite story`,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // 从 middleware 设置的请求头中读取语言和 RTL 信息
  const headersList = await headers();
  const locale = headersList.get('x-locale') || 'en';
  const isRtl = headersList.get('x-is-rtl') === 'true';
  
  return (
    <html lang={locale} dir={isRtl ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <body
        className={` antialiased`}
      >
        <ResponsiveHandler />
        {children}
      </body>
      <GoogleAnalytics gaId="G-BQMF992ZFZ" />
    </html>
  );
}
