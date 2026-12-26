export type Role = 'CUSTOMER' | 'ADMIN';
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
export type PaymentProvider = 'STRIPE' | 'PAYHERE';
export type InquiryStatus = 'NEW' | 'IN_PROGRESS' | 'RESOLVED' | 'SPAM';
export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Destination {
  id: string;
  name: string;
  slug: string;
  country: string;
  description: string;
  locationInfo?: string | null;
  mainImage: string;
  additionalImages: string[];
  isActive: boolean;
  sortOrder: number;
  _count?: { packages: number };
  packages?: TravelPackage[];
}

export interface PackageImage {
  id: string;
  packageId: string;
  url: string;
  altText?: string | null;
  isPrimary: boolean;
  sortOrder: number;
}

export interface PackageAvailability {
  id: string;
  packageId: string;
  travelDate: string;
  totalCapacity: number;
  bookedCount: number;
  isAvailable: boolean;
}

export interface TravelPackage {
  id: string;
  destinationId: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  price: string | number;
  durationDays: number;
  durationNights: number;
  durationLabel: string;
  includedServices: string[];
  excludedServices: string[];
  maxTravellers: number;
  isAvailable: boolean;
  isPublished: boolean;
  isFeatured: boolean;
  destination?: Pick<Destination, 'id' | 'name' | 'slug' | 'country' | 'locationInfo' | 'mainImage'>;
  images?: PackageImage[];
  availabilities?: PackageAvailability[];
  reviews?: Review[];
  _count?: { bookings: number };
}

export interface Traveller {
  id: string;
  fullName: string;
  email?: string | null;
  phone?: string | null;
  age?: number | null;
  passportNumber?: string | null;
  nationality?: string | null;
  specialRequests?: string | null;
}

export interface Payment {
  id: string;
  bookingId: string;
  customerId: string;
  provider: PaymentProvider;
  amount: string | number;
  currency: string;
  status: PaymentStatus;
  transactionRef?: string | null;
  gatewaySessionId?: string | null;
  paidAt?: string | null;
  createdAt: string;
  booking?: {
    id: string;
    bookingReference: string;
    travelDate: string;
    status: BookingStatus;
    package?: { id?: string; title: string; slug?: string };
  };
  customer?: { id: string; fullName: string; email: string };
}

export interface Review {
  id: string;
  customerId: string;
  packageId: string;
  bookingId: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  adminReply?: string | null;
  createdAt: string;
  customer?: { id: string; fullName: string; email?: string };
  package?: {
    id: string;
    title: string;
    slug?: string;
    destination?: { name: string; country: string };
  };
  booking?: { id: string; bookingReference: string };
}

export interface Booking {
  id: string;
  bookingReference: string;
  customerId: string;
  packageId: string;
  travelDate: string;
  travellerCount: number;
  totalAmount: string | number;
  bookingDate: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  cancellationRequested: boolean;
  cancellationReason?: string | null;
  notes?: string | null;
  package?: TravelPackage;
  travellers?: Traveller[];
  payments?: Payment[];
  review?: Review | null;
  customer?: { id: string; fullName: string; email: string; phone?: string | null };
}

export interface Inquiry {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  preferredDestination?: string | null;
  message: string;
  status: InquiryStatus;
  adminNotes?: string | null;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'AUTH' | 'BOOKING' | 'PAYMENT' | 'INQUIRY' | 'SYSTEM';
  isRead: boolean;
  link?: string | null;
  createdAt: string;
}

export interface WebsiteContentMap {
  hero?: {
    eyebrow?: string;
    subtitle?: string;
    description?: string;
  };
  hero_stats?: {
    items?: Array<{ count: number; suffix: string; label: string }>;
  };
  about?: {
    subheading?: string;
    description?: string;
    badgeNumber?: string;
    features?: Array<{ iconClass: string; title: string; description: string }>;
  };
  services?: {
    items?: Array<{
      id: string;
      title: string;
      description: string;
      iconClass: string;
      isVisible: boolean;
    }>;
  };
  contact_info?: {
    email?: string;
    phone?: string;
    location?: string;
  };
}

export interface AdminDashboardStats {
  totalCustomers: number;
  totalDestinations: number;
  totalPackages: number;
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  totalSuccessfulPaymentsCount: number;
  totalSuccessfulPaymentsAmount: number;
  recentInquiries: Inquiry[];
  recentBookings: Booking[];
}
