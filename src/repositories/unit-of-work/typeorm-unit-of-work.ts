import { Result } from '@badrap/result';
import { Injectable, Logger } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import { QueryRunner, DataSource, EntityTarget, Repository } from 'typeorm';

export type ReplicationMode = 'master' | 'slave';
export type IsolationLevel =
	| 'READ UNCOMMITTED'
	| 'READ COMMITTED'
	| 'REPEATABLE READ'
	| 'SERIALIZABLE';

export interface IUnitOfWork {
	execute<T>(
		queryRunnerId: string,
		callback: () => Promise<T>,
		options: {
			replicationMode: ReplicationMode;
			isolationLevel: IsolationLevel;
		},
		afterRollback?: () => Promise<void>,
	): Promise<T>;
}

@Injectable()
export class TypeOrmUnitOfWork implements IUnitOfWork {
	protected readonly loggerService = new Logger(TypeOrmUnitOfWork.name);

	protected queryRunners: Map<string, QueryRunner> = new Map();

	constructor(
		protected readonly dataSource: DataSource,
		private readonly eventBus: EventBus,
	) {}

	async execute<T>(
		queryRunnerId: string,
		callback: () => Promise<T>,
		options?: { replicationMode: ReplicationMode; isolationLevel: IsolationLevel },
		afterRollback?: () => Promise<void>,
	): Promise<T> {
		let queryRunner: QueryRunner;

		if (!queryRunnerId) {
			this.loggerService.warn(
				`Can not proceed transaction with such queryRunnerId: ${queryRunnerId}`,
			);

			throw new Error('Can not proceed with provided queryRunnerId');
		}

		queryRunner = this.dataSource.createQueryRunner(options?.replicationMode);

		this.queryRunners.set(queryRunnerId, queryRunner);

		await queryRunner.connect();

		this.loggerService.debug(`Starting transaction for queryRunnerId: ${queryRunnerId}.`);

		await queryRunner.startTransaction(options?.isolationLevel);

		let result: T | Result<T>;
		try {
			result = await callback();

			if ((result as unknown as Result<T>)?.isErr) {
				this.loggerService.fatal(`
                    Failed to perform tansaction for queryRunnerId: ${queryRunnerId}. Rolling back transaction due to error: ${(result as unknown as Result.Err<T, Error>).error.stack.toString()}
                    `);

				this.rollback(queryRunnerId, (result as unknown as Result.Err<T, Error>).error);
			}
			this.loggerService.debug(`Committing transaction for queryRunnerId: ${queryRunnerId}.`);
			await queryRunner.commitTransaction();
			return result;
		} catch (error) {
			this.loggerService.fatal(`
                Failed to perform transaction for queryRunnerId: ${queryRunnerId}. Rolling back transaction due to error: ${error.toString()}
                `);

			await this.rollback(queryRunnerId, error as Error);

			if (afterRollback) {
				await afterRollback();
			}
		} finally {
			if (!queryRunner.isReleased) {
				this.loggerService.debug(
					`Releasing connection for queryRunnerId ${queryRunnerId} in finally block.`,
				);

				await this.finish(queryRunnerId);
			}
		}
	}

	private async rollback(queryRunnerId: string, error?: Error): Promise<void> {
		const queryRunner = this.getQueryRunner(queryRunnerId);
		try {
			if (queryRunner.isTransactionActive) {
				await queryRunner.rollbackTransaction();
			}
		} finally {
			if (!queryRunner.isReleased) {
				await this.finish(queryRunnerId);
			}
		}
	}

	getQueryRunner(queryRunnerId: string): QueryRunner {
		const queryRunner = this.queryRunners.get(queryRunnerId);

		if (!queryRunner)
			throw new Error(
				`Unable to find stored queryRunner with queryRunnerId: ${queryRunnerId}`,
			);

		return queryRunner;
	}

	private async finish(queryRunnerId: string): Promise<void> {
		const queryRunner = this.getQueryRunner(queryRunnerId);

		try {
			this.loggerService.debug(`Releasing connection for queryRunnerId ${queryRunnerId}`);

			await queryRunner.release();
		} finally {
			this.loggerService.debug(`Deleting queryRunnerId: ${queryRunnerId}`);

			this.queryRunners.delete(queryRunnerId);
		}
	}

	getOrmRepository<Entity>(
		queryRunnerId: string,
		entity: EntityTarget<Entity>,
	): Repository<Entity> {
		const queryRunner = this.getQueryRunner(queryRunnerId);

		return queryRunner.manager.getRepository(entity);
	}
}
