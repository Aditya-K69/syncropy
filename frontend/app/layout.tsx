import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

const Jsans = Plus_Jakarta_Sans({
  weight: "400",
});

export const metadata: Metadata = {
  title: "Syncropy",
  description: "Self Hosted Music Streaming Platform",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${Jsans} h-full antialiased dark`}>
      <body className="min-h-full flex flex-col">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
