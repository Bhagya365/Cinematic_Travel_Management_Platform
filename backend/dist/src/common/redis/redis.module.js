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
var RedisService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisModule = exports.RedisService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const ioredis_1 = require("ioredis");
let RedisService = RedisService_1 = class RedisService {
    configService;
    logger = new common_1.Logger(RedisService_1.name);
    client = null;
    memoryCache = new Map();
    constructor(configService) {
        this.configService = configService;
        const redisUrl = this.configService.get('REDIS_URL');
        if (redisUrl && this.configService.get('ENABLE_REDIS') === 'true') {
            try {
                this.client = new ioredis_1.default(redisUrl, {
                    maxRetriesPerRequest: 1,
                    lazyConnect: true,
                });
                this.client.on('error', (err) => {
                    this.logger.warn(`Redis unavailable (${err.message}); using in-memory cache fallback.`);
                    this.client?.disconnect();
                    this.client = null;
                });
            }
            catch {
                this.client = null;
            }
        }
    }
    async get(key) {
        if (this.client) {
            try {
                return await this.client.get(key);
            }
            catch {
            }
        }
        const entry = this.memoryCache.get(key);
        if (!entry)
            return null;
        if (Date.now() > entry.expiresAt) {
            this.memoryCache.delete(key);
            return null;
        }
        return entry.value;
    }
    async set(key, value, ttlSeconds = 60) {
        if (this.client) {
            try {
                await this.client.set(key, value, 'EX', ttlSeconds);
                return;
            }
            catch {
            }
        }
        this.memoryCache.set(key, {
            value,
            expiresAt: Date.now() + ttlSeconds * 1000,
        });
    }
    async del(key) {
        if (this.client) {
            try {
                await this.client.del(key);
            }
            catch {
            }
        }
        this.memoryCache.delete(key);
    }
    async onModuleDestroy() {
        if (this.client) {
            await this.client.quit();
        }
    }
};
exports.RedisService = RedisService;
exports.RedisService = RedisService = RedisService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], RedisService);
let RedisModule = class RedisModule {
};
exports.RedisModule = RedisModule;
exports.RedisModule = RedisModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        providers: [RedisService],
        exports: [RedisService],
    })
], RedisModule);
//# sourceMappingURL=redis.module.js.map