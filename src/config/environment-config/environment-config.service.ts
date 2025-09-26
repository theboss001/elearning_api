import { APP_ENVIRONMENT, NODE_ENVIRONMENT } from '@enums/app-environment';
import {
  IAppEnvironment,
  IAppValidationSchema,
  IAppEnvironmentConfigService,
} from '@interfaces/app-environment';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface CompositeConfigServiceSchema extends IAppValidationSchema {}

@Injectable()
export class EnvironmentConfigService
  implements IAppEnvironmentConfigService<IAppEnvironment>
{
  constructor(
    private readonly configService: ConfigService<CompositeConfigServiceSchema>,
  ) {}

  getHost(): string {
    return this.configService.get<string>(`database.host`, {
      infer: true,
    });
  }

  getPort(): number {
    return this.configService.get<number>(`database.port`, {
      infer: true,
    });
  }

  getUsername(): string {
    return this.configService.get<string>(`database.username`, {
      infer: true,
    });
  }

  getPassword(): string {
    return this.configService.get<string>(`database.password`, {
      infer: true,
    });
  }

  getDatabase(): string {
    return this.configService.get<string>(`database.database`, {
      infer: true,
    });
  }

  getNodeEnv(): NODE_ENVIRONMENT {
    return this.configService.get<NODE_ENVIRONMENT>(`environment.nodeEnv`, {
      infer: true,
    }) as NODE_ENVIRONMENT;
  }

  getAppPort(): number {
    return this.configService.get<number>(`environment.appPort`, {
      infer: true,
    });
  }

  getAppEnv(): APP_ENVIRONMENT {
    return this.configService.get<APP_ENVIRONMENT>(`environment.appEnv`, {
      infer: true,
    }) as APP_ENVIRONMENT;
  }

  getAppName(): string {
    return this.configService.get<string>(`environment.appName`, {
      infer: true,
    });
  }

  getAppDescription(): string {
    return this.configService.get<string>(`environment.appDescription`, {
      infer: true,
    });
  }

  getAppVersion(): string {
    return this.configService.get<string>(`environment.appVersion`, {
      infer: true,
    });
  }

  getAppAuthor(): string {
    return this.configService.get<string>(`environment.appAuthor`, {
      infer: true,
    });
  }

  getAppLicense(): string {
    return this.configService.get<string>(`environment.appLicense`, {
      infer: true,
    });
  }

  getAppCopyright(): string {
    return this.configService.get<string>(`environment.appCopyright`, {
      infer: true,
    });
  }

  getAppContact(): string {
    return this.configService.get<string>(`environment.appContact`, {
      infer: true,
    });
  }
}
