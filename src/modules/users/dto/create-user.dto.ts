import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';
import { CreateUserData } from '@repositories/user-repository/user-repository.interface';

export class CreateUserDto {
	@ApiProperty({
		description: 'User data for creation',
	})
	@IsNotEmpty()
	userData: CreateUserData;
}
