import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { GetPaymentMethodWithCountriesQuery } from '../../queries/get-payment-method-with-countries.query';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository';
import { Inject, Logger } from '@nestjs/common';
import { AppProvidersTokens } from '@utils/app-constants';
import { ExceptionsService } from '@exceptions/exceptions.service';

@QueryHandler(GetPaymentMethodWithCountriesQuery)
export class GetPaymentMethodWithCountriesHandler
	implements IQueryHandler<GetPaymentMethodWithCountriesQuery>
{
	private readonly logger: Logger = new Logger(GetPaymentMethodWithCountriesHandler.name);
	constructor(
		private readonly paymentMethodsRepository: PaymentMethodsRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetPaymentMethodWithCountriesQuery): Promise<PaymentMethodEntity> {
		const { id, lang } = query;

		this.logger.log(
			`Retrieving payment method with ID: ${id} and its associated countries`,
		);
		const paymentMethod =
			await this.paymentMethodsRepository.getPaymentMethodWithCountries(id);

		if (!paymentMethod) {
			this.logger.warn(`Payment method with ID ${id} not found`);
			await this.exceptionService.NotFoundException(
				'common.paymentMethods.notFound',
				null,
				lang,
			);
		}

		this.logger.log(`Retrieved payment method with ID: ${id} successfully`);
		return paymentMethod;
	}
}
