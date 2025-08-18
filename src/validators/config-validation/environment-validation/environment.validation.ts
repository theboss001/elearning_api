import { plainToInstance } from 'class-transformer';
import {
  IsNumber,
  IsEnum,
  Max,
  Min,
  validateSync,
  IsString,
  IsNotEmpty,
  IsOptional,
} from 'class-validator';
import { APP_ENVIRONMENT, NODE_ENVIRONMENT } from '@enums/app-environment';
import {
  IAppEnvironment,
  IAppValidationSchema,
} from '@interfaces/app-environment';

class AppEnvironmentVariable implements IAppValidationSchema {
  @IsEnum(NODE_ENVIRONMENT)
  nodeEnv: NODE_ENVIRONMENT;

  @IsEnum(APP_ENVIRONMENT)
  appEnv: APP_ENVIRONMENT;

  @IsNumber()
  @Min(0)
  @Max(65535)
  appPort: number;

  @IsString()
  @IsNotEmpty()
  appName: string;

  @IsString()
  @IsOptional()
  appDescription?: string;

  @IsString()
  @IsOptional()
  appVersion?: string;

  @IsString()
  @IsOptional()
  appAuthor?: string;

  @IsString()
  @IsOptional()
  appLicense?: string;

  @IsString()
  @IsOptional()
  appCopyright?: string;

  @IsString()
  @IsOptional()
  appContact?: string;
}

export function validateEnvironment(
  config: Record<string, unknown>,
): IAppEnvironment {
  const validatedConfig = plainToInstance(AppEnvironmentVariable, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(errors.toString());
  }

  return validatedConfig as unknown as IAppEnvironment;
}
