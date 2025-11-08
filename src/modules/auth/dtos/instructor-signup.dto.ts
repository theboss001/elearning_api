import { ApiProperty, OmitType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ValidateNested } from 'class-validator';
import { CreateUserDto } from '@modules/users/dto';
import { CreateInstructorDto } from '@modules/instructors/dto';

export class InstructorSignupProfileDto extends OmitType(CreateInstructorDto, [
	'userId',
	'availabilityStatus',
	'notes',
	'password',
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
