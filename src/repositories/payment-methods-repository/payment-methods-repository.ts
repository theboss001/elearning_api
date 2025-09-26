import { Repository } from 'typeorm';
import { PaymentMethodEntity } from '../../entities/payment-method.entity';
import { CountryPaymentMethodEntity } from '../../entities/country-payment-method.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  TypeormRepository,
  PaginationOptions,
  PaginatedResult,
} from '@repositories/typeorm-repository';
export { PaginationOptions } from '@repositories/typeorm-repository';
import { IBaseRepository } from '@repositories/base-repository/base-repository.interface';
import {
  PaymentMethodProvidersEnum,
  PaymentMethodTypeEnum,
} from '@enums/entites-enums/payment-method.enum';

export interface PaymentMethodFilters {
  provider?: PaymentMethodProvidersEnum;
  type?: PaymentMethodTypeEnum;
  isActivated?: boolean;
  countryId?: string;
  countryCode?: string;
}

@Injectable()
export class PaymentMethodsRepository
  extends TypeormRepository<PaymentMethodEntity>
  implements IBaseRepository<PaymentMethodEntity>
{
  constructor(
    @InjectRepository(PaymentMethodEntity)
    private readonly paymentMethodsRepository: Repository<PaymentMethodEntity>,
    @InjectRepository(CountryPaymentMethodEntity)
    private readonly countryPaymentMethodsRepository: Repository<CountryPaymentMethodEntity>,
  ) {
    super(paymentMethodsRepository);
  }

  /**
   * Get all payment methods with optional filtering and pagination
   */
  async getAllPaymentMethods(
    filters?: PaymentMethodFilters,
    pagination?: PaginationOptions,
  ): Promise<PaymentMethodEntity[] | PaginatedResult<PaymentMethodEntity>> {
    const queryBuilder = this.paymentMethodsRepository
      .createQueryBuilder('paymentMethod')
      .leftJoinAndSelect('paymentMethod.countries', 'countryPaymentMethod')
      .leftJoinAndSelect('countryPaymentMethod.country', 'country');

    if (filters) {
      if (filters.provider) {
        queryBuilder.andWhere('paymentMethod.provider = :provider', {
          provider: filters.provider,
        });
      }

      if (filters.type) {
        queryBuilder.andWhere('paymentMethod.type = :type', {
          type: filters.type,
        });
      }

      if (filters.isActivated !== undefined) {
        queryBuilder.andWhere('paymentMethod.isActivated = :isActivated', {
          isActivated: filters.isActivated,
        });
      }

      if (filters.countryId) {
        queryBuilder.andWhere('countryPaymentMethod.countryId = :countryId', {
          countryId: filters.countryId,
        });
      }

      if (filters.countryCode) {
        queryBuilder.andWhere('country.code = :countryCode', {
          countryCode: filters.countryCode,
        });
      }
    }

    queryBuilder.orderBy('paymentMethod.provider', 'ASC');

    if (pagination?.page && pagination?.limit) {
      const offset = (pagination.page - 1) * pagination.limit;
      queryBuilder.skip(offset).take(pagination.limit);

      const [data, total] = await queryBuilder.getManyAndCount();

      return {
        data,
        total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages: Math.ceil(total / pagination.limit),
      };
    }

    const data = await queryBuilder.getMany();
    return data;
  }

  /**
   * Get payment methods by country code
   */
  async getPaymentMethodsByCountryCode(
    countryCode: string,
  ): Promise<PaymentMethodEntity[]> {
    return await this.paymentMethodsRepository
      .createQueryBuilder('paymentMethod')
      .leftJoinAndSelect('paymentMethod.countries', 'countryPaymentMethod')
      .leftJoinAndSelect('countryPaymentMethod.country', 'country')
      .where('country.code = :countryCode', { countryCode })
      .andWhere('paymentMethod.isActivated = :isActivated', {
        isActivated: true,
      })
      .orderBy('paymentMethod.provider', 'ASC')
      .getMany();
  }

  /**
   * Create a new payment method
   */
  async createPaymentMethod(
    provider: PaymentMethodProvidersEnum,
    type: PaymentMethodTypeEnum,
    isActivated: boolean = true,
  ): Promise<PaymentMethodEntity> {
    const paymentMethod = this.paymentMethodsRepository.create({
      provider,
      type,
      isActivated,
    });

    return await this.paymentMethodsRepository.save(paymentMethod);
  }

  /**
   * Associate a payment method with a country
   */
  async associatePaymentMethodWithCountry(
    paymentMethodId: string,
    countryId: string,
  ): Promise<CountryPaymentMethodEntity> {
    const countryPaymentMethod = this.countryPaymentMethodsRepository.create({
      paymentMethodId,
      countryId,
    });

    return await this.countryPaymentMethodsRepository.save(
      countryPaymentMethod,
    );
  }

  /**
   * Remove association between payment method and country
   */
  async removePaymentMethodFromCountry(
    paymentMethodId: string,
    countryId: string,
  ): Promise<void> {
    await this.countryPaymentMethodsRepository.delete({
      paymentMethodId,
      countryId,
    });
  }

  /**
   * Get payment method by ID with associated countries
   */
  async getPaymentMethodWithCountries(
    id: string,
  ): Promise<PaymentMethodEntity | null> {
    return await this.paymentMethodsRepository.findOne({
      where: { id },
      relations: ['countries', 'countries.country'],
    });
  }
}
