import { plainToInstance } from 'class-transformer';
import { validateSync, IsBoolean, IsNotEmpty } from 'class-validator';
import { IFeaturesToggleValidationSchema } from '@interfaces/features-toggle';

class FeaturesToggleConfig {
  @IsBoolean()
  @IsNotEmpty()
  feature1: boolean;

  @IsBoolean()
  @IsNotEmpty()
  feature2: boolean;
}

export function validateFeaturesToggle(
  config: Record<string, unknown>,
): IFeaturesToggleValidationSchema {
  const validatedConfig = plainToInstance(FeaturesToggleConfig, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });
  if (errors.length > 0) {
    throw new Error(errors.toString());
  }
  return validatedConfig as unknown as IFeaturesToggleValidationSchema;
}
