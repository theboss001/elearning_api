import { CommandBus, EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { InstructorProfileCreatedEvent } from '../cmd/instructor-profile-created.event';
import { Inject, Logger } from '@nestjs/common';
import { SendInstructorWelcomeEmailCommand } from '@modules/email';
import { EnvironmentConfigService } from '@config/environment-config';
import { AppProvidersTokens } from '@utils/app-constants';

@EventsHandler(InstructorProfileCreatedEvent)
export class InstructorProfileCreatedEventHandler
	implements IEventHandler<InstructorProfileCreatedEvent>
{
	private readonly logger = new Logger(InstructorProfileCreatedEventHandler.name);

	constructor(
		private readonly commandBus: CommandBus,
		@Inject(AppProvidersTokens.APP_ENVIRONMENT_CONFIG_SERVICE)
		private readonly envConfig: EnvironmentConfigService,
	) {}

	async handle(event: InstructorProfileCreatedEvent): Promise<void> {
		this.logger.log(
			`Instructor profile ${event.instructor.id} created for user ${event.userId}`,
		);

		const instructorUser = event.instructor.user;
		const email = event.instructor.contactEmail || instructorUser?.email;

		if (!email) {
			this.logger.warn(
				`Instructor profile ${event.instructor.id} has no contact email; welcome email skipped`,
			);
			return;
		}

		const dashboardUrl =
			this.envConfig.getFrontendBaseUrl()?.concat('/instructor/dashboard') ?? undefined;
		const instructorDisplayName =
			event.instructor.fullName ??
			`${event.instructor.firstName} ${event.instructor.lastName}`.trim();

		await this.commandBus.execute(
			new SendInstructorWelcomeEmailCommand(
				email,
				instructorDisplayName,
				event.lang,
				dashboardUrl,
			),
		);
	}
}
