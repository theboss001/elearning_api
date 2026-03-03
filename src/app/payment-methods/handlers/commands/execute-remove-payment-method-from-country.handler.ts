import { RemovePaymentMethodFromCountryCommand } from '@app/payment-methods/commands';
import { CountryPaymentMethodEntity } from '@entities/country-payment-method.entity';
import { Logger, NotFoundException } from '@nestjs/common';
import { CommandHandler } from '@nestjs/cqrs';
import { AppTranslationService } from '@services/i18n';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(RemovePaymentMethodFromCountryCommand)
export class RemovePaymentMethodFromCountryHandler extends ApplicationCommandHandler<
	RemovePaymentMethodFromCountryCommand,
	{ message: string }
> {
	private readonly logger = new Logger(RemovePaymentMethodFromCountryHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
		private readonly translationService: AppTranslationService,
	) {
		super(unitOfWork);
	}

	async action(command: RemovePaymentMethodFromCountryCommand): Promise<{ message: string }> {
		const { queryRunnerId, paymentMethodId, countryId, lang } = command;

		const paymentMethodsRepo = this.unitOfWork.getPaymentMethodsRepository(queryRunnerId);
		const manager = this.unitOfWork.getQueryRunner(queryRunnerId).manager;

		this.logger.log(`Checking if payment method with ID ${paymentMethodId} exists`);
		const paymentMethodExists = await paymentMethodsRepo.exists({
			id: paymentMethodId,
		});
		if (!paymentMethodExists) {
			this.logger.warn(`Payment method with ID ${paymentMethodId} not found`);
			throw new NotFoundException(`Payment method with ID ${paymentMethodId} not found`);
		}

		const association = await manager.getRepository(CountryPaymentMethodEntity).findOne({
			where: { paymentMethodId, countryId },
		});

		if (!association) {
			throw new NotFoundException(
				`Association between payment method ${paymentMethodId} and country ${countryId} not found`,
			);
		}

		this.logger.log(
			`Removing association between payment method ${paymentMethodId} and country ${countryId}`,
		);
		await paymentMethodsRepo.removePaymentMethodFromCountry(paymentMethodId, countryId);
		this.logger.log(
			`Successfully removed association between payment method ${paymentMethodId} and country ${countryId}`,
		);

		const message = await this.translationService.translate(
			'common.paymentMethods.associationRemoved',
			{ lang },
		);
		return { message };
	}
}
