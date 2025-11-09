import { UserEntity } from '@entities/user.entity';
import { InstructorSignupProfileDto } from '@modules/auth/dtos/instructor-signup.dto';

export class UserBecameInstructorEvent {
	constructor(
		public readonly user: UserEntity,
		public readonly profile: InstructorSignupProfileDto,
		public readonly lang?: string,
	) {}
}
