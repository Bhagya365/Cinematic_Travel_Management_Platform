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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const roles_guard_1 = require("../common/guards/roles.guard");
const content_service_1 = require("../content/content.service");
const inquiries_dto_1 = require("../inquiries/dto/inquiries.dto");
const inquiries_service_1 = require("../inquiries/inquiries.service");
const reviews_dto_1 = require("../reviews/dto/reviews.dto");
const reviews_service_1 = require("../reviews/reviews.service");
const admin_service_1 = require("./admin.service");
const admin_dto_1 = require("./dto/admin.dto");
let AdminController = class AdminController {
    adminService;
    inquiriesService;
    reviewsService;
    contentService;
    constructor(adminService, inquiriesService, reviewsService, contentService) {
        this.adminService = adminService;
        this.inquiriesService = inquiriesService;
        this.reviewsService = reviewsService;
        this.contentService = contentService;
    }
    getDashboard() {
        return this.adminService.getDashboardStats();
    }
    getBookings(query) {
        return this.adminService.getBookings(query);
    }
    updateBooking(id, dto) {
        return this.adminService.updateBookingStatus(id, dto);
    }
    getUsers() {
        return this.adminService.getUsers();
    }
    updateUserStatus(id, dto, adminId) {
        return this.adminService.updateUserStatus(id, dto.isActive, adminId);
    }
    getPayments() {
        return this.adminService.getPayments();
    }
    getInquiries() {
        return this.inquiriesService.findAllAdmin();
    }
    updateInquiry(id, dto) {
        return this.inquiriesService.updateAdmin(id, dto);
    }
    getReviews() {
        return this.reviewsService.findAllAdmin();
    }
    moderateReview(id, dto) {
        return this.reviewsService.moderate(id, dto);
    }
    updateContent(key, dto) {
        return this.contentService.upsertContent(key, dto.title, dto.content);
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('dashboard'),
    (0, swagger_1.ApiOperation)({ summary: 'Get aggregated admin dashboard statistics' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getDashboard", null);
__decorate([
    (0, common_1.Get)('bookings'),
    (0, swagger_1.ApiOperation)({ summary: 'List all bookings with optional status/search filters' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_dto_1.AdminBookingQueryDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getBookings", null);
__decorate([
    (0, common_1.Patch)('bookings/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update booking status (confirm, complete, cancel)' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, admin_dto_1.AdminUpdateBookingDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateBooking", null);
__decorate([
    (0, common_1.Get)('users'),
    (0, swagger_1.ApiOperation)({ summary: 'List registered customers and admins' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getUsers", null);
__decorate([
    (0, common_1.Patch)('users/:id/status'),
    (0, swagger_1.ApiOperation)({ summary: 'Activate or deactivate a user account' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, admin_dto_1.AdminUpdateUserStatusDto, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateUserStatus", null);
__decorate([
    (0, common_1.Get)('payments'),
    (0, swagger_1.ApiOperation)({ summary: 'List all payment transactions' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getPayments", null);
__decorate([
    (0, common_1.Get)('inquiries'),
    (0, swagger_1.ApiOperation)({ summary: 'List all customer inquiries' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getInquiries", null);
__decorate([
    (0, common_1.Patch)('inquiries/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update inquiry status or notes' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, inquiries_dto_1.UpdateInquiryDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateInquiry", null);
__decorate([
    (0, common_1.Get)('reviews'),
    (0, swagger_1.ApiOperation)({ summary: 'List all customer reviews for moderation' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getReviews", null);
__decorate([
    (0, common_1.Patch)('reviews/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Approve, reject, or reply to a review' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, reviews_dto_1.ModerateReviewDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "moderateReview", null);
__decorate([
    (0, common_1.Patch)('content/:key'),
    (0, swagger_1.ApiOperation)({ summary: 'Update dynamic website content block' }),
    __param(0, (0, common_1.Param)('key')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, admin_dto_1.AdminUpdateContentDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateContent", null);
exports.AdminController = AdminController = __decorate([
    (0, swagger_1.ApiTags)('Admin'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.Role.ADMIN),
    (0, common_1.Controller)('admin'),
    __metadata("design:paramtypes", [admin_service_1.AdminService,
        inquiries_service_1.InquiriesService,
        reviews_service_1.ReviewsService,
        content_service_1.ContentService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map