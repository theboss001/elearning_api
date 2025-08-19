import { registerAs } from '@nestjs/config';
import { validateEnvironment } from '@validators/config-validation';

export const environmentConfig = registerAs('environment', () => {
  // Create config with fallback values
  const config = {
    nodeEnv: process.env.NODE_ENV,
    appEnv: process.env.APP_ENV,
    appPort: parseInt(process.env.APP_PORT),
    appName: process.env.APP_NAME,
    appDescription: process.env.APP_DESCRIPTION,
    appVersion: process.env.APP_VERSION,
    appAuthor: process.env.APP_AUTHOR,
    appLicence: process.env.APP_LICENSE,
    appCopyright: process.env.APP_COPYRIGHT,
    appContact: process.env.APP_CONTACT,
  };
  // Validate the config
  return validateEnvironment(config);
});
