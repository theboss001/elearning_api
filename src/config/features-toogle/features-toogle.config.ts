import { NamespacedConfigTokens } from '@enums/tokens/namespaced-config.tokens';
import { registerAs } from '@nestjs/config';
import { validateFeaturesToogle } from '@validators/config-validation';

export const featuresToogleConfig = registerAs(
  NamespacedConfigTokens.FEATURES_TOOGLE,
  () => {
    const config = {
      feature1: process.env.FEATURE_1 === 'true',
      feature2: process.env.FEATURE_2 === 'true',
    };

    // Validate the config
    return validateFeaturesToogle(config);
  },
);
