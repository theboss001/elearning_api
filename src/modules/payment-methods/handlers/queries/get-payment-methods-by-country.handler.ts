import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { GetPaymentMethodsByCountryQuery } from '../../queries/get-payment-methods-by-country.query';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository';
import { Inject, Logger } from '@nestjs/common';
import { AppProvidersTokens } from '@utils/app-constants';
import { ExceptionsService } from '@exceptions/exceptions.service';

@QueryHandler(GetPaymentMethodsByCountryQuery)
export class GetPaymentMethodsByCountryHandler
	implements IQueryHandler<GetPaymentMethodsByCountryQuery>
{
	private readonly logger: Logger = new Logger(GetPaymentMethodsByCountryHandler.name);
	constructor(
		private readonly paymentMethodsRepository: PaymentMethodsRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetPaymentMethodsByCountryQuery): Promise<PaymentMethodEntity[]> {
		const { countryCode, lang } = query;

		this.logger.log(`Retrieving payment methods for country code: ${countryCode}`);
		const paymentMethods =
			await this.paymentMethodsRepository.getPaymentMethodsByCountryCode(
				countryCode,
			);

		if (!paymentMethods || paymentMethods.length === 0) {
			this.logger.warn(
				`No payment methods found for country code: ${countryCode}`,
			);
			await this.exceptionService.NotFoundException(
				'common.paymentMethods.notFoundForCountry',
				null,
				lang,
			);
		}

		this.logger.log(
			`Retrieved ${paymentMethods.length} payment methods for country code: ${countryCode}`,
		);
		return paymentMethods;
	}
}
