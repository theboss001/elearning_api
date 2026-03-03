import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { GetAllPaymentMethodsQuery } from '../../queries/get-all-payment-methods.query';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository';
import { PaginatedResult } from '@repositories/typeorm-repository';
import { Logger, NotFoundException } from '@nestjs/common';

@QueryHandler(GetAllPaymentMethodsQuery)
export class GetAllPaymentMethodsHandler implements IQueryHandler<GetAllPaymentMethodsQuery> {
	private readonly logger: Logger = new Logger(GetAllPaymentMethodsHandler.name);
	constructor(private readonly paymentMethodsRepository: PaymentMethodsRepository) {}

	async execute(
		query: GetAllPaymentMethodsQuery,
	): Promise<PaymentMethodEntity[] | PaginatedResult<PaymentMethodEntity>> {
		const { filters, pagination, lang } = query;

		this.logger.log(
			`Retrieving payment methods with filters: ${JSON.stringify(filters)} and pagination: ${JSON.stringify(pagination)}`,
		);
		const paymentMethods = await this.paymentMethodsRepository.getAllPaymentMethods(
			filters,
			pagination,
		);

		const isEmpty =
			!paymentMethods || (Array.isArray(paymentMethods) && paymentMethods.length === 0);

		if (isEmpty) {
			this.logger.warn(
				`No payment methods found with filters: ${JSON.stringify(filters)} and pagination: ${JSON.stringify(pagination)}`,
			);
			throw new NotFoundException('Payment method not found');
		}
		this.logger.log(`Retrieved payment methods successfully.`);
		return paymentMethods;
	}
}
