"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const bookings_service_1 = require("./bookings.service");
describe('BookingsService', () => {
    const mockNotifications = {
        notifyUser: jest.fn().mockResolvedValue(undefined),
    };
    function makeService(txOverrides = {}, rootOverrides = {}) {
        const tx = {
            package: {
                findUnique: jest.fn().mockResolvedValue({
                    id: 'pkg-1',
                    title: 'Sri Lanka Expedition',
                    price: '1000.00',
                    maxTravellers: 10,
                    isPublished: true,
                    isAvailable: true,
                    destination: { id: 'dest-1', name: 'Sri Lanka' },
                }),
            },
            booking: {
                findFirst: jest.fn().mockResolvedValue(null),
                create: jest.fn().mockImplementation(async ({ data }) => ({
                    id: 'book-1',
                    ...data,
                    package: { title: 'Sri Lanka Expedition' },
                    customer: { id: 'cust-1', fullName: 'Aarav', email: 'a@test.com' },
                })),
                update: jest.fn(),
            },
            packageAvailability: {
                findUnique: jest.fn().mockResolvedValue({
                    id: 'avail-1',
                    totalCapacity: 5,
                    bookedCount: 3,
                    isAvailable: true,
                }),
            },
            $executeRaw: jest.fn().mockResolvedValue(1),
            ...txOverrides,
        };
        const prisma = {
            $transaction: jest.fn(async (fn) => fn(tx)),
            booking: {
                findUnique: jest.fn(),
                findMany: jest.fn(),
                update: jest.fn(),
            },
            ...rootOverrides,
        };
        return {
            service: new bookings_service_1.BookingsService(prisma, mockNotifications),
            prisma,
            tx,
        };
    }
    beforeEach(() => {
        jest.clearAllMocks();
    });
    it('rejects booking when traveller details count does not match travellerCount', async () => {
        const { service } = makeService();
        await expect(service.createBooking('cust-1', {
            packageId: 'pkg-1',
            travelDate: '2026-12-30',
            travellerCount: 2,
            travellers: [{ fullName: 'Only One' }],
        })).rejects.toThrow(common_1.BadRequestException);
    });
    it('prevents overbooking when atomic capacity update returns 0 rows', async () => {
        const { service } = makeService({
            $executeRaw: jest.fn().mockResolvedValue(0),
        });
        await expect(service.createBooking('cust-1', {
            packageId: 'pkg-1',
            travelDate: '2026-12-30',
            travellerCount: 3,
            travellers: [
                { fullName: 'Traveller 1' },
                { fullName: 'Traveller 2' },
                { fullName: 'Traveller 3' },
            ],
        })).rejects.toThrow('Insufficient capacity remaining');
    });
    it('prevents duplicate active booking for same customer, package, and travelDate', async () => {
        const { service } = makeService({
            booking: {
                findFirst: jest.fn().mockResolvedValue({ id: 'existing-booking' }),
            },
        });
        await expect(service.createBooking('cust-1', {
            packageId: 'pkg-1',
            travelDate: '2026-12-30',
            travellerCount: 1,
            travellers: [{ fullName: 'Traveller 1' }],
        })).rejects.toThrow(common_1.ConflictException);
    });
    it('calculates totalAmount server-side and creates booking when capacity is available', async () => {
        const { service } = makeService();
        const booking = await service.createBooking('cust-1', {
            packageId: 'pkg-1',
            travelDate: '2026-12-30',
            travellerCount: 2,
            travellers: [{ fullName: 'Aarav' }, { fullName: 'Maya' }],
        });
        expect(booking.totalAmount).toBe('2000.00');
        expect(booking.status).toBe(client_1.BookingStatus.PENDING);
        expect(booking.paymentStatus).toBe(client_1.PaymentStatus.PENDING);
        expect(mockNotifications.notifyUser).toHaveBeenCalledTimes(1);
    });
    it('blocks customers from viewing another customer booking', async () => {
        const { service } = makeService({}, {
            booking: {
                findUnique: jest.fn().mockResolvedValue({
                    id: 'book-99',
                    customerId: 'other-customer',
                }),
            },
        });
        await expect(service.findOne('book-99', 'cust-1', client_1.Role.CUSTOMER)).rejects.toThrow(common_1.ForbiddenException);
    });
});
//# sourceMappingURL=bookings.service.spec.js.map