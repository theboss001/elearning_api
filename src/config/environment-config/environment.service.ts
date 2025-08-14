import { APP_ENVIRONMENT, NODE_ENVIRONMENT } from '@enums/app-environment';
import { NamespacedConfigTokens } from '@enums/tokens';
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
  getNodeEnv(): NODE_ENVIRONMENT {
    return this.configService.get<NODE_ENVIRONMENT>(
      `${NamespacedConfigTokens.ENVIRONMENT}.node_env`,
      {
        infer: true,
      },
    ) as NODE_ENVIRONMENT;
  }

  getAppPort(): number {
    return this.configService.get<number>(
      `${NamespacedConfigTokens.ENVIRONMENT}.app_port`,
      {
        infer: true,
      },
    );
  }

  getAppEnv(): APP_ENVIRONMENT {
    return this.configService.get<APP_ENVIRONMENT>(
      `${NamespacedConfigTokens.ENVIRONMENT}.app_env`,
      {
        infer: true,
      },
    ) as APP_ENVIRONMENT;
  }

  getAppName(): string {
    return this.configService.get<string>(
      `${NamespacedConfigTokens.ENVIRONMENT}.app_name`,
      {
        infer: true,
      },
    );
  }

  getAppDescription(): string {
    return this.configService.get<string>(
      `${NamespacedConfigTokens.ENVIRONMENT}.app_description`,
      {
        infer: true,
      },
    );
  }

  getAppVersion(): string {
    return this.configService.get<string>(
      `${NamespacedConfigTokens.ENVIRONMENT}.app_version`,
      {
        infer: true,
      },
    );
  }

  getAppAuthor(): string {
    return this.configService.get<string>(
      `${NamespacedConfigTokens.ENVIRONMENT}.app_author`,
      {
        infer: true,
      },
    );
  }

  getAppLicense(): string {
    return this.configService.get<string>(
      `${NamespacedConfigTokens.ENVIRONMENT}.app_license`,
      {
        infer: true,
      },
    );
  }

  getAppCopyright(): string {
    return this.configService.get<string>(
      `${NamespacedConfigTokens.ENVIRONMENT}.app_copyright`,
      {
        infer: true,
      },
    );
  }

  getAppContact(): string {
    return this.configService.get<string>(
      `${NamespacedConfigTokens.ENVIRONMENT}.app_contact`,
      {
        infer: true,
      },
    );
  }
}
