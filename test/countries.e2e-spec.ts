import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Countries (e2e)', () => {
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

  describe('/countries (GET)', () => {
    it('should return countries list with pagination', () => {
      return request(app.getHttpServer())
        .get('/countries')
        .query({ page: 1, limit: 10 })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
          expect(res.body).toHaveProperty('total');
          expect(res.body).toHaveProperty('page', 1);
          expect(res.body).toHaveProperty('limit', 10);
          expect(Array.isArray(res.body.data)).toBe(true);
        });
    });

    it('should filter countries by continent', () => {
      return request(app.getHttpServer())
        .get('/countries')
        .query({ continent: 'Europe', page: 1, limit: 10 })
        .expect(200)
        .expect((res) => {
          expect(res.body.data).toBeDefined();
          if (res.body.data.length > 0) {
            res.body.data.forEach((country: any) => {
              expect(country.continent).toBe('Europe');
            });
          }
        });
    });

    it('should filter countries by currency code', () => {
      return request(app.getHttpServer())
        .get('/countries')
        .query({ currencyCode: 'EUR', page: 1, limit: 10 })
        .expect(200)
        .expect((res) => {
          expect(res.body.data).toBeDefined();
          if (res.body.data.length > 0) {
            res.body.data.forEach((country: any) => {
              expect(country.currencyCode).toBe('EUR');
            });
          }
        });
    });

    it('should filter landlocked countries', () => {
      return request(app.getHttpServer())
        .get('/countries')
        .query({ isLandlocked: 'true', page: 1, limit: 10 })
        .expect(200)
        .expect((res) => {
          expect(res.body.data).toBeDefined();
          if (res.body.data.length > 0) {
            res.body.data.forEach((country: any) => {
              expect(country.isLandlocked).toBe(true);
            });
          }
        });
    });

    it('should search countries by name', () => {
      return request(app.getHttpServer())
        .get('/countries')
        .query({ search: 'France', page: 1, limit: 10 })
        .expect(200)
        .expect((res) => {
          expect(res.body.data).toBeDefined();
          if (res.body.data.length > 0) {
            const hasFrance = res.body.data.some((country: any) =>
              country.name.toLowerCase().includes('france'),
            );
            expect(hasFrance).toBe(true);
          }
        });
    });

    it('should handle invalid pagination parameters', () => {
      return request(app.getHttpServer())
        .get('/countries')
        .query({ page: -1, limit: 0 })
        .expect(400);
    });
  });

  describe('/countries/search (GET)', () => {
    it('should search countries by name or code', () => {
      return request(app.getHttpServer())
        .get('/countries/search')
        .query({ q: 'France', limit: 5 })
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeLessThanOrEqual(5);
          if (res.body.length > 0) {
            const hasFrance = res.body.some(
              (country: any) =>
                country.name.toLowerCase().includes('france') ||
                country.code.toLowerCase().includes('france'),
            );
            expect(hasFrance).toBe(true);
          }
        });
    });

    it('should return error when search term is missing', () => {
      return request(app.getHttpServer())
        .get('/countries/search')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('error', 'Search term is required');
        });
    });
  });

  describe('/countries/:code (GET)', () => {
    it('should return country by valid code', () => {
      return request(app.getHttpServer())
        .get('/countries/FR')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('code', 'FR');
          expect(res.body).toHaveProperty('name');
          expect(res.body).toHaveProperty('continent');
        });
    });

    it('should return 404 for invalid country code', () => {
      return request(app.getHttpServer()).get('/countries/INVALID').expect(404);
    });
  });

  describe('/countries/with-languages (GET)', () => {
    it('should return countries with languages', () => {
      return request(app.getHttpServer())
        .get('/countries/with-languages')
        .query({ page: 1, limit: 10 })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
          expect(Array.isArray(res.body.data)).toBe(true);
        });
    });
  });

  describe('/countries/with-taxes (GET)', () => {
    it('should return countries with taxes', () => {
      return request(app.getHttpServer())
        .get('/countries/with-taxes')
        .query({ page: 1, limit: 10 })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
          expect(Array.isArray(res.body.data)).toBe(true);
        });
    });
  });

  describe('/countries/with-payment-methods (GET)', () => {
    it('should return countries with payment methods', () => {
      return request(app.getHttpServer())
        .get('/countries/with-payment-methods')
        .query({ page: 1, limit: 10 })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
          expect(Array.isArray(res.body.data)).toBe(true);
        });
    });
  });

  describe('/countries/meta/statistics (GET)', () => {
    it('should return country statistics', () => {
      return request(app.getHttpServer())
        .get('/countries/meta/statistics')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('total');
          expect(res.body).toHaveProperty('byContinent');
          expect(res.body).toHaveProperty('byRegion');
          expect(res.body).toHaveProperty('landlockedCount');
          expect(res.body).toHaveProperty('nonLandlockedCount');
          expect(typeof res.body.total).toBe('number');
          expect(typeof res.body.landlockedCount).toBe('number');
          expect(typeof res.body.nonLandlockedCount).toBe('number');
        });
    });
  });
});
