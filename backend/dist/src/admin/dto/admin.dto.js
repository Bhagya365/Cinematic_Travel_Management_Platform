"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminUpdateContentDto = exports.AdminUpdateUserStatusDto = exports.AdminBookingQueryDto = exports.AdminUpdateBookingDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const class_validator_1 = require("class-validator");
class AdminUpdateBookingDto {
    status;
    notes;
}
exports.AdminUpdateBookingDto = AdminUpdateBookingDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.BookingStatus }),
    (0, class_validator_1.IsEnum)(client_1.BookingStatus),
    __metadata("design:type", String)
], AdminUpdateBookingDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AdminUpdateBookingDto.prototype, "notes", void 0);
class AdminBookingQueryDto {
    status;
    search;
}
exports.AdminBookingQueryDto = AdminBookingQueryDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: client_1.BookingStatus }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(client_1.BookingStatus),
    __metadata("design:type", String)
], AdminBookingQueryDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AdminBookingQueryDto.prototype, "search", void 0);
class AdminUpdateUserStatusDto {
    isActive;
}
exports.AdminUpdateUserStatusDto = AdminUpdateUserStatusDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], AdminUpdateUserStatusDto.prototype, "isActive", void 0);
class AdminUpdateContentDto {
    title;
    content;
}
exports.AdminUpdateContentDto = AdminUpdateContentDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AdminUpdateContentDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], AdminUpdateContentDto.prototype, "content", void 0);
//# sourceMappingURL=admin.dto.js.map