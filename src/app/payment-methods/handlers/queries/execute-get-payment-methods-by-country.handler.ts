import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { GetPaymentMethodsByCountryQuery } from '../../queries/get-payment-methods-by-country.query';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository';
import { Logger, NotFoundException } from '@nestjs/common';

@QueryHandler(GetPaymentMethodsByCountryQuery)
export class GetPaymentMethodsByCountryHandler implements IQueryHandler<GetPaymentMethodsByCountryQuery> {
	private readonly logger: Logger = new Logger(GetPaymentMethodsByCountryHandler.name);
	constructor(private readonly paymentMethodsRepository: PaymentMethodsRepository) {}

	async execute(query: GetPaymentMethodsByCountryQuery): Promise<PaymentMethodEntity[]> {
		const { countryCode, lang } = query;

		this.logger.log(`Retrieving payment methods for country code: ${countryCode}`);
		const paymentMethods =
			await this.paymentMethodsRepository.getPaymentMethodsByCountryCode(countryCode);

		if (!paymentMethods || paymentMethods.length === 0) {
			this.logger.warn(`No payment methods found for country code: ${countryCode}`);
			throw new NotFoundException('No payment methods found for country');
		}

		this.logger.log(
			`Retrieved ${paymentMethods.length} payment methods for country code: ${countryCode}`,
		);
		return paymentMethods;
	}
}
