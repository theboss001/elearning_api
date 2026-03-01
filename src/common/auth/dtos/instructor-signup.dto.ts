import { CreateInstructorDto } from '@app/instructors';
import { CreateUserDto } from '@app/users';
import { ApiProperty, OmitType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ValidateNested } from 'class-validator';

export class InstructorSignupProfileDto extends OmitType(CreateInstructorDto, [
	'userId',
	'availabilityStatus',
	'notes',
] as const) {}

export class InstructorSignupDto {
	@ApiProperty({ type: CreateUserDto })
	@Type(() => CreateUserDto)
	@ValidateNested()
	user: CreateUserDto;

	@ApiProperty({ type: InstructorSignupProfileDto })
	@Type(() => InstructorSignupProfileDto)
	@ValidateNested()
	profile: InstructorSignupProfileDto;
}
