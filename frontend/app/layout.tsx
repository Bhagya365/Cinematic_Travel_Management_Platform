import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Providers } from '@/components/Providers';
import '@/styles/styles.css';
import '@/styles/app-pages.css';

export const metadata: Metadata = {
  title: 'Cinematic Travels — The World Is Waiting For You',
  description:
    'Discover extraordinary destinations and unforgettable journeys with our premium cinematic travel experience. From Sri Lanka to Paris, your next adventure starts here.',
  keywords: [
    'travel',
    'tourism',
    'luxury travel',
    'destinations',
    'tour packages',
    'Sri Lanka',
    'Maldives',
    'Bali',
    'Switzerland',
    'Dubai',
    'Paris',
  ],
  authors: [{ name: 'Cinematic Travels' }],
  openGraph: {
    title: 'Cinematic Travels — The World Is Waiting For You',
    description:
      'Premium cinematic travel experiences. Discover breathtaking destinations across the globe.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300..900;1,9..40,400&display=swap"
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
