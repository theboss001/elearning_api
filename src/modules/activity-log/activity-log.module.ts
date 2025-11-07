import { Global, Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ActivityLogEntity } from '@entities/activity-log.entity';
import { ActivitylogRepository } from '@repositories/activity-log-repository';
import { LogUserActivityHandler } from './commands/handlers';
import { GetActivityLogsHandler } from './queries/handlers';
import { ActivityLogSaga } from './sagas/activity-log.saga';

const CommandHandlers = [LogUserActivityHandler];
const QueryHandlers = [GetActivityLogsHandler];
const Sagas = [ActivityLogSaga];

@Global()
@Module({
	imports: [CqrsModule, TypeOrmModule.forFeature([ActivityLogEntity])],
	providers: [ActivitylogRepository, ...CommandHandlers, ...QueryHandlers, ...Sagas],
	exports: [ActivitylogRepository],
})
export class ActivityLogModule {}
