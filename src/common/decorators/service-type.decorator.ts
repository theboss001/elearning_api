import { SetMetadata } from '@nestjs/common';
import { ServiceType } from '@entities/api-key.entity';

/**
 * Require Service Type Decorator
 *
 * Specifies which service types can access an API key protected route.
 * Used in conjunction with ApiKeyGuard.
 *
 * @param serviceTypes - One or more ServiceType values
 *
 * @example
 * ```typescript
 * @UseGuards(ApiKeyGuard)
 * @RequireServiceType(ServiceType.SCHEDULER)
 * @Post('scheduled-tasks/cleanup')
 * async cleanupOldData() {
 *   // Only scheduler service can run this
 * }
 * ```
 *
 * @example Multiple service types
 * ```typescript
 * @RequireServiceType(ServiceType.SCHEDULER, ServiceType.AI_AGENT)
 * @Post('batch-process')
 * async batchProcess() {
 *   // Scheduler or AI agent can run this
 * }
 * ```
 */
export const SERVICE_TYPE_KEY = 'serviceTypes';
export const RequireServiceType = (...serviceTypes: ServiceType[]) =>
	SetMetadata(SERVICE_TYPE_KEY, serviceTypes);
