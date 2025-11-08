import { InstructorSignupDto } from '@modules/auth/dtos/instructor-signup.dto';
import { UserEntity } from '@entities/user.entity';
import { InstructorEntity } from '@entities/instructor.entity';

export type SanitizedUser = Omit<UserEntity, 'password'>;
export type SanitizedInstructor = Omit<InstructorEntity, 'password' | 'user'> & {
	user?: SanitizedUser;
};

export interface InstructorSignupResult {
	user: SanitizedUser;
	instructor: SanitizedInstructor;
}

export class InstructorSignupCommand {
	constructor(
		public readonly payload: InstructorSignupDto,
		public readonly lang?: string,
	) {}
}
