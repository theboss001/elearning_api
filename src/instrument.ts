import * as Sentry from '@sentry/nestjs';
import { nodeProfilingIntegration } from '@sentry/profiling-node';
// Ensure to call this before requiring any other modules!

Sentry.init({
	dsn: process.env.SENTRY_DSN || '',
	environment: process.env.NODE_ENV || 'development',
	integrations: [
		// Add our Profiling integration
		nodeProfilingIntegration(),
	],
	// Set tracesSampleRate to 1.0 to capture 100%
	// of transactions for tracing.
	// We recommend adjusting this value in production
	// Learn more at
	// https://docs.sentry.io/platforms/javascript/guides/nestjs/configuration/options/#tracesSampleRate
	tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
	// Set profilesSampleRate to 1.0 to profile 100%
	// of sampled transactions.
	// This is relative to tracesSampleRate
	// Learn more at
	// https://docs.sentry.io/platforms/javascript/guides/nestjs/configuration/options/#profilesSampleRate
	profilesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,

	// Filter out specific exceptions if needed (optional)
	beforeSend(event, hint) {
		// You can filter exceptions here if needed
		// For example, you might want to skip certain low-priority errors in production

		// Add additional debugging information
		if (hint.originalException) {
			event.extra = {
				...event.extra,
				exceptionMessage:
					hint.originalException instanceof Error
						? hint.originalException.message
						: String(hint.originalException),
			};
		}

		return event;
	},
});
