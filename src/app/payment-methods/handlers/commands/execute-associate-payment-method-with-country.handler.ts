import { AssociatePaymentMethodWithCountryCommand } from '@app/payment-methods/commands';
import { CountryPaymentMethodEntity } from '@entities/country-payment-method.entity';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { Logger, Inject } from '@nestjs/common';
import { CommandHandler } from '@nestjs/cqrs';
import { AppProvidersTokens } from '@utils/app-constants';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(AssociatePaymentMethodWithCountryCommand)
export class AssociatePaymentMethodWithCountryHandler extends ApplicationCommandHandler<
	AssociatePaymentMethodWithCountryCommand,
	CountryPaymentMethodEntity
> {
	private readonly logger = new Logger(AssociatePaymentMethodWithCountryHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {
		super(unitOfWork);
	}

	async action(
		command: AssociatePaymentMethodWithCountryCommand,
	): Promise<CountryPaymentMethodEntity> {
		const { queryRunnerId, paymentMethodId, countryId, lang } = command;

		const paymentMethodsRepo = this.unitOfWork.getPaymentMethodsRepository(queryRunnerId);
		const manager = this.unitOfWork.getQueryRunner(queryRunnerId).manager;

		this.logger.log(`Checking if payment method with ID ${paymentMethodId} exists`);
		const paymentMethodExists = await paymentMethodsRepo.exists({ id: paymentMethodId });
		if (!paymentMethodExists) {
			this.logger.warn(`Payment method with ID ${paymentMethodId} not found`);
			this.exceptionService.NotFoundException('common.paymentMethods.notFound', null, lang);
		}

		const existingAssociation = await manager
			.getRepository(CountryPaymentMethodEntity)
			.findOne({
				where: { paymentMethodId, countryId },
			});

		if (existingAssociation) {
			this.exceptionService.BadRequestException(
				'common.paymentMethods.alreadyAssociated',
				null,
				lang,
			);
		}

		this.logger.log(`Associating payment method ${paymentMethodId} with country ${countryId}`);
		const association = await paymentMethodsRepo.associatePaymentMethodWithCountry(
			paymentMethodId,
			countryId,
		);
		this.logger.log(
			`Successfully associated payment method ${paymentMethodId} with country ${countryId}`,
		);
		return association;
	}
}
