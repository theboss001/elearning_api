import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { LogUserActivityCommand } from '../impl/log-user-activity.command';
import { ActivityLogRepository } from '@repositories/activity-log-repository';

@CommandHandler(LogUserActivityCommand)
export class LogUserActivityHandler implements ICommandHandler<LogUserActivityCommand, void> {
	private readonly logger = new Logger(LogUserActivityHandler.name);

	constructor(private readonly activityLogRepository: ActivityLogRepository) {}

	async execute(command: LogUserActivityCommand): Promise<void> {
		const {
			subject,
			subjectId,
			action,
			countryId,
			countryName,
			actorType,
			actorId,
			metadata,
			device,
			userAgent,
		} = command;

		try {
			await this.activityLogRepository.logActivity({
				subject,
				subjectId,
				action,
				countryId,
				countryName,
				actorType,
				actorId,
				metadata,
				device,
				userAgent,
			});

			this.logger.log(
				`Activity logged: ${action} on ${subject}:${subjectId} by ${actorType}${actorId ? `:${actorId}` : ''}`,
			);
		} catch (error: any) {
			this.logger.error(
				`Failed to log activity: ${action} on ${subject}:${subjectId}`,
				error.stack,
			);
		}
	}
}
