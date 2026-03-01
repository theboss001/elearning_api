import { CreateTaxCommand } from '@app/taxes/commands';
import { TaxeEntity } from '@entities/taxe.entity';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { Logger, BadRequestException, Inject } from '@nestjs/common';
import { CommandHandler } from '@nestjs/cqrs';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { AppProvidersTokens } from '@utils/app-constants';
import { isUUID } from 'validator';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(CreateTaxCommand)
export class CreateTaxHandler extends ApplicationCommandHandler<CreateTaxCommand, TaxeEntity> {
	private readonly logger = new Logger(CreateTaxHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionsService: ExceptionsService,
	) {
		super(unitOfWork);
	}

	async action(command: CreateTaxCommand): Promise<TaxeEntity> {
		const { queryRunnerId, countryId, rate, validFrom, validTo } = command;

		const countriesRepo = this.unitOfWork.getCountriesRepository(queryRunnerId);
		const taxesRepo = this.unitOfWork.getTaxesRepository(queryRunnerId);

		const countryExists = await countriesRepo.exists({ id: countryId });
		
		if (!countryExists) {
			this.logger.warn(`Country with ID ${countryId} not found`);
			this.exceptionsService.NotFoundException('common.countries.notFound', undefined, 'en');
		}

		return taxesRepo.createTaxForCountry(countryId, rate, validFrom, validTo);
	}
}
