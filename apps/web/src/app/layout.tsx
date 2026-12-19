import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Poppins } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { AiverseChatWidget } from "@/components/chat/AiverseChatWidget";
import { AppProvider } from "@/context/AppContext";
import { ThemeProvider } from "@/context/ThemeContext";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://aiverse-gamma.vercel.app"),
  title: "AIVERSE Africa — Practical AI Courses & Live Online Classes",
  description:
    "Learn practical AI skills step by step with prerecorded video classes, downloadable study guides, live clinics, and verified completion certificates.",
  icons: {
    icon: "/brand/aiverse-mark.svg",
    apple: "/brand/aiverse-app-icon.png",
  },
  openGraph: {
    title: "AIVERSE Africa — Build Real AI Skills. Finish with Proof.",
    description:
      "Practical AI learning for Africa: guided video lessons, downloadable playbooks, live clinics, and verified certificates.",
    type: "website",
    siteName: "AIVERSE Africa",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "AIVERSE Africa — Build Real AI Skills. Finish with Proof.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AIVERSE Africa — Build Real AI Skills. Finish with Proof.",
    description:
      "Practical AI courses with prerecorded video classes, study guides, live clinics, and verified certificates.",
    images: ["/og-image.png"],
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('aiverse_theme');var d=s==='dark'||(!s&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${poppins.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col bg-bg font-sans text-ink antialiased transition-colors duration-200">
        <ThemeProvider>
          <AppProvider>
            <Navbar />
            <div className="flex-1">{children}</div>
            <Footer />
            <AiverseChatWidget />
          </AppProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
