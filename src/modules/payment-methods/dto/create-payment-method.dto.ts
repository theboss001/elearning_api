import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsBoolean, IsOptional } from 'class-validator';
import {
  PaymentMethodProvidersEnum,
  PaymentMethodTypeEnum,
} from '@enums/entites-enums/payment-method.enum';

export class CreatePaymentMethodDto {
  @ApiProperty({
    description: 'Payment method provider',
    enum: PaymentMethodProvidersEnum,
    example: PaymentMethodProvidersEnum.STRIPE,
  })
  @IsEnum(PaymentMethodProvidersEnum)
  provider: PaymentMethodProvidersEnum;

  @ApiProperty({
    description: 'Payment method type',
    enum: PaymentMethodTypeEnum,
    example: PaymentMethodTypeEnum.CREDIT_CARD,
  })
  @IsEnum(PaymentMethodTypeEnum)
  type: PaymentMethodTypeEnum;

  @ApiProperty({
    description: 'Whether the payment method is activated',
    example: true,
    default: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isActivated?: boolean;
}
