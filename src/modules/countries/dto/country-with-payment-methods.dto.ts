import { ApiProperty } from '@nestjs/swagger';
import { CountryResponseDto } from './country-response.dto';

export class PaymentMethodDto {
  @ApiProperty({
    description: 'Payment method ID',
    example: 'uuid',
  })
  id: string;

  @ApiProperty({
    description: 'Payment method name',
    example: 'Credit Card',
  })
  name: string;

  @ApiProperty({
    description: 'Payment method type',
    example: 'Credit Card',
  })
  type: string;

  @ApiProperty({
    description: 'Payment method provider',
    example: 'Stripe',
  })
  provider: string;

  @ApiProperty({
    description: 'Payment method description',
    example: 'Credit and debit card payments',
  })
  description?: string;

  @ApiProperty({
    description: 'Whether payment method is active',
    example: true,
  })
  isActive: boolean;
}

export class CountryPaymentMethodDto {
  @ApiProperty({
    description: 'Country payment method ID',
    example: 'uuid',
  })
  id: string;

  @ApiProperty({
    description: 'Payment method details',
    type: PaymentMethodDto,
  })
  paymentMethod: PaymentMethodDto;
}

export class CountryWithPaymentMethodsDto extends CountryResponseDto {
  @ApiProperty({
    description: 'List of payment methods available in this country',
    type: [CountryPaymentMethodDto],
  })
  paymentMethods: CountryPaymentMethodDto[];
}
