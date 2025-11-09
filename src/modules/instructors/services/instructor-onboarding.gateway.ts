import { Injectable, Logger } from '@nestjs/common';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';

interface PendingOnboarding {
	resolve: (value: InstructorProfileEntity) => void;
	reject: (reason?: unknown) => void;
	timeout?: NodeJS.Timeout;
	metadata?: Record<string, unknown>;
}

@Injectable()
export class InstructorOnboardingGateway {
	private readonly logger = new Logger(InstructorOnboardingGateway.name);
	private readonly pending = new Map<string, PendingOnboarding>();
	private readonly defaultTimeoutMs = 30_000;

	createPending(
		userId: string,
		metadata?: Record<string, unknown>,
	): Promise<InstructorProfileEntity> {
		const existing = this.pending.get(userId);
		if (existing) {
			this.logger.warn(`Pending instructor onboarding already exists for user ${userId}`);
			return new Promise((resolve, reject) => {
				existing.resolve = resolve;
				existing.reject = reject;
				existing.metadata = metadata ?? existing.metadata;
			});
		}

		return new Promise<InstructorProfileEntity>((resolve, reject) => {
			const timeout = setTimeout(() => {
				this.logger.error(
					`Instructor onboarding timed out for user ${userId} after ${this.defaultTimeoutMs}ms`,
				);
				this.pending.delete(userId);
				reject(new Error('common.instructors.onboardingTimeout'));
			}, this.defaultTimeoutMs);

			this.pending.set(userId, {
				resolve: instructor => {
					clearTimeout(timeout);
					this.pending.delete(userId);
					resolve(instructor);
				},
				reject: error => {
					clearTimeout(timeout);
					this.pending.delete(userId);
					reject(error);
				},
				timeout,
				metadata,
			});
		});
	}

	resolve(userId: string, instructor: InstructorProfileEntity): void {
		const pending = this.pending.get(userId);
		if (!pending) {
			this.logger.warn(
				`No pending instructor onboarding promise to resolve for user ${userId}`,
			);
			return;
		}

		pending.resolve(instructor);
	}

	reject(userId: string, error: Error): void {
		const pending = this.pending.get(userId);
		if (!pending) {
			this.logger.warn(
				`No pending instructor onboarding promise to reject for user ${userId}`,
			);
			return;
		}

		pending.reject(error);
	}

	getMetadata(userId: string): Record<string, unknown> | undefined {
		return this.pending.get(userId)?.metadata;
	}
}
