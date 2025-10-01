import { Test, TestingModule } from '@nestjs/testing';
import { AppTranslationService } from './app-translation.service';
import { I18nService } from 'nestjs-i18n';
import { getRepositoryToken } from '@nestjs/typeorm';
import { SupportedLanguageEntity } from '@entities/supported-language.entity';

describe('AppI18nService', () => {
  let service: AppTranslationService;

  const mockLanguageRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
  };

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
        {
          provide: getRepositoryToken(SupportedLanguageEntity),
          useValue: mockLanguageRepository,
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

  describe('getSupportedLanguages', () => {
    it('should return supported languages from database', async () => {
      const mockLanguages = [
        { id: '1', name: 'English', iso6391: 'en' },
        { id: '2', name: 'French', iso6391: 'fr' },
      ];

      mockLanguageRepository.find.mockResolvedValue(mockLanguages);

      const result = await service.getSupportedLanguages();

      expect(result).toEqual(mockLanguages);
      expect(mockLanguageRepository.find).toHaveBeenCalledWith({
        order: { name: 'ASC' },
      });
    });
  });

  describe('getLanguageByIsoCode', () => {
    it('should return language by ISO code', async () => {
      const mockLanguage = { id: '1', name: 'English', iso6391: 'en' };
      const isoCode = 'en';

      mockLanguageRepository.findOne.mockResolvedValue(mockLanguage);

      const result = await service.getLanguageByIsoCode(isoCode);

      expect(result).toEqual(mockLanguage);
      expect(mockLanguageRepository.findOne).toHaveBeenCalledWith({
        where: [
          { iso6391: isoCode },
          { iso6392: isoCode },
          { iso6393: isoCode },
        ],
      });
    });

    it('should return null when language not found', async () => {
      const isoCode = 'nonexistent';

      mockLanguageRepository.findOne.mockResolvedValue(null);

      const result = await service.getLanguageByIsoCode(isoCode);

      expect(result).toBeNull();
    });
  });

  describe('isLanguageSupported', () => {
    it('should return true when language is supported', async () => {
      const mockLanguage = { id: '1', name: 'English', iso6391: 'en' };
      const isoCode = 'en';

      mockLanguageRepository.findOne.mockResolvedValue(mockLanguage);

      const result = await service.isLanguageSupported(isoCode);

      expect(result).toBe(true);
    });

    it('should return false when language is not supported', async () => {
      const isoCode = 'nonexistent';

      mockLanguageRepository.findOne.mockResolvedValue(null);

      const result = await service.isLanguageSupported(isoCode);

      expect(result).toBe(false);
    });
  });

  describe('getAvailableLanguages', () => {
    it('should return available language codes', async () => {
      const mockLanguages = [
        { id: '1', name: 'English', iso6391: 'en' },
        { id: '2', name: 'French', iso6391: 'fr' },
      ];

      mockLanguageRepository.find.mockResolvedValue(mockLanguages);

      const result = await service.getAvailableLanguages();

      expect(result).toEqual(['en', 'fr']);
    });
  });

  describe('translateWithFallback', () => {
    it('should translate with requested language when supported', async () => {
      const key = 'welcome';
      const lang = 'fr';
      const expectedTranslation = 'Bienvenue';

      mockLanguageRepository.findOne.mockResolvedValue({
        id: '1',
        iso6391: 'fr',
      });
      mockI18nService.translate.mockResolvedValue(expectedTranslation);

      const result = await service.translateWithFallback(key, { lang });

      expect(result).toBe(expectedTranslation);
      expect(mockI18nService.translate).toHaveBeenCalledWith(key, { lang });
    });

    it('should fallback to default language when requested language not supported', async () => {
      const key = 'welcome';
      const lang = 'unsupported';
      const fallbackLang = 'en';
      const expectedTranslation = 'Welcome';

      mockLanguageRepository.findOne.mockResolvedValue(null);
      mockI18nService.translate.mockResolvedValue(expectedTranslation);

      const result = await service.translateWithFallback(key, {
        lang,
        fallbackLang,
      });

      expect(result).toBe(expectedTranslation);
      expect(mockI18nService.translate).toHaveBeenCalledWith(key, {
        lang: fallbackLang,
      });
    });
  });
});
