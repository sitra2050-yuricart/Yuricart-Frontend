import type { Metadata } from "next";
import { Source_Sans_3 } from "next/font/google";
import "./globals.css";
import Navbar from "./Navbar";
import FooterWithData from "./FooterWithData";
import ReactQueryProvider from "./ReactQueryProvider";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "next-themes";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import AppChrome from "@/components/AppChrome";
import MetaPixel from "@/components/MetaPixel";
import GoogleAdsTracking from "@/components/GoogleAdsTracking";
import { GOOGLE_ADS_ID } from "@/lib/gtag";
import Script from "next/script";
import NextTopLoader from "nextjs-toploader";
import { Analytics } from "@vercel/analytics/next";
import { getSiteUrl } from "@/lib/seo";

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  title: {
    template: "%s | Yuricart Kenya",
    absolute: "Yuricart Kenya | Electronics Store — Phones, Laptops & More",
  },
  description:
    "Shop electronics in Kenya — phones, laptops, printers, and accessories with fast delivery from Yuricart.",
  icons: {
    icon: "/logonew.svg",
  },
  metadataBase: new URL(getSiteUrl()),
  openGraph: {
    title: "Yuricart Kenya | Electronics Store",
    description:
      "Shop electronics in Kenya — phones, laptops, printers, and accessories with fast delivery from Yuricart.",
    url: "https://www.yuricart.com/",
    siteName: "Yuricart",
    images: [
      {
        url: "/newlogoog.jpg",
        width: 1200,
        height: 630,
        alt: "Yuricart Kenya electronics store",
      },
    ],
    locale: "en_KE",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Yuricart Kenya | Electronics Store",
    description:
      "Shop electronics in Kenya — phones, laptops, printers, and accessories with fast delivery from Yuricart.",
    images: ["/newlogoog.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const googleAdsId = GOOGLE_ADS_ID;
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-CCEKQ4Y5C6"
          strategy="lazyOnload"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-CCEKQ4Y5C6');
            ${googleAdsId ? `gtag('config', '${googleAdsId}');` : ""}
          `}
        </Script>
        {gtmId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtm.js?id=${gtmId}`}
              strategy="afterInteractive"
            />
            <Script id="google-tag-container" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
              `}
            </Script>
          </>
        ) : null}
        {metaPixelId ? (
          <Script id="meta-pixel" strategy="lazyOnload">
            {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${metaPixelId}');
              fbq('track', 'PageView');
            `}
          </Script>
        ) : null}
      </head>
      <body
        className={`${sourceSans.variable} font-sans antialiased`}
      >
        {metaPixelId ? (
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              height="1"
              width="1"
              style={{ display: "none" }}
              src={`https://www.facebook.com/tr?id=${metaPixelId}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        ) : null}
        <MetaPixel />
        <GoogleAdsTracking />
        {/* Thin progress bar for every page change. Orange shows on both the navy header and white pages. */}
        <NextTopLoader color="#C2410C" height={3} showSpinner={false} shadow={false} speed={250} crawlSpeed={150} />
        <ThemeProvider
          attribute="class"
          forcedTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <ReactQueryProvider>
            <AppChrome
              navbar={<Navbar />}
              footer={<FooterWithData />}
              whatsapp={<WhatsAppButton />}
            >
              {children}
            </AppChrome>
          </ReactQueryProvider>
          <Toaster />
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
