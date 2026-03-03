import { CreatePaymentMethodWithCountryCommand } from '@app/payment-methods/commands';
import { ApplicationCommandHandler } from '@common/commands';
import { CountryPaymentMethodEntity } from '@entities/country-payment-method.entity';
import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { CommandHandler } from '@nestjs/cqrs';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(CreatePaymentMethodWithCountryCommand)
export class CreatePaymentMethodWithCountryHandler extends ApplicationCommandHandler<
	CreatePaymentMethodWithCountryCommand,
	{
		paymentMethod: PaymentMethodEntity;
		association: CountryPaymentMethodEntity;
	}
> {
	constructor(unitOfWork: UnitOfWork) {
		super(unitOfWork);
	}

	async action(command: CreatePaymentMethodWithCountryCommand): Promise<{
		paymentMethod: PaymentMethodEntity;
		association: CountryPaymentMethodEntity;
	}> {
		const { queryRunnerId, provider, type, isActivated, countryId } = command;

		const countriesRepo = this.unitOfWork.getCountriesRepository(queryRunnerId);
		const countryExists = await countriesRepo.exists({ id: countryId });
		if (!countryExists) {
			throw new NotFoundException(`Country with ID '${countryId}' not found`);
		}

		const paymentMethodsRepo = this.unitOfWork.getPaymentMethodsRepository(queryRunnerId);

		const existingPaymentMethod = await paymentMethodsRepo.findOne({
			provider,
			type,
		} as any);

		let paymentMethod: PaymentMethodEntity;

		if (existingPaymentMethod) {
			paymentMethod = existingPaymentMethod;
			const existingAssociation = await paymentMethodsRepo.findOne({
				paymentMethodId: paymentMethod.id,
				countryId,
			} as any);
			if (existingAssociation) {
				throw new ConflictException(
					`Payment method with provider ${provider} and type ${type} is already associated with country ${countryId}`,
				);
			}
		} else {
			paymentMethod = await paymentMethodsRepo.createPaymentMethod(provider, type, isActivated);
		}

		const association = await paymentMethodsRepo.associatePaymentMethodWithCountry(
			paymentMethod.id,
			countryId,
		);
		return { paymentMethod, association };
	}
}
