import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { FeaturesToggleConfigService } from './features-toggle.service';
import { FeatureToggleConfig } from '@interfaces/features-toggle';

describe('FeaturesToggleConfigService', () => {
  let service: FeaturesToggleConfigService;
  let configService: jest.Mocked<ConfigService>;

  const mockFeatureConfig: FeatureToggleConfig = {
    feature: 'feature1',
    enabled: true,
    scope: 'global',
    state: 'stable',
    description: 'Test feature',
  };

  beforeEach(async () => {
    const mockConfigService = {
      get: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FeaturesToggleConfigService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<FeaturesToggleConfigService>(
      FeaturesToggleConfigService,
    );
    configService = module.get(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return the feature when it exists in config', () => {
    // Mock the config service to return a feature config
    configService.get.mockReturnValue(mockFeatureConfig);

    const feature = service.getFeature('feature1');
    
    expect(feature).toBeDefined();
    expect(feature).toEqual(mockFeatureConfig);
    expect(configService.get).toHaveBeenCalledWith(
      'featuresToggle.features.feature1',
      { infer: true }
    );
  });

  it('should return undefined when feature does not exist in config', () => {
    // Mock the config service to return undefined
    configService.get.mockReturnValue(undefined);

    const feature = service.getFeature('nonexistent');
    
    expect(feature).toBeUndefined();
    expect(configService.get).toHaveBeenCalledWith(
      'featuresToggle.features.nonexistent',
      { infer: true }
    );
  });

  it('should cache feature config after first retrieval', () => {
    configService.get.mockReturnValue(mockFeatureConfig);

    // First call
    const feature1 = service.getFeature('feature1');
    // Second call
    const feature2 = service.getFeature('feature1');

    expect(feature1).toEqual(feature2);
    expect(configService.get).toHaveBeenCalledTimes(1);
  });

  it('should return all features', () => {
    configService.get.mockReturnValue(mockFeatureConfig);
    
    service.getFeature('feature1');
    const features = service.getFeatures();

    expect(features).toHaveProperty('feature1');
    expect(features.feature1).toEqual(mockFeatureConfig);
  });

  it('should filter features by scope', () => {
    const globalFeature: FeatureToggleConfig = {
      feature: 'globalFeature',
      enabled: true,
      scope: 'global',
      state: 'stable',
      description: 'Global feature',
    };

    const localFeature: FeatureToggleConfig = {
      feature: 'localFeature',
      enabled: true,
      scope: 'local',
      state: 'stable',
      description: 'Local feature',
    };

    configService.get
      .mockReturnValueOnce(globalFeature)
      .mockReturnValueOnce(localFeature);

    service.getFeature('globalFeature');
    service.getFeature('localFeature');

    const globalFeatures = service.getFeaturesByScope('global');
    const localFeatures = service.getFeaturesByScope('local');

    expect(globalFeatures).toHaveLength(1);
    expect(globalFeatures[0]).toEqual(globalFeature);
    expect(localFeatures).toHaveLength(1);
    expect(localFeatures[0]).toEqual(localFeature);
  });

  it('should filter features by enabled state', () => {
    const enabledFeature: FeatureToggleConfig = {
      feature: 'enabledFeature',
      enabled: true,
      scope: 'global',
      state: 'stable',
      description: 'Enabled feature',
    };

    const disabledFeature: FeatureToggleConfig = {
      feature: 'disabledFeature',
      enabled: false,
      scope: 'global',
      state: 'stable',
      description: 'Disabled feature',
    };

    configService.get
      .mockReturnValueOnce(enabledFeature)
      .mockReturnValueOnce(disabledFeature);

    service.getFeature('enabledFeature');
    service.getFeature('disabledFeature');

    const enabledFeatures = service.getFeaturesByEnabled(true);
    const disabledFeatures = service.getFeaturesByEnabled(false);

    expect(enabledFeatures).toHaveLength(1);
    expect(enabledFeatures[0]).toEqual(enabledFeature);
    expect(disabledFeatures).toHaveLength(1);
    expect(disabledFeatures[0]).toEqual(disabledFeature);
  });

  it('should set feature enabled state', () => {
    configService.get.mockReturnValue(mockFeatureConfig);
    
    service.getFeature('feature1');
    service.setFeature('feature1', false);

    const feature = service.getFeature('feature1');
    expect(feature.enabled).toBe(false);
  });

  it('should not throw error when setting feature that does not exist', () => {
    configService.get.mockReturnValue(undefined);
    
    expect(() => {
      service.setFeature('nonexistent', true);
    }).not.toThrow();
  });

  it('should delete feature', () => {
    configService.get.mockReturnValue(mockFeatureConfig);
    
    service.getFeature('feature1');
    service.deleteFeature('feature1');

    const features = service.getFeatures();
    expect(features).not.toHaveProperty('feature1');
  });
});
