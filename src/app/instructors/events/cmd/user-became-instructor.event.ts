import { InstructorSignupProfileDto } from '@common/auth/dtos/instructor-signup.dto';
import { UserEntity } from '@entities/user.entity';


export class UserBecameInstructorEvent {
	constructor(
		public readonly user: UserEntity,
		public readonly profile: InstructorSignupProfileDto,
		public readonly lang?: string,
	) {}
}
