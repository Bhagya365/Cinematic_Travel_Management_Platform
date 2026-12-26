export interface AuthUserPayload {
    userId: string;
    email: string;
    role: 'CUSTOMER' | 'ADMIN';
}
export declare const CurrentUser: (...dataOrPipes: (import("@nestjs/common").PipeTransform<any, any> | import("@nestjs/common").Type<import("@nestjs/common").PipeTransform<any, any>> | keyof AuthUserPayload | undefined)[]) => ParameterDecorator;
