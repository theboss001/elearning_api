import { ApiProperty } from '@nestjs/swagger';
import {
	IsOptional,
	IsString,
	IsEmail,
	IsEnum,
	IsDateString,
	IsUUID,
	MinLength,
	MaxLength,
	Matches,
} from 'class-validator';
import { SchoolLevelEnum } from '@enums/entities-enums';

export class UpdateUserDto {
	@ApiProperty({
		description: 'User first name',
		example: 'John',
		minLength: 1,
		maxLength: 255,
		required: false,
	})
	@IsOptional()
	@IsString()
	@MinLength(1)
	@MaxLength(255)
	firstName?: string;

	@ApiProperty({
		description: 'User last name',
		example: 'Doe',
		minLength: 1,
		maxLength: 100,
		required: false,
	})
	@IsOptional()
	@IsString()
	@MinLength(1)
	@MaxLength(100)
	lastName?: string;

	@ApiProperty({
		description: 'Unique username',
		example: 'john_doe',
		minLength: 3,
		maxLength: 25,
		pattern: '^[a-zA-Z0-9_]+$',
		required: false,
	})
	@IsOptional()
	@IsString()
	@MinLength(3)
	@MaxLength(25)
	@Matches(/^[a-zA-Z0-9_]+$/, {
		message: 'Username can only contain letters, numbers, and underscores',
	})
	userName?: string;

	@ApiProperty({
		description: 'User email address',
		example: 'john.doe@example.com',
		required: false,
	})
	@IsOptional()
	@IsEmail()
	email?: string;

	@ApiProperty({
		description: 'User date of birth',
		example: '1990-01-15',
		required: false,
	})
	@IsOptional()
	@IsDateString()
	dateOfBirth?: string;

	@ApiProperty({
		description: 'Country ID where user is located',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
		required: false,
	})
	@IsOptional()
	@IsUUID()
	countryId?: string;

	@ApiProperty({
		description: 'User school level',
		enum: SchoolLevelEnum,
		example: SchoolLevelEnum.UNDERGRADUATE,
		required: false,
	})
	@IsOptional()
	@IsEnum(SchoolLevelEnum)
	schoolLevel?: SchoolLevelEnum;

	@ApiProperty({
		description: 'Profile picture URL',
		example: 'https://example.com/profile.jpg',
		required: false,
	})
	@IsOptional()
	@IsString()
	profilePictureUrl?: string;

	@ApiProperty({
		description: 'User bio/description',
		example: 'Passionate about learning and technology',
		required: false,
	})
	@IsOptional()
	@IsString()
	bio?: string;

	@ApiProperty({
		description: 'Phone number',
		example: '+1234567890',
		required: false,
	})
	@IsOptional()
	@IsString()
	phoneNumber?: string;

	@ApiProperty({
		description: 'Preferred language code',
		example: 'en',
		required: false,
	})
	@IsOptional()
	@IsString()
	preferredLanguage?: string;

	@ApiProperty({
		description: 'User timezone',
		example: 'America/New_York',
		required: false,
	})
	@IsOptional()
	@IsString()
	timezone?: string;
}
