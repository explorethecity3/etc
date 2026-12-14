import './globals.css'
import Navbar from '@/components/Navbar'
import FieldAtlas from '@/components/FieldAtlas'
import Footer from '@/components/Footer'
import AdSenseLoader from '@/components/AdSenseLoader'
import WebVitalsReporter from '@/components/WebVitalsReporter'
import AnalyticsReporter from '@/components/AnalyticsReporter'

export const metadata = {
  title: 'Explore The City — India Trip Reality Checker',
  description: 'A private India itinerary feasibility tool with maintained planning references for Bangalore, Mumbai, Goa, Delhi and Jaipur.',
  authors: [{ name: 'Explore The City Editorial' }],
  creator: 'Explore The City',
  publisher: 'Explore The City',
  metadataBase: new URL('https://www.explorethecity.in'),
  verification: {
    google: 'IZHMSq9e0p173wQb1TeEu7nYjjbB5yPn12rmIuG_-_E',
  },
  other: {
    'google-adsense-account': 'ca-pub-6525177681486877',
  },
  openGraph: {
    title: 'Explore The City — India Trip Reality Checker',
    description: 'Check itinerary pacing, estimated transfers and route feasibility for five maintained Indian destinations.',
    url: 'https://www.explorethecity.in',
    siteName: 'Explore The City',
    locale: 'en_IN',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script src="https://quge5.com/88/tag.min.js" data-zone="294079" async data-cfasync="false" />
        <link rel="icon" href="/favicon.ico" />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-ZTCV09D973"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-ZTCV09D973', { send_page_view: false });
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: 'Explore The City',
              url: 'https://www.explorethecity.in',
              logo: 'https://www.explorethecity.in/logo.png',
              description: 'A private itinerary feasibility tool with maintained planning references for five Indian destinations.',
              email: 'contact@explorethecity.in',
              areaServed: {
                '@type': 'Country',
                name: 'India',
              },
            }),
          }}
        />
      </head>
      <body>
        <AnalyticsReporter />
        <WebVitalsReporter />
        <AdSenseLoader />
        <Navbar />
        <a className="atlas-skip" href="#page-content">Skip the atlas and go to page content</a>
        <FieldAtlas />
        <main id="page-content" tabIndex={-1} className="min-h-screen">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}
