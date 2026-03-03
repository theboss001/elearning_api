import { CreatePaymentMethodCommand } from '@app/payment-methods/commands';
import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { BadRequestException, ConflictException, Logger } from '@nestjs/common';
import { CommandHandler } from '@nestjs/cqrs';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(CreatePaymentMethodCommand)
export class CreatePaymentMethodHandler extends ApplicationCommandHandler<
	CreatePaymentMethodCommand,
	PaymentMethodEntity
> {
	private readonly logger = new Logger(CreatePaymentMethodHandler.name);

	constructor(unitOfWork: UnitOfWork) {
		super(unitOfWork);
	}

	async action(command: CreatePaymentMethodCommand): Promise<PaymentMethodEntity> {
		const { queryRunnerId, provider, type, isActivated } = command;

		if (!provider || !type) {
			this.logger.warn('Provider and type are required to create a payment method.');
			throw new BadRequestException(
				'Provider and type are required to create a payment method',
			);
		}

		const paymentMethodsRepo = this.unitOfWork.getPaymentMethodsRepository(queryRunnerId);

		const existingPaymentMethod = await paymentMethodsRepo.findOne({ provider, type });
		if (existingPaymentMethod) {
			this.logger.warn(
				`Payment method with provider ${provider} and type ${type} already exists.`,
			);
			throw new ConflictException(
				`Payment method with provider ${provider} and type ${type} already exists`,
			);
		}

		this.logger.log(`Creating payment method with provider ${provider} and type ${type}.`);
		return paymentMethodsRepo.createPaymentMethod(provider, type, isActivated);
	}
}
