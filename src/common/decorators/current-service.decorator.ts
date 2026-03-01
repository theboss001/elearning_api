import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Service information attached to request by ApiKeyGuard
 */
export interface ServiceInfo {
	id?: string;
	name: string;
	type: string;
	permissions?: string[];
}

/**
 * Current Service Decorator
 *
 * Extracts authenticated service information from request object.
 * Requires ApiKeyGuard to run first (populates request.service).
 *
 * @example
 * ```typescript
 * @UseGuards(ApiKeyGuard)
 * @Post('webhooks/process')
 * async processWebhook(
 *   @Body() payload: any,
 *   @CurrentService() service: ServiceInfo,
 * ) {
 *   console.log(`Webhook from ${service.name} (${service.type})`);
 *   // Process webhook
 * }
 * ```
 *
 * @example With property extraction
 * ```typescript
 * @Post('batch-job')
 * async runBatchJob(@CurrentService('type') serviceType: string) {
 *   console.log(`Job triggered by service type: ${serviceType}`);
 * }
 * ```
 */
export const CurrentService = createParamDecorator(
	(data: keyof ServiceInfo | undefined, ctx: ExecutionContext) => {
		const request = ctx.switchToHttp().getRequest();
		const service = request.service as ServiceInfo;

		// If property name is specified, return that property
		if (data && service) {
			return service[data];
		}

		// Otherwise return the full service object
		return service;
	},
);
