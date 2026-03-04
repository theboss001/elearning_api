import { CreateInstructorDto } from '@app/instructors';
import { CreateUserDto } from '@app/users';
import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsUUID, ValidateIf, ValidateNested } from 'class-validator';

/** Profile data for instructor. userId required when existing user registers as instructor. */
export class InstructorSignupProfileDto extends OmitType(CreateInstructorDto, [
	'userId',
	'availabilityStatus',
	'notes',
] as const) {
	@ApiPropertyOptional({
		description:
			'User ID when an existing user is registering as instructor. Omit when creating a new user.',
		example: 'f0f95123-5cf1-4e38-ad50-94c305df731e',
	})
	@IsOptional()
	@IsUUID()
	userId?: string;
}

export class InstructorSignupDto {
	@ApiPropertyOptional({
		description:
			'New user data. Required only when profile.userId is not set (new user signup).',
		type: CreateUserDto,
	})
	@ValidateIf(o => !o.profile?.userId)
	@ValidateNested()
	@Type(() => CreateUserDto)
	user?: CreateUserDto;

	@ApiProperty({ type: InstructorSignupProfileDto })
	@Type(() => InstructorSignupProfileDto)
	@ValidateNested()
	profile: InstructorSignupProfileDto;
}
