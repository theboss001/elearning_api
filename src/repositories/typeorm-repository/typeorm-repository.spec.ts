import { TypeormRepository } from './typeorm-repository';
import { ApplicationEntity } from '../../entities/application.entity';
import { Repository } from 'typeorm';

class TestEntity extends ApplicationEntity {
  name: string;
}

class TestRepository extends TypeormRepository<TestEntity> {
  constructor() {
    super({} as any);
  }
}

describe('TypeormRepository', () => {
  let repository: TestRepository;
  let mockRepository: jest.Mocked<Repository<TestEntity>>;

  beforeEach(() => {
    mockRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      softDelete: jest.fn(),
      count: jest.fn(),
    } as any;

    repository = new TestRepository();
    // Inject the mock repository
    (repository as any).repository = mockRepository;
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all entities', async () => {
      const mockEntities = [
        { id: '1', name: 'Test 1' },
        { id: '2', name: 'Test 2' },
      ];
      mockRepository.find.mockResolvedValue(mockEntities as any);

      const result = await repository.findAll();

      expect(result).toEqual(mockEntities);
      expect(mockRepository.find).toHaveBeenCalledWith({});
    });

    it('should return paginated results', async () => {
      const mockEntities = [{ id: '1', name: 'Test 1' }];
      mockRepository.findAndCount.mockResolvedValue([mockEntities as any, 1]);

      const result = await repository.findAll({ page: 1, limit: 10 });

      expect(result).toEqual({
        data: mockEntities,
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });
  });

  describe('findById', () => {
    it('should return entity by id', async () => {
      const mockEntity = { id: '1', name: 'Test' };
      mockRepository.findOne.mockResolvedValue(mockEntity as any);

      const result = await repository.findById('1');

      expect(result).toEqual(mockEntity);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
      });
    });

    it('should return null if entity not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      const result = await repository.findById('999');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create new entity', async () => {
      const entityData = { name: 'New Entity' };
      const createdEntity = { id: '1', ...entityData };

      mockRepository.create.mockReturnValue(entityData as any);
      mockRepository.save.mockResolvedValue(createdEntity as any);

      const result = await repository.create(entityData);

      expect(result).toEqual(createdEntity);
      expect(mockRepository.create).toHaveBeenCalledWith(entityData);
      expect(mockRepository.save).toHaveBeenCalledWith(entityData);
    });
  });

  describe('updateById', () => {
    it('should update entity by id', async () => {
      const updateData = { name: 'Updated Name' };
      const updatedEntity = { id: '1', name: 'Updated Name' };

      mockRepository.update.mockResolvedValue({ affected: 1 } as any);
      mockRepository.findOne.mockResolvedValue(updatedEntity as any);

      const result = await repository.updateById('1', updateData);

      expect(result).toEqual(updatedEntity);
      expect(mockRepository.update).toHaveBeenCalledWith('1', updateData);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
      });
    });
  });

  describe('deleteById', () => {
    it('should delete entity by id', async () => {
      const deleteResult = { affected: 1 } as any;
      mockRepository.delete.mockResolvedValue(deleteResult);

      const result = await repository.deleteById('1');

      expect(result).toEqual(deleteResult);
      expect(mockRepository.delete).toHaveBeenCalledWith('1');
    });
  });

  describe('count', () => {
    it('should return count of entities', async () => {
      mockRepository.count.mockResolvedValue(5);

      const result = await repository.count();

      expect(result).toBe(5);
      expect(mockRepository.count).toHaveBeenCalledWith({});
    });
  });
});
