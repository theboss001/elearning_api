import { AppRole } from '@common/guards/roles.guard';

export interface AuthContext {
	actorId: string;
	actorRole: AppRole;
	entityType?: 'User' | 'Instructor' | 'Administrator';
	instructorProfileId?: string;
	adminProfileId?: string;
}
