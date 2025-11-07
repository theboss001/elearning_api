import { IApplicationEntity } from './application-entity.interface';
import { ActorTypeEnum } from '@enums/activity-log';

export interface IActivityLog extends IApplicationEntity {
	subject: string;
	countryId: string;
	countryName: string;
	subjectId: string;
	action: string;
	timestamp: Date;
	actorId?: string;
	actorType: ActorTypeEnum;
	metadata?: Record<string, unknown>;
}
