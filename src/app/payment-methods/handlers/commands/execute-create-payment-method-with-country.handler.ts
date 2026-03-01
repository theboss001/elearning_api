import { CreatePaymentMethodWithCountryCommand } from '@app/payment-methods/commands';
import { CountryPaymentMethodEntity } from '@entities/country-payment-method.entity';
import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { Inject } from '@nestjs/common';
import { CommandHandler } from '@nestjs/cqrs';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { AppProvidersTokens } from '@utils/app-constants';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(CreatePaymentMethodWithCountryCommand)
export class CreatePaymentMethodWithCountryHandler extends ApplicationCommandHandler<
	CreatePaymentMethodWithCountryCommand,
	{ paymentMethod: PaymentMethodEntity; association: CountryPaymentMethodEntity }
> {
	constructor(
		unitOfWork: UnitOfWork,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionsService: ExceptionsService,
	) {
		super(unitOfWork);
	}

	async action(
		command: CreatePaymentMethodWithCountryCommand,
	): Promise<{ paymentMethod: PaymentMethodEntity; association: CountryPaymentMethodEntity }> {
		const { queryRunnerId, provider, type, isActivated, countryId, lang } = command;

		const paymentMethodsRepo = this.unitOfWork.getPaymentMethodsRepository(queryRunnerId);

		const existingPaymentMethod = await paymentMethodsRepo.findOne({ provider, type } as any);

		let paymentMethod: PaymentMethodEntity;

		if (existingPaymentMethod) {
			paymentMethod = existingPaymentMethod;
			const existingAssociation = await paymentMethodsRepo.findOne({
				paymentMethodId: paymentMethod.id,
				countryId,
			} as any);
			if (existingAssociation) {
				this.exceptionsService.ConflictException(
					'common.paymentMethods.alreadyAssociated',
					`Payment method with provider ${provider} and type ${type} is already associated with country ${countryId}`,
					lang,
				);
			}
		} else {
			paymentMethod = await paymentMethodsRepo.createPaymentMethod(
				provider,
				type,
				isActivated,
			);
		}

		const association = await paymentMethodsRepo.associatePaymentMethodWithCountry(
			paymentMethod.id,
			countryId,
		);
		return { paymentMethod, association };
	}
}
