import { Test, TestingModule } from '@nestjs/testing';
import { FeaturesToogleConfigService } from './features-toogle.service';
import { AppProvidersTokens } from '@utils/app-constants';

describe('FeaturesToogleConfigService', () => {
  let service: FeaturesToogleConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FeaturesToogleConfigService],
    }).compile();

    service = module.get<FeaturesToogleConfigService>(
      AppProvidersTokens.APP_FEATURES_TOOGLE_CONFIG_SERVICE,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return the feature', () => {
    const feature = service.getFeature('feature1');
    expect(feature).toBeDefined();
  });
});
