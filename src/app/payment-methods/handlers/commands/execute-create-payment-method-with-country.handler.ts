import { CreatePaymentMethodWithCountryCommand } from '@app/payment-methods/commands';
import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { CommandHandler } from '@nestjs/cqrs';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(CreatePaymentMethodWithCountryCommand)
export class CreatePaymentMethodWithCountryHandler extends ApplicationCommandHandler<
	CreatePaymentMethodWithCountryCommand,
	{ paymentMethod: PaymentMethodEntity; association: any }
> {
	constructor(unitOfWork: UnitOfWork) {
		super(unitOfWork);
	}

	async action(
		command: CreatePaymentMethodWithCountryCommand,
	): Promise<{ paymentMethod: PaymentMethodEntity; association: any }> {
		const { queryRunnerId, provider, type, isActivated, countryId } = command;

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
				throw new Error(
					`Payment method with provider ${provider} and type ${type} is already associated with country ${countryId}`,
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
