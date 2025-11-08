import { UserRole } from '@guards/roles.guard';

export interface AuthContext {
	actorId: string;
	actorRole: UserRole;
	entityType?: 'User' | 'Instructor' | 'Administrator';
}
