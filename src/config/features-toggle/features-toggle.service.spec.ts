import { Test, TestingModule } from '@nestjs/testing';
import { FeaturesToggleConfigService } from './features-toggle.service';

describe('FeaturesToggleConfigService', () => {
  let service: FeaturesToggleConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FeaturesToggleConfigService],
    }).compile();

    service = module.get<FeaturesToggleConfigService>(
      FeaturesToggleConfigService,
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
