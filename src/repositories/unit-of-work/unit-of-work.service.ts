import { Injectable, Logger } from '@nestjs/common';
import { DataSource, EntityManager, QueryRunner } from 'typeorm';
import { IUnitOfWork } from './unit-of-work.interface';

@Injectable()
export class UnitOfWorkService implements IUnitOfWork {
	private readonly logger = new Logger(UnitOfWorkService.name);
	private queryRunner: QueryRunner | null = null;

	constructor(private readonly dataSource: DataSource) {}

	/**
	 * Start a new transaction
	 */
	async startTransaction(): Promise<void> {
		try {
			if (this.isInTransaction()) {
				this.logger.warn(
					'Transaction already started, ignoring startTransaction call',
				);
				return;
			}

			this.queryRunner = this.dataSource.createQueryRunner();
			await this.queryRunner.connect();
			await this.queryRunner.startTransaction();

			this.logger.debug('Transaction started');
		} catch (error) {
			this.logger.error(
				`Error starting transaction: ${error.message}`,
				error.stack,
			);
			throw error;
		}
	}

	/**
	 * Commit the current transaction
	 */
	async commit(): Promise<void> {
		try {
			if (!this.isInTransaction()) {
				this.logger.warn('No active transaction to commit');
				return;
			}

			await this.queryRunner!.commitTransaction();
			await this.queryRunner!.release();
			this.queryRunner = null;

			this.logger.debug('Transaction committed');
		} catch (error) {
			this.logger.error(
				`Error committing transaction: ${error.message}`,
				error.stack,
			);
			throw error;
		}
	}

	/**
	 * Rollback the current transaction
	 */
	async rollback(): Promise<void> {
		try {
			if (!this.isInTransaction()) {
				this.logger.warn('No active transaction to rollback');
				return;
			}

			await this.queryRunner!.rollbackTransaction();
			await this.queryRunner!.release();
			this.queryRunner = null;

			this.logger.debug('Transaction rolled back');
		} catch (error) {
			this.logger.error(
				`Error rolling back transaction: ${error.message}`,
				error.stack,
			);
			throw error;
		}
	}

	/**
	 * Execute a function within a transaction, ensuring commit/rollback and logging time
	 */
	async executeInTransaction<T>(fn: (manager: EntityManager) => Promise<T>): Promise<T> {
		const wasInTransaction = this.isInTransaction();
		const start = Date.now();

		try {
			if (!wasInTransaction) {
				await this.startTransaction();
			}

			const result = await fn(this.getManager());

			if (!wasInTransaction) {
				await this.commit();
			}

			const end = Date.now();
			this.logger.debug(`Transaction executed successfully in ${end - start}ms`);

			return result;
		} catch (error) {
			if (!wasInTransaction) {
				await this.rollback();
			}

			const end = Date.now();
			this.logger.error(
				`Transaction failed after ${end - start}ms: ${error.message}`,
				error.stack,
			);
			throw error;
		}
	}

	/**
	 * Get the current entity manager
	 */
	getManager(): EntityManager {
		if (this.isInTransaction()) {
			return this.queryRunner!.manager;
		}
		return this.dataSource.manager;
	}

	/**
	 * Check if currently in a transaction
	 */
	isInTransaction(): boolean {
		return this.queryRunner !== null && this.queryRunner.isTransactionActive;
	}

	/**
	 * Cleanup resources safely
	 */
	async cleanup(): Promise<void> {
		if (this.isInTransaction()) {
			this.logger.warn('Cleaning up with active transaction, rolling back');
			await this.rollback();
		}
	}
}
