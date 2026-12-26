"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const argon2 = require("argon2");
const prisma = new client_1.PrismaClient();
async function main() {
    const adminPasswordHash = await argon2.hash('Admin@12345');
    const customerPasswordHash = await argon2.hash('Customer@12345');
    const admin = await prisma.user.upsert({
        where: { email: 'admin@cinematictravels.com' },
        update: {},
        create: {
            fullName: 'Cinematic Admin',
            email: 'admin@cinematictravels.com',
            phone: '+94 77 123 4567',
            passwordHash: adminPasswordHash,
            role: client_1.Role.ADMIN,
            isActive: true,
        },
    });
    const customer = await prisma.user.upsert({
        where: { email: 'customer@cinematictravels.com' },
        update: {},
        create: {
            fullName: 'Aarav Perera',
            email: 'customer@cinematictravels.com',
            phone: '+94 77 987 6543',
            passwordHash: customerPasswordHash,
            role: client_1.Role.CUSTOMER,
            isActive: true,
        },
    });
    const destinationSeed = [
        {
            name: 'Sri Lanka',
            slug: 'sri-lanka',
            country: 'Sri Lanka',
            description: 'Beautiful beaches, wildlife, mountains, and rich cultural heritage await you on this island paradise.',
            locationInfo: 'South Asia · Indian Ocean Island (Colombo, Kandy, Ella, Galle)',
            mainImage: '/assets/images/destinations/sri-lanka.jpg',
            additionalImages: ['/assets/images/about/about-1.jpg', '/assets/images/about/about-2.jpg'],
            sortOrder: 1,
        },
        {
            name: 'Maldives',
            slug: 'maldives',
            country: 'Maldives',
            description: 'Crystal-clear lagoons, overwater bungalows, and pristine white sand tropical island escapes.',
            locationInfo: 'Indian Ocean Archipelago · Malé & Private Atolls',
            mainImage: '/assets/images/destinations/maldives.jpg',
            additionalImages: ['/assets/images/about/about-5.jpg'],
            sortOrder: 2,
        },
        {
            name: 'Bali',
            slug: 'bali',
            country: 'Indonesia',
            description: 'Stunning beaches, ancient temples, terraced rice paddies, and vibrant natural beauty.',
            locationInfo: 'Indonesia · Ubud, Uluwatu, Seminyak & Nusa Penida',
            mainImage: '/assets/images/destinations/bali.jpg',
            additionalImages: ['/assets/images/about/about-2.jpg'],
            sortOrder: 3,
        },
        {
            name: 'Switzerland',
            slug: 'switzerland',
            country: 'Switzerland',
            description: 'Spectacular Alpine mountains, pristine lakes, and charming picturesque villages to explore.',
            locationInfo: 'Central Europe · Zurich, Lucerne, Interlaken & Zermatt',
            mainImage: '/assets/images/destinations/switzerland.jpg',
            additionalImages: ['/assets/images/about/about-1.jpg'],
            sortOrder: 4,
        },
        {
            name: 'Dubai',
            slug: 'dubai',
            country: 'United Arab Emirates',
            description: 'Modern architecture, luxury experiences, golden deserts, and world-class shopping and dining.',
            locationInfo: 'Middle East · Downtown Dubai, Marina & Arabian Desert',
            mainImage: '/assets/images/destinations/dubai.jpg',
            additionalImages: ['/assets/images/about/about-5.jpg'],
            sortOrder: 5,
        },
        {
            name: 'Paris',
            slug: 'paris',
            country: 'France',
            description: 'Iconic landmarks, beautiful boulevards, world-class cuisine, and the most romantic city on earth.',
            locationInfo: 'Western Europe · Champs-Élysées, Montmartre & Seine River',
            mainImage: '/assets/images/destinations/paris.jpg',
            additionalImages: ['/assets/images/about/about-3.jpg'],
            sortOrder: 6,
        },
    ];
    const destinationMap = {};
    for (const d of destinationSeed) {
        const dest = await prisma.destination.upsert({
            where: { slug: d.slug },
            update: d,
            create: d,
        });
        destinationMap[d.slug] = dest.id;
    }
    const packageSeed = [
        {
            slug: 'sri-lanka-heritage-highlands',
            destinationSlug: 'sri-lanka',
            title: 'Sri Lanka Heritage & Highlands Expedition',
            shortDescription: 'A curated 7-day cultural and scenic journey from Sigiriya to Ella and the southern coast.',
            fullDescription: 'Explore ancient kingdoms, misty tea plantations in Ella, thrilling leopard safaris in Yala, and golden Indian Ocean sunsets in Galle Fort with private chauffeur-guided comfort.',
            price: '1490.00',
            durationDays: 7,
            durationNights: 6,
            durationLabel: '7 Days / 6 Nights',
            includedServices: [
                'Boutique 5-star accommodation',
                'Private luxury air-conditioned transport',
                'Daily breakfast & curated dinners',
                'Yala National Park jeep safari',
                'Scenic Kandy-to-Ella train tickets',
            ],
            excludedServices: [
                'International airfare',
                'Personal travel insurance',
                'Optional spa treatments',
            ],
            maxTravellers: 12,
            isFeatured: true,
            image: '/assets/images/destinations/sri-lanka.jpg',
        },
        {
            slug: 'maldives-overwater-serenity',
            destinationSlug: 'maldives',
            title: 'Maldives Overwater Lagoon Retreat',
            shortDescription: '5 days of private overwater villa luxury, reef snorkelling, and sunset dhow cruises.',
            fullDescription: 'Unwind above turquoise lagoons in an iconic overwater suite with private deck access, guided coral reef dives, candlelit beach dining, and seaplane transfers.',
            price: '2850.00',
            durationDays: 5,
            durationNights: 4,
            durationLabel: '5 Days / 4 Nights',
            includedServices: [
                'Overwater lagoon villa stay',
                'Round-trip speedboat/seaplane transfer',
                'Half-board gourmet dining',
                'Guided snorkelling & sunset cruise',
            ],
            excludedServices: ['International flights', 'Water sports equipment rentals'],
            maxTravellers: 8,
            isFeatured: true,
            image: '/assets/images/destinations/maldives.jpg',
        },
        {
            slug: 'bali-temples-and-terraces',
            destinationSlug: 'bali',
            title: 'Bali Temples, Jungles & Coastal Escape',
            shortDescription: '6 days immersing in Ubud rice terraces, sacred temples, and Uluwatu cliffside sunsets.',
            fullDescription: 'Balance spiritual calm and tropical adventure across Ubud emerald valleys, Tegalalang terraces, Nusa Penida coves, and luxury cliffside resorts in Uluwatu.',
            price: '1650.00',
            durationDays: 6,
            durationNights: 5,
            durationLabel: '6 Days / 5 Nights',
            includedServices: [
                'Private pool villa & resort stays',
                'Private driver & English-speaking guide',
                'Nusa Penida fast-boat day tour',
                'Traditional Balinese spa session',
            ],
            excludedServices: ['International airfare', 'Visa on arrival fee'],
            maxTravellers: 14,
            isFeatured: true,
            image: '/assets/images/destinations/bali.jpg',
        },
        {
            slug: 'swiss-alpine-panorama',
            destinationSlug: 'switzerland',
            title: 'Swiss Alpine Panorama & Glacier Express',
            shortDescription: '8 days traversing Zurich, Lucerne, Interlaken, and Zermatt beneath the Matterhorn.',
            fullDescription: 'Ride world-famous panoramic trains through snow-dusted peaks, ascend Jungfraujoch, cruise Lake Lucerne, and stay in alpine chalets with curated Swiss hospitality.',
            price: '3490.00',
            durationDays: 8,
            durationNights: 7,
            durationLabel: '8 Days / 7 Nights',
            includedServices: [
                '4-star & 5-star alpine hotel stays',
                'First-class Swiss Travel Pass',
                'Jungfraujoch & Gornergrat excursions',
                'Daily Swiss breakfast',
            ],
            excludedServices: ['International airfare', 'Schengen visa fees'],
            maxTravellers: 10,
            isFeatured: true,
            image: '/assets/images/destinations/switzerland.jpg',
        },
        {
            slug: 'dubai-luxury-desert-skyline',
            destinationSlug: 'dubai',
            title: 'Dubai Skyline & Golden Desert Experience',
            shortDescription: '5 days combining iconic modern architecture, yacht cruising, and VIP desert safaris.',
            fullDescription: 'Experience Burj Khalifa sunset views, private Dubai Marina yacht chartering, heritage souks, and a starlit Arabian desert dinner camp in effortless luxury.',
            price: '1980.00',
            durationDays: 5,
            durationNights: 4,
            durationLabel: '5 Days / 4 Nights',
            includedServices: [
                '5-star Downtown Dubai hotel',
                'Private airport & city transfers',
                'Burj Khalifa At The Top tickets',
                'Luxury desert safari & BBQ dinner',
            ],
            excludedServices: ['International flights', 'UAE tourist visa'],
            maxTravellers: 16,
            isFeatured: false,
            image: '/assets/images/destinations/dubai.jpg',
        },
        {
            slug: 'paris-cinematic-romance',
            destinationSlug: 'paris',
            title: 'Parisian Elegance & Seine Twilight Tour',
            shortDescription: '6 days discovering iconic monuments, Louvre masterpieces, and Champagne countryside.',
            fullDescription: 'Stroll iconic Parisian boulevards, enjoy skip-the-line access to the Eiffel Tower and Louvre, savour Michelin-inspired bistros, and cruise the Seine at twilight.',
            price: '2690.00',
            durationDays: 6,
            durationNights: 5,
            durationLabel: '6 Days / 5 Nights',
            includedServices: [
                'Boutique hotel near Champs-Élysées',
                'Seine River twilight dinner cruise',
                'Louvre & Eiffel Tower priority access',
                'Private airport chauffeur transfers',
            ],
            excludedServices: ['International airfare', 'City tourist tax'],
            maxTravellers: 12,
            isFeatured: false,
            image: '/assets/images/destinations/paris.jpg',
        },
    ];
    const today = new Date();
    const upcomingDates = [15, 30, 45, 60].map((offset) => {
        const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + offset));
        return d;
    });
    let firstPackageId = null;
    let firstAvailabilityId = null;
    for (const p of packageSeed) {
        const destinationId = destinationMap[p.destinationSlug];
        const pkg = await prisma.package.upsert({
            where: { slug: p.slug },
            update: {
                title: p.title,
                shortDescription: p.shortDescription,
                fullDescription: p.fullDescription,
                price: p.price,
                durationDays: p.durationDays,
                durationNights: p.durationNights,
                durationLabel: p.durationLabel,
                includedServices: p.includedServices,
                excludedServices: p.excludedServices,
                maxTravellers: p.maxTravellers,
                isFeatured: p.isFeatured,
                isAvailable: true,
                isPublished: true,
            },
            create: {
                destinationId,
                title: p.title,
                slug: p.slug,
                shortDescription: p.shortDescription,
                fullDescription: p.fullDescription,
                price: p.price,
                durationDays: p.durationDays,
                durationNights: p.durationNights,
                durationLabel: p.durationLabel,
                includedServices: p.includedServices,
                excludedServices: p.excludedServices,
                maxTravellers: p.maxTravellers,
                isFeatured: p.isFeatured,
                isAvailable: true,
                isPublished: true,
            },
        });
        if (!firstPackageId)
            firstPackageId = pkg.id;
        const existingImages = await prisma.packageImage.count({ where: { packageId: pkg.id } });
        if (existingImages === 0) {
            await prisma.packageImage.create({
                data: {
                    packageId: pkg.id,
                    url: p.image,
                    altText: p.title,
                    isPrimary: true,
                    sortOrder: 0,
                },
            });
        }
        for (const dt of upcomingDates) {
            const avail = await prisma.packageAvailability.upsert({
                where: {
                    packageId_travelDate: {
                        packageId: pkg.id,
                        travelDate: dt,
                    },
                },
                update: {},
                create: {
                    packageId: pkg.id,
                    travelDate: dt,
                    totalCapacity: p.maxTravellers,
                    bookedCount: 0,
                    isAvailable: true,
                },
            });
            if (!firstAvailabilityId)
                firstAvailabilityId = avail.id;
        }
    }
    if (firstPackageId && firstAvailabilityId) {
        const existingBooking = await prisma.booking.findUnique({
            where: { bookingReference: 'CT-2026-0001' },
        });
        if (!existingBooking) {
            const booking = await prisma.booking.create({
                data: {
                    bookingReference: 'CT-2026-0001',
                    customerId: customer.id,
                    packageId: firstPackageId,
                    availabilityId: firstAvailabilityId,
                    travelDate: upcomingDates[0],
                    travellerCount: 2,
                    totalAmount: '2980.00',
                    status: client_1.BookingStatus.COMPLETED,
                    paymentStatus: client_1.PaymentStatus.SUCCESS,
                    travellers: {
                        create: [
                            { fullName: 'Aarav Perera', email: 'customer@cinematictravels.com', age: 31 },
                            { fullName: 'Maya Perera', email: 'maya@example.com', age: 29 },
                        ],
                    },
                    payments: {
                        create: {
                            customerId: customer.id,
                            provider: client_1.PaymentProvider.STRIPE,
                            amount: '2980.00',
                            currency: 'USD',
                            status: client_1.PaymentStatus.SUCCESS,
                            transactionRef: 'SEED-TXN-20260001',
                            paidAt: new Date(),
                        },
                    },
                },
            });
            await prisma.review.create({
                data: {
                    customerId: customer.id,
                    packageId: firstPackageId,
                    bookingId: booking.id,
                    rating: 5,
                    comment: 'Every moment from Sigiriya sunrise to the scenic train ride through Ella felt like stepping inside a film. Seamless coordination throughout.',
                    status: client_1.ReviewStatus.APPROVED,
                },
            });
        }
    }
    const websiteContents = [
        {
            key: 'hero',
            title: 'Hero Section',
            content: {
                eyebrow: 'Premium Cinematic Travel',
                subtitle: 'Discover Extraordinary Places. Experience Unforgettable Journeys.',
                description: 'From breathtaking destinations to unforgettable adventures, discover the beauty of the world with us. Your next great journey starts here.',
            },
        },
        {
            key: 'hero_stats',
            title: 'Hero Statistics',
            content: {
                items: [
                    { count: 150, suffix: '+', label: 'Destinations' },
                    { count: 12000, suffix: '+', label: 'Happy Travellers' },
                    { count: 98, suffix: '%', label: 'Satisfaction Rate' },
                    { count: 15, suffix: 'yr', label: 'Years of Excellence' },
                ],
            },
        },
        {
            key: 'about',
            title: 'About Section',
            content: {
                subheading: 'Creating Journeys. Connecting Experiences.',
                description: 'We believe travelling is more than visiting new places. It is about discovering different cultures, experiencing new adventures, and creating memories that last a lifetime. Our team is dedicated to making every journey comfortable, exciting, and unforgettable.',
                badgeNumber: '15+',
                features: [
                    {
                        iconClass: 'fas fa-user-circle',
                        title: 'Personalized Travel',
                        description: 'Travel experiences designed around your interests, preferences, and dreams.',
                    },
                    {
                        iconClass: 'fas fa-shield-alt',
                        title: 'Trusted Services',
                        description: 'Reliable, professional assistance throughout every step of your journey.',
                    },
                    {
                        iconClass: 'fas fa-star',
                        title: 'Unforgettable Experiences',
                        description: 'Discover extraordinary destinations and create lasting memories with us.',
                    },
                ],
            },
        },
        {
            key: 'services',
            title: 'Services Section',
            content: {
                items: [
                    {
                        id: 'srv-1',
                        title: 'Tour Packages',
                        description: 'Customized holiday packages designed for individuals, couples, and families. Tailored to your budget and preferences.',
                        iconClass: 'fas fa-suitcase-rolling',
                        isVisible: true,
                    },
                    {
                        id: 'srv-2',
                        title: 'Flight Reservations',
                        description: 'Expert assistance with flight planning, booking, and reservations to get you there comfortably and affordably.',
                        iconClass: 'fas fa-plane-departure',
                        isVisible: true,
                    },
                    {
                        id: 'srv-3',
                        title: 'Hotel Bookings',
                        description: 'Comfortable accommodation options across every destination and budget, from boutique hotels to luxury resorts.',
                        iconClass: 'fas fa-hotel',
                        isVisible: true,
                    },
                    {
                        id: 'srv-4',
                        title: 'Adventure Tours',
                        description: 'Exciting activities, thrilling experiences, and unforgettable adventures for the bold and adventurous explorer.',
                        iconClass: 'fas fa-mountain',
                        isVisible: true,
                    },
                    {
                        id: 'srv-5',
                        title: 'Transportation',
                        description: 'Convenient, reliable transportation arrangements for all your travel needs — transfers, rentals, and more.',
                        iconClass: 'fas fa-car-side',
                        isVisible: true,
                    },
                    {
                        id: 'srv-6',
                        title: 'Travel Planning',
                        description: 'Personalized travel itineraries, expert guidance, and meticulous planning to ensure your perfect getaway.',
                        iconClass: 'fas fa-map',
                        isVisible: true,
                    },
                ],
            },
        },
        {
            key: 'contact_info',
            title: 'Contact Information',
            content: {
                email: 'info@yourtravelcompany.com',
                phone: '+94 77 123 4567',
                location: 'Sri Lanka',
            },
        },
    ];
    for (const wc of websiteContents) {
        await prisma.websiteContent.upsert({
            where: { key: wc.key },
            update: { title: wc.title, content: wc.content },
            create: wc,
        });
    }
    console.log(`Seeded admin (${admin.email}), customer (${customer.email}), 6 destinations, 6 packages, and CMS content.`);
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map