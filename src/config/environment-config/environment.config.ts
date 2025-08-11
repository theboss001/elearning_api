import { NamespacedConfigTokens } from '@enums/tokens';
import { registerAs } from '@nestjs/config';
import { validateEnvironment } from '@validators/config-validation';

export const environmentConfig = registerAs(
  NamespacedConfigTokens.ENVIRONMENT,
  () => {
    // Create config with fallback values
    const config = {
      NODE_ENV: process.env.NODE_ENV,
      APP_ENV: process.env.APP_ENV,
      APP_PORT: parseInt(process.env.APP_PORT),
      APP_NAME: process.env.APP_NAME,
      APP_DESCRIPTION: process.env.APP_DESCRIPTION,
      APP_VERSION: process.env.APP_VERSION,
      APP_AUTHOR: process.env.APP_AUTHOR,
      APP_LICENSE: process.env.APP_LICENSE,
      APP_COPYRIGHT: process.env.APP_COPYRIGHT,
      APP_CONTACT: process.env.APP_CONTACT,
    };
    // Validate the config
    return validateEnvironment(config);
  },
);
