export declare class TravellerDto {
    fullName: string;
    email?: string;
    phone?: string;
    age?: number;
    passportNumber?: string;
    nationality?: string;
    specialRequests?: string;
}
export declare class CreateBookingDto {
    packageId: string;
    travelDate: string;
    travellerCount: number;
    travellers: TravellerDto[];
    notes?: string;
}
export declare class CancelBookingDto {
    reason?: string;
}
