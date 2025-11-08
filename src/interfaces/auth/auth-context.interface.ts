import { AppRole } from '@guards/roles.guard';

export interface AuthContext {
	actorId: string;
	actorRole: AppRole;
	entityType?: 'User' | 'Instructor' | 'Administrator';
	instructorProfileId?: string;
	adminProfileId?: string;
}
