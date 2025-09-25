import { ApiProperty } from '@nestjs/swagger';
import {
  PaymentMethodProvidersEnum,
  PaymentMethodTypeEnum,
} from '@enums/entites-enums/payment-method.enum';

export class PaymentMethodResponseDto {
  @ApiProperty({
    description: 'Payment method ID',
    example: 'uuid',
  })
  id: string;

  @ApiProperty({
    description: 'Payment method provider',
    enum: PaymentMethodProvidersEnum,
    example: PaymentMethodProvidersEnum.STRIPE,
  })
  provider: PaymentMethodProvidersEnum;

  @ApiProperty({
    description: 'Payment method type',
    enum: PaymentMethodTypeEnum,
    example: PaymentMethodTypeEnum.CREDIT_CARD,
  })
  type: PaymentMethodTypeEnum;

  @ApiProperty({
    description: 'Whether the payment method is activated',
    example: true,
  })
  isActivated: boolean;

  @ApiProperty({
    description: 'Payment method creation date',
    example: '2025-01-25T00:00:00.000Z',
  })
  createAt: Date;

  @ApiProperty({
    description: 'Payment method last update date',
    example: '2025-01-25T00:00:00.000Z',
    nullable: true,
  })
  updatedAt?: Date;

  @ApiProperty({
    description: 'Payment method deletion date (soft delete)',
    example: null,
    nullable: true,
  })
  deletedAt?: Date;
}
