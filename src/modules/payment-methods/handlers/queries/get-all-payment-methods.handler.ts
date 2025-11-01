import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { GetAllPaymentMethodsQuery } from '../../queries/get-all-payment-methods.query';
import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository';
import { PaginatedResult } from '@repositories/typeorm-repository';
import { Inject, Logger } from '@nestjs/common';
import { AppProvidersTokens } from '@utils/app-constants';
import { ExceptionsService } from '@exceptions/exceptions.service';

@QueryHandler(GetAllPaymentMethodsQuery)
export class GetAllPaymentMethodsHandler implements IQueryHandler<GetAllPaymentMethodsQuery> {
	private readonly logger: Logger = new Logger(GetAllPaymentMethodsHandler.name);
	constructor(
		private readonly paymentMethodsRepository: PaymentMethodsRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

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
			!paymentMethods ||
			(Array.isArray(paymentMethods) && paymentMethods.length === 0);

		if (isEmpty) {
			this.logger.warn(
				`No payment methods found with filters: ${JSON.stringify(filters)} and pagination: ${JSON.stringify(pagination)}`,
			);
			await this.exceptionService.NotFoundException(
				'common.paymentMethods.notFoundMethods',
				null,
				lang,
			);
		}
		this.logger.log(`Retrieved payment methods successfully.`);
		return paymentMethods;
	}
}
