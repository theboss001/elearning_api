import { Injectable } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import { DataSource, EntityManager } from 'typeorm';
import { TypeOrmUnitOfWork } from './typeorm-unit-of-work';

import { UserEntity } from '@entities/user.entity';
import { CountryEntity } from '@entities/country.entity';
import { FeatureEntity } from '@entities/feature.entity';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { ActivityLogEntity } from '@entities/activity-log.entity';
import { ApiKeyEntity } from '@entities/api-key.entity';
import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { CountryPaymentMethodEntity } from '@entities/country-payment-method.entity';
import { TaxeEntity } from '@entities/taxe.entity';
import { UserRepository } from '../user-repository/user-repository';
import { CountriesRepository } from '../countries-repository/countries-repository';
import { FeaturesRepository } from '../features-repository/features-repository';
import { InstructorsRepository } from '../instructors-repository/instructors-repository';
import { ActivityLogRepository } from '../activity-log-repository/activity-log.repository';
import { ApiKeyRepository } from '../api-key-repository/api-key-repository';
import { PaymentMethodsRepository } from '../payment-methods-repository/payment-methods-repository';
import { TaxesRepository } from '../taxes-repository/taxes-repository';

@Injectable()
export class UnitOfWork extends TypeOrmUnitOfWork {
	constructor(dataSource: DataSource, eventBus: EventBus) {
		super(dataSource, eventBus);
	}

	private getManager(queryRunnerId: string): EntityManager {
		return this.getQueryRunner(queryRunnerId).manager;
	}

	getUsersRepository(queryRunnerId: string): UserRepository {
		const manager = this.getManager(queryRunnerId);
		return new UserRepository(manager.getRepository(UserEntity));
	}

	getCountriesRepository(queryRunnerId: string): CountriesRepository {
		const manager = this.getManager(queryRunnerId);
		return new CountriesRepository(manager.getRepository(CountryEntity));
	}

	getFeaturesRepository(queryRunnerId: string): FeaturesRepository {
		const manager = this.getManager(queryRunnerId);
		return new FeaturesRepository(manager.getRepository(FeatureEntity));
	}

	getInstructorsRepository(queryRunnerId: string): InstructorsRepository {
		const manager = this.getManager(queryRunnerId);
		return new InstructorsRepository(manager.getRepository(InstructorProfileEntity));
	}

	getActivityLogRepository(queryRunnerId: string): ActivityLogRepository {
		const manager = this.getManager(queryRunnerId);
		return new ActivityLogRepository(manager.getRepository(ActivityLogEntity));
	}

	getApiKeyRepository(queryRunnerId: string): ApiKeyRepository {
		const manager = this.getManager(queryRunnerId);
		return new ApiKeyRepository(manager.getRepository(ApiKeyEntity));
	}

	getPaymentMethodsRepository(queryRunnerId: string): PaymentMethodsRepository {
		const manager = this.getManager(queryRunnerId);
		return new PaymentMethodsRepository(
			manager.getRepository(PaymentMethodEntity),
			manager.getRepository(CountryPaymentMethodEntity),
		);
	}

	getTaxesRepository(queryRunnerId: string): TaxesRepository {
		const manager = this.getManager(queryRunnerId);
		return new TaxesRepository(manager.getRepository(TaxeEntity));
	}
}
