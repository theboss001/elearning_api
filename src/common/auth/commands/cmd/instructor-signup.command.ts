import { InstructorSignupDto } from '@common/auth/dtos/instructor-signup.dto';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { UserEntity } from '@entities/user.entity';

export type UserWithoutPassword = Omit<UserEntity, 'password'>;
export type InstructorWithoutUser = Omit<InstructorProfileEntity, 'user'> & {
	user?: UserWithoutPassword;
};

export interface InstructorSignupResult {
	user: UserWithoutPassword;
	instructor: InstructorWithoutUser;
}

export class InstructorSignupCommand {
	constructor(
		public readonly payload: InstructorSignupDto,
		public readonly lang?: string,
	) {}
}
