import { Global, Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ActivityLogEntity } from '@entities/activity-log.entity';
import { ActivityLogRepository } from '@repositories/activity-log-repository';
import { LogUserActivityHandler } from './commands/handlers';
import { GetActivityLogsHandler } from './queries/handlers';
import { ActivityLogSaga } from './sagas/activity-log.saga';
import { UnitOfWork } from '@repositories/unit-of-work';
import {
	ACTIVITY_LOG_EVENT_MAPPERS,
	ActivityLogEventMapper,
	ActivityLogEventRegistry,
	UserLoginActivityLogMapper,
	UserRegistrationActivityLogMapper,
} from './event-mappers';

const CommandHandlers = [LogUserActivityHandler];
const QueryHandlers = [GetActivityLogsHandler];
const Sagas = [ActivityLogSaga];
const ActivityLogEventMappers = [UserRegistrationActivityLogMapper, UserLoginActivityLogMapper];

@Global()
@Module({
	imports: [CqrsModule, TypeOrmModule.forFeature([ActivityLogEntity])],
	providers: [
		ActivityLogRepository,
		ActivityLogEventRegistry,
		...CommandHandlers,
		...QueryHandlers,
		...Sagas,
		...ActivityLogEventMappers,
		{
			provide: ACTIVITY_LOG_EVENT_MAPPERS,
			useFactory: (...mappers: ActivityLogEventMapper<unknown>[]) => mappers,
			inject: ActivityLogEventMappers,
		},
		UnitOfWork,
	],
	exports: [ActivityLogRepository],
})
export class ActivityLogModule {}
