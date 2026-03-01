import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsEnum } from 'class-validator';
import { SchoolLevelEnum } from '@enums/entities-enums';

export class GetUsersBySchoolLevelDto {
	@ApiProperty({
		description: 'School level to filter users by',
		enum: SchoolLevelEnum,
		example: SchoolLevelEnum.PRIMARY,
	})
	@IsEnum(SchoolLevelEnum)
	@IsNotEmpty()
	schoolLevel: SchoolLevelEnum;
}
