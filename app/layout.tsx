import './globals.css';
import type { Metadata } from 'next';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import RoyalLoyaltyPopup from '@/components/RoyalLoyaltyPopup';
import { CartProvider } from '@/components/CartProvider';
import { db } from '@/lib/db';
import { cache } from 'react';
import { Analytics } from '@vercel/analytics/next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://theroyalbeauty.vercel.app';

const getSettings = cache(async () => {
  const rows = await db.siteSetting.findMany({ select: { key: true, value: true } });
  return Object.fromEntries(rows.map(x => [x.key, x.value]));
});

export async function generateMetadata(): Promise<Metadata> {
  const settings=await getSettings();
  const brand=settings.business_name||'The Royal Beauty';
  const city=settings.business_city||'Delhi-NCR';
  const description=settings.short_description ||
    'Book professional at-home beauty and salon services in Delhi-NCR. Explore facials, waxing, threading, manicure, pedicure, massage and more with transparent prices and easy online booking.';
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: brand+' | At-Home Beauty & Salon Services in '+city,
      template: '%s | '+brand,
    },
    description,
    applicationName: brand,
    // Set GOOGLE_SITE_VERIFICATION in Vercel after generating the token in Search Console.
    verification: process.env.GOOGLE_SITE_VERIFICATION
      ? { google: process.env.GOOGLE_SITE_VERIFICATION }
      : undefined,
    alternates: { canonical: '/' },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
    },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      url: SITE_URL,
      siteName: brand,
      title: brand+' | At-Home Beauty & Salon Services in '+city,
      description,
      images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: brand+' — Beauty Services at Home' }],
    },
    twitter: { card: 'summary_large_image', title: brand+' | At-Home Beauty Services', description },
    category: 'beauty',
  };
}

export default async function RootLayout({children}:{children:React.ReactNode}){
  const settings=await getSettings();
  const brand=settings.business_name||'The Royal Beauty';
  const city=settings.business_city||'Delhi-NCR';
  const phone=settings.phone||settings.business_phone||undefined;
  const logo=settings.logo_url||SITE_URL+'/icon.png';
  const structuredData={
    '@context':'https://schema.org',
    '@type':'BeautySalon',
    '@id':SITE_URL+'/#business',
    name:brand,
    url:SITE_URL,
    image:logo,
    logo,
    description:settings.short_description||'Professional at-home beauty and salon services.',
    telephone:phone,
    areaServed:{'@type':'AdministrativeArea',name:city},
    priceRange:'₹₹',
    currenciesAccepted:'INR',
  };
  return <html lang="en"><body>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structuredData).replace(/</g,'\\u003c')}} />
    <CartProvider><SiteHeader settings={settings}/><RoyalLoyaltyPopup/>{children}<SiteFooter settings={settings}/></CartProvider>
    <Analytics />
  </body></html>;
}
