import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class AssociatePaymentMethodWithCountryDto {
  @ApiProperty({
    description: 'Payment method ID',
    example: 'uuid',
  })
  @IsString()
  paymentMethodId: string;

  @ApiProperty({
    description: 'Country ID',
    example: 'uuid',
  })
  @IsString()
  countryId: string;
}
