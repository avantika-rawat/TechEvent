import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import LightPillar from "./components/LightPillar";
import Navbar from "./components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TechEvent",
  description: "A hub for all tech events",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
    <Navbar />  
<div className="absolute inset-0 top-0 z-[-1] min-h-screen">
  
  <LightPillar
    topColor="#000"
    bottomColor="#94eaff"
    intensity={1.0}
    rotationSpeed={0.1}
    glowAmount={0.005}
    pillarWidth={3.0}
    pillarHeight={0.4}
    noiseIntensity={0.5}
    pillarRotation={0}
    interactive={true}
    mixBlendMode="normal"
  />
</div>

<main>{children}  </main>
      </body>
    </html>
  );
}
