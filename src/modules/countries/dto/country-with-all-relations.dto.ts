import { ApiProperty } from '@nestjs/swagger';
import { CountryWithLanguagesDto } from './country-with-languages.dto';
import { CountryWithTaxesDto } from './country-with-taxes.dto';
import { CountryWithPaymentMethodsDto } from './country-with-payment-methods.dto';

export class UserDto {
  @ApiProperty({
    description: 'User ID',
    example: 'uuid',
  })
  id: string;

  @ApiProperty({
    description: 'User email',
    example: 'user@example.com',
  })
  email: string;

  @ApiProperty({
    description: 'User first name',
    example: 'John',
  })
  firstName: string;

  @ApiProperty({
    description: 'User last name',
    example: 'Doe',
  })
  lastName: string;
}

export class CourseDto {
  @ApiProperty({
    description: 'Course ID',
    example: 'uuid',
  })
  id: string;

  @ApiProperty({
    description: 'Course title',
    example: 'Introduction to Programming',
  })
  title: string;

  @ApiProperty({
    description: 'Course description',
    example: 'Learn the basics of programming',
  })
  description: string;
}

export class CountryWithAllRelationsDto extends CountryWithLanguagesDto {
  @ApiProperty({
    description: 'List of taxes applicable in this country',
    type: [Object],
  })
  taxes: any[];

  @ApiProperty({
    description: 'List of payment methods available in this country',
    type: [Object],
  })
  paymentMethods: any[];

  @ApiProperty({
    description: 'List of users from this country',
    type: [UserDto],
  })
  users: UserDto[];

  @ApiProperty({
    description: 'List of courses available in this country',
    type: [CourseDto],
  })
  courses: CourseDto[];
}
