import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { GetPaymentMethodWithCountriesQuery } from '../../queries/get-payment-method-with-countries.query';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository';
import { Logger, NotFoundException } from '@nestjs/common';

@QueryHandler(GetPaymentMethodWithCountriesQuery)
export class GetPaymentMethodWithCountriesHandler implements IQueryHandler<GetPaymentMethodWithCountriesQuery> {
	private readonly logger: Logger = new Logger(GetPaymentMethodWithCountriesHandler.name);
	constructor(private readonly paymentMethodsRepository: PaymentMethodsRepository) {}

	async execute(query: GetPaymentMethodWithCountriesQuery): Promise<PaymentMethodEntity> {
		const { id, lang } = query;

		this.logger.log(`Retrieving payment method with ID: ${id} and its associated countries`);
		const paymentMethod = await this.paymentMethodsRepository.getPaymentMethodWithCountries(id);

		if (!paymentMethod) {
			this.logger.warn(`Payment method with ID ${id} not found`);
			throw new NotFoundException('Payment method not found');
		}

		this.logger.log(`Retrieved payment method with ID: ${id} successfully`);
		return paymentMethod;
	}
}
