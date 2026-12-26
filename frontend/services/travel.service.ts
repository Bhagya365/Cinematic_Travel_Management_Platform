import { apiClient } from '@/lib/api';
import type {
  AdminDashboardStats,
  Booking,
  BookingStatus,
  Destination,
  Inquiry,
  InquiryStatus,
  NotificationItem,
  Payment,
  PaymentProvider,
  Review,
  ReviewStatus,
  TravelPackage,
  User,
  WebsiteContentMap,
} from '@/types';

export const authService = {
  async register(payload: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
    confirmPassword: string;
  }) {
    const { data } = await apiClient.post<{ user: User; message: string }>('/auth/register', payload);
    return data;
  },
  async login(payload: { email: string; password: string }) {
    const { data } = await apiClient.post<{ user: User; message: string }>('/auth/login', payload);
    return data;
  },
  async logout() {
    const { data } = await apiClient.post<{ message: string }>('/auth/logout');
    return data;
  },
  async me() {
    const { data } = await apiClient.get<{ user: User }>('/auth/me');
    return data.user;
  },
};

export const userService = {
  async getProfile() {
    const { data } = await apiClient.get<User>('/users/profile');
    return data;
  },
  async updateProfile(payload: { fullName?: string; phone?: string }) {
    const { data } = await apiClient.patch<User>('/users/profile', payload);
    return data;
  },
  async changePassword(payload: {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
  }) {
    const { data } = await apiClient.patch<{ message: string }>('/users/change-password', payload);
    return data;
  },
  async getNotifications() {
    const { data } = await apiClient.get<NotificationItem[]>('/notifications');
    return data;
  },
  async markNotificationRead(id: string) {
    await apiClient.patch(`/notifications/${id}/read`);
  },
  async markAllNotificationsRead() {
    await apiClient.patch('/notifications/read-all');
  },
};

export const travelService = {
  async getContent() {
    const { data } = await apiClient.get<WebsiteContentMap>('/content');
    return data;
  },
  async getDestinations(params?: { search?: string; country?: string }) {
    const { data } = await apiClient.get<Destination[]>('/destinations', { params });
    return data;
  },
  async getDestination(idOrSlug: string) {
    const { data } = await apiClient.get<Destination>(`/destinations/${idOrSlug}`);
    return data;
  },
  async getPackages(params?: {
    search?: string;
    destinationId?: string;
    destinationSlug?: string;
    minPrice?: number;
    maxPrice?: number;
    minDays?: number;
    maxDays?: number;
    featured?: boolean;
    page?: number;
    limit?: number;
  }) {
    const { data } = await apiClient.get<{
      items: TravelPackage[];
      meta: { total: number; page: number; limit: number; totalPages: number };
    }>('/packages', { params });
    return data;
  },
  async getPackage(idOrSlug: string) {
    const { data } = await apiClient.get<TravelPackage>(`/packages/${idOrSlug}`);
    return data;
  },
  async submitInquiry(payload: {
    fullName: string;
    email: string;
    phone?: string;
    preferredDestination?: string;
    message: string;
  }) {
    const { data } = await apiClient.post<{ id: string; message: string }>('/inquiries', payload);
    return data;
  },
  async getReviews(packageId?: string) {
    const { data } = await apiClient.get<Review[]>('/reviews', {
      params: packageId ? { packageId } : undefined,
    });
    return data;
  },
  async submitReview(payload: { bookingId: string; rating: number; comment: string }) {
    const { data } = await apiClient.post<Review>('/reviews', payload);
    return data;
  },
};

export const bookingService = {
  async createBooking(payload: {
    packageId: string;
    travelDate: string;
    travellerCount: number;
    travellers: Array<{
      fullName: string;
      email?: string;
      phone?: string;
      age?: number;
      passportNumber?: string;
      nationality?: string;
      specialRequests?: string;
    }>;
    notes?: string;
  }) {
    const { data } = await apiClient.post<Booking>('/bookings', payload);
    return data;
  },
  async getMyBookings() {
    const { data } = await apiClient.get<Booking[]>('/bookings/my-bookings');
    return data;
  },
  async getBooking(id: string) {
    const { data } = await apiClient.get<Booking>(`/bookings/${id}`);
    return data;
  },
  async cancelBooking(id: string, reason?: string) {
    const { data } = await apiClient.patch<Booking>(`/bookings/${id}/cancel`, { reason });
    return data;
  },
  async createPaymentCheckout(bookingId: string, provider?: PaymentProvider) {
    const { data } = await apiClient.post<{
      configured: boolean;
      provider: PaymentProvider;
      payment: Payment;
      checkoutUrl?: string;
      sandboxUrl?: string;
      formParams?: Record<string, string>;
      message?: string;
    }>('/payments/checkout', { bookingId, provider });
    return data;
  },
  async getMyPayments() {
    const { data } = await apiClient.get<Payment[]>('/payments/my-payments');
    return data;
  },
};

