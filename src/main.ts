import * as dotenv from 'dotenv';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import * as cookieParser from 'cookie-parser';
import { I18nService, I18nValidationExceptionFilter, I18nValidationPipe } from 'nestjs-i18n';
import './instrument';
import { ApplicationExceptionFilter } from '@exceptions/filters/application-exception.filter';
import { I18nTranslations } from './generated/i18n.generated';

dotenv.config();

async function bootstrap() {
	const app = await NestFactory.create(AppModule);

	const port = parseInt(process.env.APP_PORT, 10) || 3000;
	app.use(cookieParser());

	// Global validation pipe
	app.useGlobalPipes(
		new ValidationPipe({
			transform: true,
			whitelist: true,
			forbidNonWhitelisted: true,
			transformOptions: {
				enableImplicitConversion: true,
			},
		}),
		new I18nValidationPipe(),
	);

	const i18n = app.get<I18nService<I18nTranslations>>(I18nService);
	app.useGlobalFilters(new I18nValidationExceptionFilter(), new ApplicationExceptionFilter(i18n));

	// Swagger Configuration
	const config = new DocumentBuilder()
		.setTitle('E-Learning API')
		.setDescription('API for managing online learning data with CQRS architecture')
		.setVersion('1.0')
		.addTag('app', 'Application endpoints and i18n testing')
		.addTag('countries', 'Country and geographical data management')
		.addTag('languages', 'Language management and i18n support')
		.addTag('users', 'User management')
		.addTag('courses', 'Course management')
		.addTag('certificates', 'Certificate management')
		.addBearerAuth(
			{
				type: 'http',
				scheme: 'bearer',
				bearerFormat: 'JWT',
				in: 'header',
				name: 'Authorization',
				description: 'Paste your access token. Example: Bearer eyJhbGciOi...',
			},
			'access-token',
		)
		.addSecurity('apiKey', {
			type: 'apiKey',
			in: 'header',
			name: 'x-api-key',
			description: 'Provide your API key in the x-api-key header',
		})
		.addServer(`http://localhost:${port}`, 'Development server')
		.addServer('https://elearning-api-3ixa.onrender.com', 'Production server')
		.build();

	const document = SwaggerModule.createDocument(app, config);
	SwaggerModule.setup('api/docs', app, document, {
		swaggerOptions: {
			persistAuthorization: true,
			displayRequestDuration: true,
			filter: true,
			showExtensions: true,
			showCommonExtensions: true,
		},
		customSiteTitle: 'E-Learning API Documentation',
		customfavIcon: '/favicon.ico',
		customCss: '.swagger-ui .topbar { display: none }',
	});

	app.enableCors({
		origin: true,
		methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
		credentials: true,
	});

	await app.listen(port);
	// eslint-disable-next-line no-console
	console.log(`🚀 Application started on http://localhost:${port}`);
	// eslint-disable-next-line no-console
	console.log(`📚 Swagger documentation available at http://localhost:${port}/api/docs`);
}
bootstrap();
