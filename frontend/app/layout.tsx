import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import { PlayerProvider } from "@/context/PlayerContext";
import MusicPlayer from "@/components/player/MusicPlayer";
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
        <AuthProvider>
          <PlayerProvider>
            {children}
            <MusicPlayer />
          </PlayerProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
