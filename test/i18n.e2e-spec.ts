import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('I18n (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Apply the same validation pipe as in main.ts
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    );

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /', () => {
    it('should return welcome message in English by default', () => {
      return request(app.getHttpServer())
        .get('/')
        .expect(200)
        .expect('Welcome to E-Learning API');
    });

    it('should return welcome message in French when Accept-Language is fr', () => {
      return request(app.getHttpServer())
        .get('/')
        .set('Accept-Language', 'fr')
        .expect(200)
        .expect("Bienvenue dans l'API E-Learning");
    });

    it('should return welcome message in Spanish when Accept-Language is es', () => {
      return request(app.getHttpServer())
        .get('/')
        .set('Accept-Language', 'es')
        .expect(200)
        .expect('Bienvenido a la API de E-Learning');
    });

    it('should return welcome message in German when Accept-Language is de', () => {
      return request(app.getHttpServer())
        .get('/')
        .set('Accept-Language', 'de')
        .expect(200)
        .expect('Willkommen zur E-Learning API');
    });
  });

  describe('GET /i18n-test', () => {
    it('should return i18n test data in English by default', () => {
      return request(app.getHttpServer())
        .get('/i18n-test')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.language).toBe('en');
          expect(res.body.translations.welcome).toBe(
            'Welcome to E-Learning API',
          );
          expect(res.body.translations.hello).toBe('Hello');
        });
    });

    it('should return i18n test data in French when lang query param is fr', () => {
      return request(app.getHttpServer())
        .get('/i18n-test?lang=fr')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.language).toBe('fr');
          expect(res.body.translations.welcome).toBe(
            "Bienvenue dans l'API E-Learning",
          );
          expect(res.body.translations.hello).toBe('Bonjour');
        });
    });

    it('should return i18n test data in Spanish when lang query param is es', () => {
      return request(app.getHttpServer())
        .get('/i18n-test?lang=es')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.language).toBe('es');
          expect(res.body.translations.welcome).toBe(
            'Bienvenido a la API de E-Learning',
          );
          expect(res.body.translations.hello).toBe('Hola');
        });
    });

    it('should return i18n test data in German when lang query param is de', () => {
      return request(app.getHttpServer())
        .get('/i18n-test?lang=de')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.language).toBe('de');
          expect(res.body.translations.welcome).toBe(
            'Willkommen zur E-Learning API',
          );
          expect(res.body.translations.hello).toBe('Hallo');
        });
    });
  });

  describe('GET /languages', () => {
    it('should return supported languages', () => {
      return request(app.getHttpServer())
        .get('/languages')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(Array.isArray(res.body.data)).toBe(true);
        });
    });

    it('should return available i18n languages', () => {
      return request(app.getHttpServer())
        .get('/languages/available')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(Array.isArray(res.body.data)).toBe(true);
          expect(res.body.data).toContain('en');
          expect(res.body.data).toContain('fr');
          expect(res.body.data).toContain('es');
          expect(res.body.data).toContain('de');
        });
    });

    it('should return current language', () => {
      return request(app.getHttpServer())
        .get('/languages/current')
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toHaveProperty('currentLanguage');
          expect(res.body.data).toHaveProperty('requestedLanguage');
        });
    });
  });
});
