import { Injectable, Logger } from '@nestjs/common';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';

interface PendingOnboarding {
	resolve: (value: InstructorProfileEntity) => void;
	reject: (reason?: unknown) => void;
	promise: Promise<InstructorProfileEntity>;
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
			if (metadata !== undefined) {
				existing.metadata = metadata;
			}
			return existing.promise;
		}

		let resolveFn!: (value: InstructorProfileEntity) => void;
		let rejectFn!: (reason?: unknown) => void;

		const promise = new Promise<InstructorProfileEntity>((resolve, reject) => {
			resolveFn = resolve;
			rejectFn = reject;
		});

		const timeout = setTimeout(() => {
			this.logger.error(
				`Instructor onboarding timed out for user ${userId} after ${this.defaultTimeoutMs}ms`,
			);
			this.pending.delete(userId);
			rejectFn(new Error('common.instructors.onboardingTimeout'));
		}, this.defaultTimeoutMs);

		this.pending.set(userId, {
			resolve: instructor => {
				clearTimeout(timeout);
				this.pending.delete(userId);
				resolveFn(instructor);
			},
			reject: error => {
				clearTimeout(timeout);
				this.pending.delete(userId);
				rejectFn(error);
			},
			promise,
			timeout,
			metadata,
		});

		return promise;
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
