"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const swagger_1 = require("@nestjs/swagger");
const cookieParser = require("cookie-parser");
const fs = require("fs");
const helmet_1 = require("helmet");
const path = require("path");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        rawBody: true,
    });
    app.use((0, helmet_1.default)({
        crossOriginResourcePolicy: { policy: 'cross-origin' },
    }));
    app.use(cookieParser());
    const allowedOrigins = new Set([
        process.env.FRONTEND_URL || 'http://localhost:3000',
        'http://127.0.0.1:3000',
    ]);
    app.enableCors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.has(origin) || (origin === 'null' && process.env.NODE_ENV !== 'production')) {
                callback(null, true);
            }
            else {
                callback(new Error(`CORS blocked for origin: ${origin}`), false);
            }
        },
        credentials: true,
    });
    const uploadDir = path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads');
    fs.mkdirSync(uploadDir, { recursive: true });
    app.useStaticAssets(uploadDir, { prefix: '/uploads/' });
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    const swaggerConfig = new swagger_1.DocumentBuilder()
        .setTitle('Cinematic Travels API')
        .setDescription('RESTful API for Cinematic Travels full-stack travel management platform')
        .setVersion('1.0.0')
        .addBearerAuth()
        .addCookieAuth(process.env.COOKIE_NAME || 'ct_auth_token')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, swaggerConfig);
    swagger_1.SwaggerModule.setup('api/docs', app, document);
    const port = Number(process.env.PORT || 4000);
    await app.listen(port);
    console.log(`Cinematic Travels API running on http://localhost:${port}/api`);
    console.log(`Swagger Docs available at http://localhost:${port}/api/docs`);
}
bootstrap();
//# sourceMappingURL=main.js.map