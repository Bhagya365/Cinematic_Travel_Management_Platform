'use client';

import { AboutSection } from '@/components/AboutSection';
import { ContactSection } from '@/components/ContactSection';
import {
  DEFAULT_DESTINATIONS,
  DestinationsSection,
} from '@/components/DestinationsSection';
import { Footer } from '@/components/Footer';
import { HeroSection } from '@/components/HeroSection';
import { Navbar } from '@/components/Navbar';
import { RevealObserver } from '@/components/RevealObserver';
import { ScrollProgressAndVideo } from '@/components/ScrollProgressAndVideo';
import { DEFAULT_SERVICES, ServicesSection } from '@/components/ServicesSection';
import { travelService } from '@/services/travel.service';
import { useQuery } from '@tanstack/react-query';

export default function HomePage() {
  const { data: content } = useQuery({
    queryKey: ['website-content'],
    queryFn: () => travelService.getContent(),
  });

  const { data: destinations } = useQuery({
    queryKey: ['destinations-public'],
    queryFn: () => travelService.getDestinations(),
  });

  const { data: reviews } = useQuery({
    queryKey: ['reviews-public'],
    queryFn: () => travelService.getReviews(),
  });

  const activeDestinations =
    destinations && destinations.length > 0 ? destinations : DEFAULT_DESTINATIONS;

  return (
    <>
      <ScrollProgressAndVideo />
      <RevealObserver />
      <Navbar />
      <main>
        <HeroSection
          eyebrow={content?.hero?.eyebrow}
          subtitle={content?.hero?.subtitle}
          description={content?.hero?.description}
          stats={content?.hero_stats?.items}
        />
        <AboutSection
          subheading={content?.about?.subheading}
          description={content?.about?.description}
          badgeNumber={content?.about?.badgeNumber}
          features={content?.about?.features}
        />
        <DestinationsSection destinations={activeDestinations} />
        <ServicesSection
          services={content?.services?.items || DEFAULT_SERVICES}
          reviews={reviews || []}
        />
        <ContactSection
          email={content?.contact_info?.email}
          phone={content?.contact_info?.phone}
          location={content?.contact_info?.location}
          destinationOptions={activeDestinations.map((d) => d.name)}
        />
      </main>
      <Footer />
    </>
  );
}
