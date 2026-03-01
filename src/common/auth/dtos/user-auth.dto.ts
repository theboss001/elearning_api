import { IsEmail, IsNotEmpty, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ExternalLoggableUserTypeEnum } from '@enums/user-type';

export class UserAuthDto {
	@ApiProperty({
		example: 'user@example.com',
		description: 'User email address',
		format: 'email',
	})
	@IsNotEmpty()
	@IsEmail()
	email: string;

	@ApiProperty({
		example: 'password123',
		description: 'User password',
		format: 'password',
		minLength: 1,
	})
	@IsNotEmpty()
	password: string;

	@ApiProperty({
		example: ExternalLoggableUserTypeEnum.USER,
		description: 'User role type',
		enum: ExternalLoggableUserTypeEnum,
		enumName: 'ExternalLoggableUserTypeEnum',
	})
	@IsNotEmpty()
	@IsEnum(ExternalLoggableUserTypeEnum)
	role: ExternalLoggableUserTypeEnum;
}
