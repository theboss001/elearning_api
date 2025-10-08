import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { CommandBus, QueryBus, EventBus } from '@nestjs/cqrs';
import { FeaturesToggleConfigService } from './features-toggle.service';
import { IFeatureToggleConfig } from '@interfaces/features-toggle';
import { FeaturesRepository } from '@repositories/features-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { FeatureEntity } from '@entities/feature.entity';
import { ScopeEnum, StateEnum, FeatureTypeEnum } from '@enums/entites-enums';

describe('FeaturesToggleConfigService', () => {
	let service: FeaturesToggleConfigService;
	let featuresRepository: jest.Mocked<FeaturesRepository>;

	const mockFeatureEntity: FeatureEntity = {
		id: '1',
		key: 'feature1',
		scope: ScopeEnum.GLOBAL,
		state: StateEnum.STABLE,
		type: FeatureTypeEnum.RELEASE,
		enabled: true,
		description: 'Test feature',
		createAt: new Date(),
		updatedAt: new Date(),
	};

	const mockFeatureConfig: IFeatureToggleConfig = {
		feature: 'feature1',
		enabled: true,
		scope: 'global',
		state: 'stable',
		type: 'release',
		description: 'Test feature',
	};

	beforeEach(async () => {
		const mockFeaturesRepository = {
			getFeatureByKey: jest.fn(),
			getAllFeatures: jest.fn(),
			getFeaturesByScope: jest.fn(),
			getFeaturesByState: jest.fn(),
			getFeaturesByType: jest.fn(),
			getFeaturesByScopeAndEnabled: jest.fn(),
			getFeaturesByScopeAndState: jest.fn(),
			getFeaturesByScopeAndType: jest.fn(),
			upsertFeature: jest.fn(),
			updateById: jest.fn(),
			deleteById: jest.fn(),
		};

		const module: TestingModule = await Test.createTestingModule({
			providers: [
				FeaturesToggleConfigService,
				{
					provide: ConfigService,
					useValue: {
						get: jest.fn(),
					},
				},
				{
					provide: FeaturesRepository,
					useValue: mockFeaturesRepository,
				},
				{
					provide: UnitOfWorkService,
					useValue: {},
				},
				{
					provide: CommandBus,
					useValue: {},
				},
				{
					provide: QueryBus,
					useValue: {},
				},
				{
					provide: EventBus,
					useValue: {},
				},
			],
		}).compile();

		service = module.get<FeaturesToggleConfigService>(FeaturesToggleConfigService);
		featuresRepository = module.get(FeaturesRepository);
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	it('should return the feature when it exists in repository', async () => {
		// Mock the repository to return a feature entity
		featuresRepository.getFeatureByKey.mockResolvedValue(mockFeatureEntity);

		const feature = await service.getFeature('feature1');

		expect(feature).toBeDefined();
		expect(feature).toEqual(mockFeatureConfig);
		expect(featuresRepository.getFeatureByKey).toHaveBeenCalledWith('feature1');
	});

	it('should return undefined when feature does not exist in repository', async () => {
		// Mock the repository to return null
		featuresRepository.getFeatureByKey.mockResolvedValue(null);

		const feature = await service.getFeature('nonexistent');

		expect(feature).toBeUndefined();
		expect(featuresRepository.getFeatureByKey).toHaveBeenCalledWith('nonexistent');
	});

	it('should return same feature when called multiple times', async () => {
		featuresRepository.getFeatureByKey.mockResolvedValue(mockFeatureEntity);

		// First call
		const feature1 = await service.getFeature('feature1');
		// Second call
		const feature2 = await service.getFeature('feature1');

		expect(feature1).toEqual(feature2);
		expect(featuresRepository.getFeatureByKey).toHaveBeenCalledTimes(2);
	});

	it('should return all features', async () => {
		featuresRepository.getAllFeatures.mockResolvedValue([mockFeatureEntity]);

		const features = await service.getFeatures();

		expect(features).toHaveProperty('feature1');
		expect(features.feature1).toEqual(mockFeatureConfig);
		expect(featuresRepository.getAllFeatures).toHaveBeenCalled();
	});

	it('should filter features by scope', async () => {
		const globalFeatureEntity = {
			...mockFeatureEntity,
			key: 'globalFeature',
			scope: ScopeEnum.GLOBAL,
			description: 'Global feature',
		};

		const localFeatureEntity = {
			...mockFeatureEntity,
			key: 'localFeature',
			scope: ScopeEnum.USER_LEVEL,
			description: 'Local feature',
		};

		featuresRepository.getFeaturesByScope.mockImplementation(async scope => {
			if (scope === ScopeEnum.GLOBAL) return [globalFeatureEntity];
			if (scope === ScopeEnum.USER_LEVEL) return [localFeatureEntity];
			return [];
		});

		const globalFeatures = await service.getFeatures('global');
		const localFeatures = await service.getFeatures('user_level');

		expect(globalFeatures).toHaveLength(1);
		expect(globalFeatures[0]).toEqual(
			expect.objectContaining({
				feature: 'globalFeature',
				scope: 'global',
				description: 'Global feature',
			}),
		);
		expect(localFeatures).toHaveLength(1);
		expect(localFeatures[0]).toEqual(
			expect.objectContaining({
				feature: 'localFeature',
				scope: 'user_level',
				description: 'Local feature',
			}),
		);
	});

	it('should filter features by enabled state', async () => {
		const enabledFeatureEntity = {
			...mockFeatureEntity,
			key: 'enabledFeature',
			enabled: true,
			scope: ScopeEnum.GLOBAL,
			state: StateEnum.STABLE,
			type: FeatureTypeEnum.OPERATIONAL,
			description: 'Enabled feature',
		};

		const disabledFeatureEntity = {
			...mockFeatureEntity,
			key: 'disabledFeature',
			enabled: false,
			scope: ScopeEnum.GLOBAL,
			state: StateEnum.STABLE,
			type: FeatureTypeEnum.INFRASTRUCTURE,
			description: 'Disabled feature',
		};

		featuresRepository.getAllFeatures.mockResolvedValue([enabledFeatureEntity, disabledFeatureEntity]);

		const allFeaturesMap = await service.getFeatures();
		const allFeaturesArray = Object.values(allFeaturesMap);
		const enabledFeatures = allFeaturesArray.filter(f => f.enabled);
		const disabledFeatures = allFeaturesArray.filter(f => !f.enabled);

		expect(enabledFeatures).toHaveLength(1);
		expect(enabledFeatures[0]).toEqual(
			expect.objectContaining({
				feature: 'enabledFeature',
				enabled: true,
			}),
		);
		expect(disabledFeatures).toHaveLength(1);
		expect(disabledFeatures[0]).toEqual(
			expect.objectContaining({
				feature: 'disabledFeature',
				enabled: false,
			}),
		);
	});

	it('should set feature enabled state', async () => {
		const existingFeature = { ...mockFeatureEntity, key: 'feature1', enabled: true };
		let latestEnabledValue = existingFeature.enabled;

		// Mock getFeatureByKey so it returns an object reflecting the latest enabled value
		featuresRepository.getFeatureByKey.mockImplementation(async (key: string) => {
			if (key !== 'feature1') return null as any;
			return { ...mockFeatureEntity, key: 'feature1', enabled: latestEnabledValue } as any;
		});

		// Capture what upsertFeature was called with and mutate latestEnabledValue
		featuresRepository.upsertFeature.mockImplementation(async (_key: string, payload: any) => {
			latestEnabledValue = payload.enabled;
			return { ...mockFeatureEntity, key: 'feature1', enabled: latestEnabledValue } as any;
		});

		// Pre-condition: feature enabled = true
		const before = await service.getFeature('feature1');
		expect(before?.enabled).toBe(true);

		await service.setFeature('feature1', 'global', 'stable', false);

		const after = await service.getFeature('feature1');
		expect(after?.enabled).toBe(false);
		expect(featuresRepository.upsertFeature).toHaveBeenCalledWith('feature1', expect.objectContaining({ enabled: false }));
	});

	it('should not throw error when setting feature that does not exist', async () => {
		featuresRepository.getFeatureByKey.mockResolvedValue(null);
		featuresRepository.upsertFeature.mockResolvedValue(mockFeatureEntity);

		await expect(service.setFeature('nonexistent', 'global', 'stable', true)).resolves.not.toThrow();
		expect(featuresRepository.upsertFeature).toHaveBeenCalled();
	});

	it('should delete feature', async () => {
		const existingFeature = { ...mockFeatureEntity, key: 'feature1' };

		featuresRepository.getFeatureByKey.mockResolvedValue(existingFeature);
		featuresRepository.deleteById.mockResolvedValue(undefined);
		featuresRepository.getAllFeatures.mockResolvedValue([]);

		await service.delete('feature1');
		const features = await service.getFeatures();

		expect(featuresRepository.deleteById).toHaveBeenCalledWith(existingFeature.id);
		expect(Object.keys(features)).not.toContain('feature1');
	});
});
