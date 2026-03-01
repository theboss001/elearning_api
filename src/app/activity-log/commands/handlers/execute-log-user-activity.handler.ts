import { CommandHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { LogUserActivityCommand } from '../impl/log-user-activity.command';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(LogUserActivityCommand)
export class LogUserActivityHandler extends ApplicationCommandHandler<
	LogUserActivityCommand,
	void
> {
	private readonly logger = new Logger(LogUserActivityHandler.name);

	constructor(unitOfWork: UnitOfWork) {
		super(unitOfWork);
	}

	async action(command: LogUserActivityCommand): Promise<void> {
		const {
			queryRunnerId,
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
			const activityLogRepo = this.unitOfWork.getActivityLogRepository(queryRunnerId);
			await activityLogRepo.logActivity({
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
