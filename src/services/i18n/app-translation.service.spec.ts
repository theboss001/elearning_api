import { Test, TestingModule } from '@nestjs/testing';
import { AppTranslationService } from './app-translation.service';
import { I18nService } from 'nestjs-i18n';

describe('AppTranslationService', () => {
  let service: AppTranslationService;

  const mockI18nService = {
    translate: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppTranslationService,
        {
          provide: I18nService,
          useValue: mockI18nService,
        },
      ],
    }).compile();

    service = module.get<AppTranslationService>(AppTranslationService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('translate', () => {
    it('should translate a key successfully', async () => {
      const key = 'welcome';
      const lang = 'en';
      const expectedTranslation = 'Welcome to E-Learning API';

      mockI18nService.translate.mockResolvedValue(expectedTranslation);

      const result = await service.translate(key, { lang });

      expect(result).toBe(expectedTranslation);
      expect(mockI18nService.translate).toHaveBeenCalledWith(key, { lang });
    });

    it('should return default value when translation fails', async () => {
      const key = 'nonexistent.key';
      const lang = 'en';
      const defaultValue = 'Default message';

      mockI18nService.translate.mockRejectedValue(
        new Error('Translation failed'),
      );

      const result = await service.translate(key, { lang, defaultValue });

      expect(result).toBe(defaultValue);
    });

    it('should return key when no default value provided and translation fails', async () => {
      const key = 'nonexistent.key';
      const lang = 'en';

      mockI18nService.translate.mockRejectedValue(
        new Error('Translation failed'),
      );

      const result = await service.translate(key, { lang });

      expect(result).toBe(key);
    });
  });

  describe('translateWithFallback', () => {
    it('should translate with requested language when successful', async () => {
      const key = 'welcome';
      const lang = 'fr';
      const expectedTranslation = 'Bienvenue';

      mockI18nService.translate.mockResolvedValue(expectedTranslation);

      const result = await service.translateWithFallback(key, { lang });

      expect(result).toBe(expectedTranslation);
      expect(mockI18nService.translate).toHaveBeenCalledWith(key, { lang });
    });

    it('should fallback to default language when requested language fails', async () => {
      const key = 'welcome';
      const lang = 'unsupported';
      const fallbackLang = 'en';
      const expectedTranslation = 'Welcome';

      mockI18nService.translate
        .mockRejectedValueOnce(new Error('Translation failed'))
        .mockResolvedValueOnce(expectedTranslation);

      const result = await service.translateWithFallback(key, {
        lang,
        fallbackLang,
      });

      expect(result).toBe(expectedTranslation);
      expect(mockI18nService.translate).toHaveBeenCalledWith(key, {
        lang: fallbackLang,
      });
    });

    it('should return key when both translations fail', async () => {
      const key = 'welcome';
      const lang = 'unsupported';
      const fallbackLang = 'en';

      mockI18nService.translate.mockRejectedValue(
        new Error('Translation failed'),
      );

      const result = await service.translateWithFallback(key, {
        lang,
        fallbackLang,
      });

      expect(result).toBe(key);
    });
  });

  describe('getCurrentLanguage', () => {
    it('should return default language', () => {
      const result = service.getCurrentLanguage();
      expect(result).toBe('en');
    });
  });

  describe('setLanguage', () => {
    it('should log language setting', () => {
      const lang = 'fr';
      const loggerSpy = jest
        .spyOn(service['logger'], 'debug')
        .mockImplementation();

      service.setLanguage(lang);

      expect(loggerSpy).toHaveBeenCalledWith(`Language set to: ${lang}`);

      loggerSpy.mockRestore();
    });
  });
});
