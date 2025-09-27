import { Test, TestingModule } from '@nestjs/testing';
import { ConfigModule } from '@nestjs/config';
import { DatabaseConfigService } from './database-config.service';
import { EnvironmentConfigService } from '@config/environment-config/environment-config.service';
import { AppProvidersTokens } from '@utils/app-constants';

describe('DatabaseConfigService', () => {
  let service: DatabaseConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [ConfigModule.forRoot()],
      providers: [
        DatabaseConfigService,
        {
          provide: AppProvidersTokens.APP_ENVIRONMENT_CONFIG_SERVICE,
          useClass: EnvironmentConfigService,
        },
      ],
    }).compile();

    service = module.get<DatabaseConfigService>(DatabaseConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
