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
  NODE_ENV: NODE_ENVIRONMENT;

  @IsEnum(APP_ENVIRONMENT)
  APP_ENV: APP_ENVIRONMENT;

  @IsNumber()
  @Min(0)
  @Max(65535)
  APP_PORT: number;

  @IsString()
  @IsNotEmpty()
  APP_NAME: string;

  @IsString()
  @IsOptional()
  APP_DESCRIPTION?: string;

  @IsString()
  @IsOptional()
  APP_VERSION: string;

  @IsString()
  @IsOptional()
  APP_AUTHOR: string;

  @IsString()
  @IsOptional()
  APP_LICENSE: string;

  @IsString()
  @IsOptional()
  APP_COPYRIGHT: string;

  @IsString()
  @IsOptional()
  APP_CONTACT: string;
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
