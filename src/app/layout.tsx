import ResponsiveHandler from "@/components/ResponsiveHandler";
import type { Metadata } from "next";
import "./globals.css";
import { appConfig } from "@/lib/app-config";

export const metadata: Metadata = {
  title: `Welcome to ${appConfig.appName}`,
  description: `Discover ${appConfig.appName} and find your next favorite story`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html suppressHydrationWarning>
      <body
        className={` antialiased`}
      >
        <ResponsiveHandler />
        {children}
      </body>
    </html>
  );
}
