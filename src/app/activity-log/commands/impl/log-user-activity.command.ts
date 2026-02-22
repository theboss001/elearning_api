import { ICommand } from '@nestjs/cqrs';
import { ActivityActionEnum, ActorTypeEnum } from '@enums/activity-log';

export class LogUserActivityCommand implements ICommand {
	constructor(
		public readonly subject: string,
		public readonly subjectId: string,
		public readonly action: ActivityActionEnum,
		public readonly countryId: string,
		public readonly countryName: string,
		public readonly actorType: ActorTypeEnum,
		public readonly actorId?: string,
		public readonly metadata?: Record<string, unknown>,
		public readonly device?: string,
		public readonly userAgent?: string,
	) {}
}
