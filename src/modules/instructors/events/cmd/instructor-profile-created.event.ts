import { InstructorProfileEntity } from '@entities/instructor-profile.entity';

export class InstructorProfileCreatedEvent {
	constructor(
		public readonly instructor: InstructorProfileEntity,
		public readonly userId: string,
		public readonly lang?: string,
	) {}
}
