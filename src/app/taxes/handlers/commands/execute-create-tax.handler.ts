import { CreateTaxCommand } from '@app/taxes/commands';
import { TaxeEntity } from '@entities/taxe.entity';
import { Logger, NotFoundException } from '@nestjs/common';
import { CommandHandler } from '@nestjs/cqrs';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(CreateTaxCommand)
export class CreateTaxHandler extends ApplicationCommandHandler<CreateTaxCommand, TaxeEntity> {
	private readonly logger = new Logger(CreateTaxHandler.name);

	constructor(unitOfWork: UnitOfWork) {
		super(unitOfWork);
	}

	async action(command: CreateTaxCommand): Promise<TaxeEntity> {
		const { queryRunnerId, countryId, rate, validFrom, validTo } = command;

		const countriesRepo = this.unitOfWork.getCountriesRepository(queryRunnerId);
		const taxesRepo = this.unitOfWork.getTaxesRepository(queryRunnerId);

		const countryExists = await countriesRepo.exists({ id: countryId });

		if (!countryExists) {
			this.logger.warn(`Country with ID ${countryId} not found`);
			throw new NotFoundException(`Country with ID ${countryId} not found`);
		}

		return taxesRepo.createTaxForCountry(countryId, rate, validFrom, validTo);
	}
}
