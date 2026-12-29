import type { Metadata } from "next";
import { Geist_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-ibm-plex-sans-arabic",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Serviq AI — منصة دعم العملاء بالذكاء الاصطناعي",
    template: "%s | Serviq AI",
  },
  description:
    "منصة دعم عملاء ذكية مدعومة بالذكاء الاصطناعي لمتاجر التجارة الإلكترونية.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${ibmPlexSansArabic.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-dashboard-bg font-sans text-foreground overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
