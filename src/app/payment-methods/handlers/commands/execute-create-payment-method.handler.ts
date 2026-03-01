import { CreatePaymentMethodCommand } from '@app/payment-methods/commands';
import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { Logger, Inject } from '@nestjs/common';
import { CommandHandler } from '@nestjs/cqrs';
import { AppProvidersTokens } from '@utils/app-constants';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(CreatePaymentMethodCommand)
export class CreatePaymentMethodHandler extends ApplicationCommandHandler<
	CreatePaymentMethodCommand,
	PaymentMethodEntity
> {
	private readonly logger = new Logger(CreatePaymentMethodHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {
		super(unitOfWork);
	}

	async action(command: CreatePaymentMethodCommand): Promise<PaymentMethodEntity> {
		const { queryRunnerId, provider, type, isActivated, lang } = command;

		if (!provider || !type) {
			this.logger.warn('Provider and type are required to create a payment method.');
			this.exceptionService.BadRequestException(
				'common.paymentMethods.missingProviderOrType',
				null,
				lang,
			);
		}

		const paymentMethodsRepo = this.unitOfWork.getPaymentMethodsRepository(queryRunnerId);

		const existingPaymentMethod = await paymentMethodsRepo.findOne({ provider, type });
		if (existingPaymentMethod) {
			this.logger.warn(
				`Payment method with provider ${provider} and type ${type} already exists.`,
			);
			this.exceptionService.BadRequestException(
				'common.paymentMethods.alreadyExists',
				null,
				lang,
			);
		}

		this.logger.log(`Creating payment method with provider ${provider} and type ${type}.`);
		return paymentMethodsRepo.createPaymentMethod(provider, type, isActivated);
	}
}
