import {
	Controller,
	Get,
	Post,
	Delete,
	Param,
	Body,
	Query,
	ParseIntPipe,
	DefaultValuePipe,
	ParseEnumPipe,
} from '@nestjs/common';
import {
	ApiTags,
	ApiOperation,
	ApiParam,
	ApiQuery,
	ApiBody,
	ApiBadRequestResponse,
	ApiNotFoundResponse,
	ApiOkResponse,
	ApiCreatedResponse,
} from '@nestjs/swagger';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreatePaymentMethodCommand } from '@modules/payment-methods/commands/create-payment-method.command';
import { AssociatePaymentMethodWithCountryCommand } from '@modules/payment-methods/commands/associate-payment-method-with-country.command';
import { RemovePaymentMethodFromCountryCommand } from '@modules/payment-methods/commands/remove-payment-method-from-country.command';
import { GetAllPaymentMethodsQuery } from '@modules/payment-methods/queries/get-all-payment-methods.query';
import { GetPaymentMethodsByCountryQuery } from '@modules/payment-methods/queries/get-payment-methods-by-country.query';
import { GetPaymentMethodWithCountriesQuery } from '@modules/payment-methods/queries/get-payment-method-with-countries.query';
import { GetAllPaymentMethodsWithCountriesQuery } from '@modules/payment-methods/queries/get-all-payment-methods-with-countries.query';
import {
	CreatePaymentMethodDto,
	AssociatePaymentMethodWithCountryDto,
	PaymentMethodResponseDto,
} from '@modules/payment-methods/dto';
import { CurrentLanguage } from '../../decorators';
import { PaymentMethodProvidersEnum, PaymentMethodTypeEnum } from '@enums/entites-enums';

@ApiTags('payment-methods')
@Controller('payment-methods')
export class PaymentMethodsController {
	constructor(
		private readonly commandBus: CommandBus,
		private readonly queryBus: QueryBus,
	) {}

	/**
	 * Create a new payment method
	 * POST /payment-methods/create
	 */
	@Post('/create')
	@ApiOperation({
		summary: 'Create a new payment method',
		description: 'Creates a new payment method',
	})
	@ApiBody({
		type: CreatePaymentMethodDto,
		description: 'Payment method data',
	})
	@ApiCreatedResponse({
		description: 'Payment method created successfully',
		type: PaymentMethodResponseDto,
	})
	@ApiBadRequestResponse({
		description: 'Invalid payment method data',
	})
	async createPaymentMethod(
		@Body() body: CreatePaymentMethodDto,
		@CurrentLanguage() lang?: string,
	) {
		const { provider, type, isActivated } = body;

		return await this.commandBus.execute(
			new CreatePaymentMethodCommand(provider, type, isActivated, lang),
		);
	}

	/**
	 * Get all payment methods with optional filtering and pagination
	 * GET /payment-methods?page=1&limit=10&provider=STRIPE&type=CREDIT_CARD
	 */
	@Get()
	@ApiOperation({
		summary: 'Get all payment methods',
		description: 'Retrieves all payment methods with optional filtering and pagination',
	})
	@ApiOkResponse({
		description: 'Payment methods retrieved successfully',
		type: [PaymentMethodResponseDto],
	})
	@ApiQuery({
		name: 'page',
		required: false,
		description: 'Page number',
		example: 1,
	})
	@ApiQuery({
		name: 'limit',
		required: false,
		description: 'Number of items per page',
		example: 10,
	})
	@ApiQuery({
		name: 'provider',
		required: false,
		description: 'Filter by provider',
		example: 'STRIPE',
	})
	@ApiQuery({
		name: 'type',
		required: false,
		description: 'Filter by type',
		example: 'CREDIT_CARD',
	})
	@ApiQuery({
		name: 'isActivated',
		required: false,
		description: 'Filter by activation status',
		example: true,
	})
	@ApiQuery({
		name: 'countryCode',
		required: false,
		description: 'Filter by country code',
		example: 'FR',
	})
	async getAllPaymentMethods(
		@Query('page', new DefaultValuePipe(1), ParseIntPipe)
		page: number,
		@Query('limit', new DefaultValuePipe(10), ParseIntPipe)
		limit: number,
		@Query(
			'provider',
			new ParseEnumPipe(PaymentMethodProvidersEnum, {
				optional: true,
			}),
		)
		provider?: PaymentMethodProvidersEnum,
		@Query(
			'type',
			new ParseEnumPipe(PaymentMethodTypeEnum, {
				optional: true,
			}),
		)
		type?: PaymentMethodTypeEnum,
		@Query('isActivated') isActivated?: string,
		@Query('countryCode') countryCode?: string,
		@CurrentLanguage() lang?: string,
	) {
		const filters = {
			provider: provider,
			type: type,
			isActivated:
				isActivated === 'true'
					? true
					: isActivated === 'false'
						? false
						: undefined,
			countryCode,
		};

		const pagination = { page, limit };

		return await this.queryBus.execute(
			new GetAllPaymentMethodsQuery(filters, pagination, lang),
		);
	}

	/**
	 * Get payment methods by country code
	 * GET /payment-methods/country/FR
	 */
	@Get('country/:countryCode')
	@ApiOperation({
		summary: 'Get payment methods by country code',
		description: 'Retrieves all payment methods available for a specific country',
	})
	@ApiParam({
		name: 'countryCode',
		description: 'ISO 3166-1 alpha-2 country code',
		example: 'FR',
	})
	@ApiOkResponse({
		description: 'Payment methods retrieved successfully',
		type: [PaymentMethodResponseDto],
	})
	@ApiNotFoundResponse({
		description: 'Country not found',
	})
	async getPaymentMethodsByCountry(
		@Param('countryCode') countryCode: string,
		@CurrentLanguage() lang?: string,
	) {
		return await this.queryBus.execute(
			new GetPaymentMethodsByCountryQuery(countryCode, lang),
		);
	}

