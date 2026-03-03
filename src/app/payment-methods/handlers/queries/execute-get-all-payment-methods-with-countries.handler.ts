import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { GetAllPaymentMethodsWithCountriesQuery } from '../../queries/get-all-payment-methods-with-countries.query';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository';
import { PaginatedResult } from '@repositories/typeorm-repository';
import { Logger, NotFoundException } from '@nestjs/common';

@QueryHandler(GetAllPaymentMethodsWithCountriesQuery)
export class GetAllPaymentMethodsWithCountriesHandler implements IQueryHandler<GetAllPaymentMethodsWithCountriesQuery> {
	private readonly logger: Logger = new Logger(GetAllPaymentMethodsWithCountriesHandler.name);
	constructor(private readonly paymentMethodsRepository: PaymentMethodsRepository) {}

	async execute(
		query: GetAllPaymentMethodsWithCountriesQuery,
	): Promise<PaymentMethodEntity[] | PaginatedResult<PaymentMethodEntity>> {
		const { filters, pagination, lang } = query;

		this.logger.log(
			`Retrieving payment methods with countries, filters: ${JSON.stringify(filters)} and pagination: ${JSON.stringify(pagination)}`,
		);
		const paymentMethods = await this.paymentMethodsRepository.getAllPaymentMethods(
			filters,
			pagination,
		);

		if (!paymentMethods || (Array.isArray(paymentMethods) && paymentMethods.length === 0)) {
			this.logger.warn(
				`No payment methods found with filters: ${JSON.stringify(filters)} and pagination: ${JSON.stringify(pagination)}`,
			);
			throw new NotFoundException('Payment method not found');
		}

		this.logger.log(`Retrieved payment methods with countries successfully`);
		return paymentMethods;
	}
}
