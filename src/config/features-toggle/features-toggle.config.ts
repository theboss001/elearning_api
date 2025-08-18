import { registerAs } from '@nestjs/config';
import { validateFeaturesToggle } from '@validators/config-validation';

export const featuresToggleConfig = registerAs('featuresToggle', () => {
  const config = {
    feature1: process.env.FEATURE_1 === 'true',
    feature2: process.env.FEATURE_2 === 'true',
  };

  // Validate the config
  return validateFeaturesToggle(config);
});
