import { AssociatePaymentMethodWithCountryCommand } from '@app/payment-methods/commands';
import { CountryPaymentMethodEntity } from '@entities/country-payment-method.entity';
import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { CommandHandler } from '@nestjs/cqrs';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(AssociatePaymentMethodWithCountryCommand)
export class AssociatePaymentMethodWithCountryHandler extends ApplicationCommandHandler<
	AssociatePaymentMethodWithCountryCommand,
	CountryPaymentMethodEntity
> {
	private readonly logger = new Logger(AssociatePaymentMethodWithCountryHandler.name);

	constructor(unitOfWork: UnitOfWork) {
		super(unitOfWork);
	}

	async action(
		command: AssociatePaymentMethodWithCountryCommand,
	): Promise<CountryPaymentMethodEntity> {
		const { queryRunnerId, paymentMethodId, countryId } = command;

		const paymentMethodsRepo = this.unitOfWork.getPaymentMethodsRepository(queryRunnerId);
		const manager = this.unitOfWork.getQueryRunner(queryRunnerId).manager;

		this.logger.log(`Checking if payment method with ID ${paymentMethodId} exists`);
		const paymentMethodExists = await paymentMethodsRepo.exists({ id: paymentMethodId });
		if (!paymentMethodExists) {
			this.logger.warn(`Payment method with ID ${paymentMethodId} not found`);
			throw new NotFoundException(`Payment method with ID ${paymentMethodId} not found`);
		}

		const existingAssociation = await manager
			.getRepository(CountryPaymentMethodEntity)
			.findOne({
				where: { paymentMethodId, countryId },
			});

		if (existingAssociation) {
			throw new BadRequestException(
				`Payment method ${paymentMethodId} is already associated with country ${countryId}`,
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
