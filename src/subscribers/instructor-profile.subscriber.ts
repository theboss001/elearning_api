import { EntitySubscriberInterface, EventSubscriber, InsertEvent } from 'typeorm';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { generateInstructorCode, INSTRUCTOR_CODE_LENGTH_MAX } from '@utils/codeGenerator';

const MAX_CODE_GENERATION_RETRIES = 15;

@EventSubscriber()
export class InstructorProfileSubscriber implements EntitySubscriberInterface<InstructorProfileEntity> {
	listenTo(): typeof InstructorProfileEntity {
		return InstructorProfileEntity;
	}

	async beforeInsert(event: InsertEvent<InstructorProfileEntity>): Promise<void> {
		const entity = event.entity as InstructorProfileEntity;
		if (entity.instructorCode) return;

		const repo = event.manager.getRepository(InstructorProfileEntity);
		for (let attempt = 1; attempt <= MAX_CODE_GENERATION_RETRIES; attempt++) {
			const candidate = generateInstructorCode();
			const existing = await repo.findOne({ where: { instructorCode: candidate } });
			if (!existing) {
				entity.instructorCode = candidate;
				return;
			}
			if (attempt < MAX_CODE_GENERATION_RETRIES) {
				await new Promise(resolve => setTimeout(resolve, 5 * attempt));
			}
		}
		// Fallback: retry with maximum allowed length while still enforcing uniqueness.
		for (let attempt = 1; attempt <= MAX_CODE_GENERATION_RETRIES; attempt++) {
			const candidate = generateInstructorCode(INSTRUCTOR_CODE_LENGTH_MAX);
			const existing = await repo.findOne({ where: { instructorCode: candidate } });
			if (!existing) {
				entity.instructorCode = candidate;
				return;
			}
			if (attempt < MAX_CODE_GENERATION_RETRIES) {
				await new Promise(resolve => setTimeout(resolve, 5 * attempt));
			}
		}
		throw new Error('Failed to generate a unique instructor code after multiple attempts.');
	}
}