	/**
	 * Associate a payment method with a country
	 * POST /payment-methods/associate
	 */
	@Post('associate')
	@ApiOperation({
		summary: 'Associate payment method with country',
		description: 'Associates a payment method with a specific country',
	})
	@ApiBody({
		type: AssociatePaymentMethodWithCountryDto,
		description: 'Association data',
	})
	@ApiCreatedResponse({
		description: 'Payment method associated with country successfully',
	})
	@ApiBadRequestResponse({
		description: 'Invalid association data',
	})
	async associatePaymentMethodWithCountry(
		@Body() associateDto: AssociatePaymentMethodWithCountryDto,
		@CurrentLanguage() lang?: string,
	) {
		const { paymentMethodId, countryId } = associateDto;
		return await this.commandBus.execute(
			new AssociatePaymentMethodWithCountryCommand(
				paymentMethodId,
				countryId,
				lang,
			),
		);
	}

	/**
	 * Remove payment method from country
	 * DELETE /payment-methods/:paymentMethodId/country/:countryId
	 */
	@Delete(':paymentMethodId/country/:countryId')
	@ApiOperation({
		summary: 'Remove payment method from country',
		description: 'Removes the association between a payment method and a country',
	})
	@ApiParam({
		name: 'paymentMethodId',
		description: 'Payment method ID',
		example: 'uuid',
	})
	@ApiParam({
		name: 'countryId',
		description: 'Country ID',
		example: 'uuid',
	})
	@ApiOkResponse({
		description: 'Payment method removed from country successfully',
	})
	@ApiNotFoundResponse({
		description: 'Association not found',
	})
	async removePaymentMethodFromCountry(
		@Param('paymentMethodId') paymentMethodId: string,
		@Param('countryId') countryId: string,
		@CurrentLanguage() lang?: string,
	) {
		return await this.commandBus.execute(
			new RemovePaymentMethodFromCountryCommand(paymentMethodId, countryId, lang),
		);
	}

	/**
	 * Get payment method by ID with associated countries
	 * GET /payment-methods/:id/with-countries
	 */
	@Get(':id/with-countries')
	@ApiOperation({
		summary: 'Get payment method with countries',
		description:
			'Retrieves a specific payment method with all its associated countries',
	})
	@ApiParam({
		name: 'id',
		description: 'Payment method ID',
		example: 'uuid',
	})
	@ApiOkResponse({
		description: 'Payment method with countries retrieved successfully',
		type: PaymentMethodResponseDto,
	})
	@ApiNotFoundResponse({
		description: 'Payment method not found',
	})
	async getPaymentMethodWithCountries(
		@Param('id') id: string,
		@CurrentLanguage() lang?: string,
	) {
		return await this.queryBus.execute(
			new GetPaymentMethodWithCountriesQuery(id, lang),
		);
	}

	/**
	 * Get all payment methods with their associated countries
	 * GET /payment-methods/with-countries?page=1&limit=10&provider=STRIPE
	 */
	@Get('with-countries')
	@ApiOperation({
		summary: 'Get all payment methods with countries',
		description:
			'Retrieves all payment methods with their associated countries, including filtering and pagination',
	})
	@ApiOkResponse({
		description: 'Payment methods with countries retrieved successfully',
		type: [PaymentMethodResponseDto],
	})
	@ApiQuery({
		name: 'page',
		required: false,
		description: 'Page number',
		example: 1,
	})
	@ApiQuery({
		name: 'limit',
		required: false,
		description: 'Number of items per page',
		example: 10,
	})
	@ApiQuery({
		name: 'provider',
		required: false,
		description: 'Filter by payment method provider',
		example: 'STRIPE',
	})
	@ApiQuery({
		name: 'type',
		required: false,
		description: 'Filter by payment method type',
		example: 'CREDIT_CARD',
	})
	@ApiQuery({
		name: 'isActivated',
		required: false,
		description: 'Filter by activation status',
		example: true,
	})
	@ApiQuery({
		name: 'countryId',
		required: false,
		description: 'Filter by country ID',
		example: 'uuid',
	})
	@ApiQuery({
		name: 'countryCode',
		required: false,
		description: 'Filter by country code',
		example: 'FR',
	})
	async getAllPaymentMethodsWithCountries(
		@Query('page', new DefaultValuePipe(1), ParseIntPipe)
		page: number,
		@Query('limit', new DefaultValuePipe(10), ParseIntPipe)
		limit: number,
		@Query('provider') provider?: string,
		@Query('type') type?: string,
		@Query('isActivated') isActivated?: string,
		@Query('countryId') countryId?: string,
		@Query('countryCode') countryCode?: string,
		@CurrentLanguage() lang?: string,
	) {
		const filters = {
			provider: provider as PaymentMethodProvidersEnum,
			type: type as PaymentMethodTypeEnum,
			isActivated:
				isActivated === 'true'
					? true
					: isActivated === 'false'
						? false
						: undefined,
			countryId,
			countryCode,
		};
		const pagination = { page, limit };

		return await this.queryBus.execute(
			new GetAllPaymentMethodsWithCountriesQuery(filters, pagination, lang),
		);
	}
}
