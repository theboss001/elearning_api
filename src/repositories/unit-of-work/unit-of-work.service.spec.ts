import { Test, TestingModule } from '@nestjs/testing';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { UnitOfWorkService } from './unit-of-work.service';

describe('UnitOfWorkService', () => {
	let service: UnitOfWorkService;
	let mockDataSource: jest.Mocked<DataSource>;

	beforeEach(async () => {
		const mockQueryRunner = {
			connect: jest.fn(),
			startTransaction: jest.fn(),
			commitTransaction: jest.fn(),
			rollbackTransaction: jest.fn(),
			release: jest.fn(),
			manager: {},
			isTransactionActive: false,
		};

		const mockDataSourceValue = {
			createQueryRunner: jest.fn().mockReturnValue(mockQueryRunner),
			manager: {},
		};

		const module: TestingModule = await Test.createTestingModule({
			providers: [
				UnitOfWorkService,
				{
					provide: DataSource,
					useValue: mockDataSourceValue,
				},
			],
		}).compile();

		service = module.get<UnitOfWorkService>(UnitOfWorkService);
		mockDataSource = module.get(DataSource);

		// Suppress logger output during tests
		jest.spyOn(Logger.prototype, 'log').mockImplementation();
		jest.spyOn(Logger.prototype, 'error').mockImplementation();
		jest.spyOn(Logger.prototype, 'warn').mockImplementation();
		jest.spyOn(Logger.prototype, 'debug').mockImplementation();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	describe('transaction management', () => {
		it('should start a transaction', async () => {
			await service.startTransaction();
			expect(mockDataSource.createQueryRunner).toHaveBeenCalled();
		});

		it('should commit a transaction', async () => {
			await service.startTransaction();
			await service.commit();
			expect(service.isInTransaction()).toBe(false);
		});

		it('should rollback a transaction', async () => {
			await service.startTransaction();
			await service.rollback();
			expect(service.isInTransaction()).toBe(false);
		});

		it('should execute function in transaction', async () => {
			const mockFunction = jest.fn().mockResolvedValue('result');

			const result = await service.executeInTransaction(mockFunction);

			expect(result).toBe('result');
			expect(mockFunction).toHaveBeenCalled();
			expect(service.isInTransaction()).toBe(false);
		});

		it('should rollback on error in transaction', async () => {
			const mockFunction = jest.fn().mockRejectedValue(new Error('Test error'));

			await expect(service.executeInTransaction(mockFunction)).rejects.toThrow(
				'Test error',
			);
			expect(service.isInTransaction()).toBe(false);
		});
	});
});
