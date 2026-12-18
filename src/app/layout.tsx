import type { Metadata } from "next";
import Script from "next/script";
import { Geist} from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import Header from "@/components/custom/header";
import StoreProvider from "./StoreProvider";
import { Toaster } from "@/components/ui/sonner"
import Refresher from "@/components/custom/refresher";
import QueryProvider from "./QueryProvider";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist"
});

export const metadata: Metadata = {
  metadataBase: new URL("https://pizza.adityavyas.com"),
  title: "Papa Pizza | Fresh Hand-Tossed Pizza Delivered to Your Door",
  description: "Craving authentic pizza? We serve hand-tossed, oven-baked pizzas made from premium ingredients. Order online for fast, free delivery in your area tonight!",
  icons: {
    icon: "/pizza-main.png",
  },
  openGraph: {
  title: "Papa Pizza | Hand-Tossed Pizza Delivered to Your Door",
    description: "Craving authentic pizza? We serve hand-tossed, oven-baked pizzas made from premium ingredients. Order online for fast, free delivery in your area tonight!",
    url: "https://pizza.adityavyas.com",
    siteName: "Papa Pizza",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} h-full antialiased`}
    >
      <StoreProvider>
      <body className={cn(
                        'min-h-screen bg-background font-sans antialiased',
                        geist.variable
                    )}
        >
         <QueryProvider>
           <Refresher>            
          <Header />
        <main>{children}</main>
        <Toaster />
          </Refresher>
         </QueryProvider>
          <Script
            src="https://static.cloudflareinsights.com/beacon.min.js"
            strategy="afterInteractive"
            data-cf-beacon='{"token": "47d6cd5fa8434e848bda85becbbac40c"}'
          />
      </body>
      </StoreProvider>
    </html>
  );
}
