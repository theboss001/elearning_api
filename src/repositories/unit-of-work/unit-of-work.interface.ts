import { EntityManager } from 'typeorm';

export interface IUnitOfWork {
  /**
   * Start a new transaction
   */
  startTransaction(): Promise<void>;

  /**
   * Commit the current transaction
   */
  commit(): Promise<void>;

  /**
   * Rollback the current transaction
   */
  rollback(): Promise<void>;

  /**
   * Execute a function within a transaction
   */
  executeInTransaction<T>(
    fn: (manager: EntityManager) => Promise<T>,
  ): Promise<T>;

  /**
   * Get the current entity manager
   */
  getManager(): EntityManager;

  /**
   * Check if currently in a transaction
   */
  isInTransaction(): boolean;
}
