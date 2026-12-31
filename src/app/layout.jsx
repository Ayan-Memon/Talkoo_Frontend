import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import Providers from "./provider";
import { Toaster } from "@/components/ui/sonner";
import { StartingScreenWrapper } from "@/components/common/StartingScreenWrapper";
import { ServerWakeGuard } from "@/components/common/ServerWakeGuard";

const SITE_URL = process.env.NEXT_FRONTEND_URL || "https://talkoo.vercel.app";

export const metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: "Talkoo",
    template: "%s | Talkoo",
  },

  verification: {
    google: "RLgIQCDZDsv3095LxDRMvuncrEP-GfnMKH26V1X0FEo",
  },

  description:
    "Talkoo is a modern real-time messaging platform built for fast, secure, and seamless conversations. Chat instantly, share images, create groups, and stay connected anywhere.",

  applicationName: "Talkoo",

  keywords: [
    "Talkoo",
    "chat app",
    "messaging app",
    "real time chat",
    "group chat",
    "private messaging",
    "secure messaging",
    "online messenger",
    "instant messaging",
    "web chat",
  ],

  authors: [
    {
      name: "Talkoo",
    },
  ],

  creator: "Talkoo",

  publisher: "Talkoo",

  category: "Communication",

  alternates: {
    canonical: "/",
  },

  openGraph: {
    title: "Talkoo",
    description:
      "Fast, secure, and modern real-time messaging for private and group conversations.",
    url: SITE_URL,
    siteName: "Talkoo",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Talkoo",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Talkoo",
    description: "Fast, secure, and modern real-time messaging platform.",
    images: ["/og-image.png"],
  },

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const poppin = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${poppin.variable} h-full w-full antialiased `}
    >
      <body className="w-full max-h-screen h-full" cz-shortcut-listen="true">
        <main className="overflow-hidden">
          <Providers>
            <StartingScreenWrapper>{children}</StartingScreenWrapper>
            <ServerWakeGuard />
          </Providers>
        </main>
        <Toaster position="top-right" richColors />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Talkoo",
              applicationCategory: "CommunicationApplication",
              operatingSystem: "Web",
              url: process.env.NEXT_FRONTEND_URL || "https://talkoo.vercel.app",
              description:
                "Talkoo is a secure real-time messaging platform for private and group conversations.",
              browserRequirements: "Requires JavaScript",
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
              },
              creator: {
                "@type": "Organization",
                name: "Talkoo",
              },
              featureList: [
                "Real-time messaging",
                "Group chats",
                "Image sharing",
                "Read receipts",
                "Typing indicators",
                "Online status",
                "Responsive design",
              ],
            }),
          }}
        />
      </body>
    </html>
  );
}
