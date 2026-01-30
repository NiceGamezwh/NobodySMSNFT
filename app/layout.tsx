import React from "react"
import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from '@/components/ui/sonner'
import { Web3Provider } from '@/components/web3-provider'
import { I18nProvider } from '@/lib/i18n'
import { Navigation } from '@/components/navigation'
import './globals.css'

const inter = Inter({ subsets: ["latin"], variable: '--font-sans' });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: '--font-mono' });

export const metadata: Metadata = {
  title: 'NobodySMS | 每个普通人都是独一无二的',
  description: 'Mint exclusive blind box NFTs on Arbitrum. Discover Common, Rare, and Legendary NFTs with Chainlink VRF randomness.',
  keywords: ['NFT', 'Blind Box', 'Arbitrum', 'Web3', 'Chainlink VRF', 'NobodySMS'],
  icons: {
    icon: '/images/logo.jpg',
    apple: '/images/logo.jpg',
  },
}

export const viewport: Viewport = {
  themeColor: '#f5c518',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="zh" className="dark">
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <Web3Provider>
          <I18nProvider>
            <div className="relative min-h-screen bg-background">
              <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(245,197,24,0.12),transparent_50%)]" />
              <Navigation />
              <main className="relative">{children}</main>
            </div>
            <Toaster richColors position="top-right" />
          </I18nProvider>
        </Web3Provider>
        <Analytics />
      </body>
    </html>
  )
}
