import { InstructorSignupDto } from "@common/auth/dtos/instructor-signup.dto";
import { InstructorProfileEntity } from "@entities/instructor-profile.entity";
import { UserEntity } from "@entities/user.entity";


export type SanitizedUser = Omit<UserEntity, 'password'>;
export type SanitizedInstructor = Omit<InstructorProfileEntity, 'user'> & {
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