export const adminService = {
  async getDashboard() {
    const { data } = await apiClient.get<AdminDashboardStats>('/admin/dashboard');
    return data;
  },
  async getDestinations() {
    const { data } = await apiClient.get<Destination[]>('/destinations/admin/all');
    return data;
  },
  async uploadDestinationImage(file: File) {
    const form = new FormData();
    form.append('file', file);
    const { data } = await apiClient.post<{ url: string }>('/destinations/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.url;
  },
  async createDestination(payload: Partial<Destination>) {
    const { data } = await apiClient.post<Destination>('/destinations', payload);
    return data;
  },
  async updateDestination(id: string, payload: Partial<Destination>) {
    const { data } = await apiClient.patch<Destination>(`/destinations/${id}`, payload);
    return data;
  },
  async deleteDestination(id: string) {
    const { data } = await apiClient.delete(`/destinations/${id}`);
    return data;
  },
  async getPackages() {
    const { data } = await apiClient.get<TravelPackage[]>('/packages/admin/all');
    return data;
  },
  async uploadPackageImage(file: File) {
    const form = new FormData();
    form.append('file', file);
    const { data } = await apiClient.post<{ url: string }>('/packages/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.url;
  },
  async createPackage(payload: Record<string, unknown>) {
    const { data } = await apiClient.post<TravelPackage>('/packages', payload);
    return data;
  },
  async updatePackage(id: string, payload: Record<string, unknown>) {
    const { data } = await apiClient.patch<TravelPackage>(`/packages/${id}`, payload);
    return data;
  },
  async deletePackage(id: string) {
    const { data } = await apiClient.delete(`/packages/${id}`);
    return data;
  },
  async addPackageAvailability(packageId: string, payload: { travelDate: string; totalCapacity: number; isAvailable?: boolean }) {
    const { data } = await apiClient.post(`/packages/${packageId}/availability`, payload);
    return data;
  },
  async getBookings(params?: { status?: BookingStatus; search?: string }) {
    const { data } = await apiClient.get<Booking[]>('/admin/bookings', { params });
    return data;
  },
  async updateBookingStatus(id: string, status: BookingStatus, notes?: string) {
    const { data } = await apiClient.patch<Booking>(`/admin/bookings/${id}`, { status, notes });
    return data;
  },
  async getUsers() {
    const { data } = await apiClient.get<Array<User & { _count: { bookings: number; payments: number; reviews: number } }>>('/admin/users');
    return data;
  },
  async updateUserStatus(id: string, isActive: boolean) {
    const { data } = await apiClient.patch(`/admin/users/${id}/status`, { isActive });
    return data;
  },
  async getPayments() {
    const { data } = await apiClient.get<Payment[]>('/admin/payments');
    return data;
  },
  async getInquiries() {
    const { data } = await apiClient.get<Inquiry[]>('/admin/inquiries');
    return data;
  },
  async updateInquiry(id: string, payload: { status?: InquiryStatus; adminNotes?: string }) {
    const { data } = await apiClient.patch<Inquiry>(`/admin/inquiries/${id}`, payload);
    return data;
  },
  async getReviews() {
    const { data } = await apiClient.get<Review[]>('/admin/reviews');
    return data;
  },
  async moderateReview(id: string, payload: { status: ReviewStatus; adminReply?: string }) {
    const { data } = await apiClient.patch<Review>(`/admin/reviews/${id}`, payload);
    return data;
  },
  async updateContent(key: string, content: Record<string, unknown>, title?: string) {
    const { data } = await apiClient.patch(`/admin/content/${key}`, { title, content });
    return data;
  },
};
