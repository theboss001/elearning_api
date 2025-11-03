import { Controller, HttpCode, Post, Body, BadRequestException, HttpStatus } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { UserLogInCommand } from '@modules/auth/commands/cmd';
import { IInstructor, IUser, LoginErrorResponse, LoginResponse, PasswordValidationErrorResponse } from '@interfaces/index';
import { UserAuthDto } from '@modules/auth/dtos/user-auth.dto';
import { CurrentLanguage } from 'src/decorators';
import { ExternalLoggableUserTypeEnum } from '@enums/user-type';
import { ApiBadRequestResponse, ApiBody, ApiOkResponse, ApiQuery, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { UserEntity } from '@entities/user.entity';
import { CreateUserDto, CreateUserCommand } from '@modules/users';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
	constructor(private readonly commandBus: CommandBus) {}

	@Post('/signin')
	@HttpCode(200)
	@ApiOperation({
		summary: 'User login',
		description: 'Authenticate a user with email and password',
	})
	@ApiOkResponse({
		description: 'Login successful',
		schema: {
			type: 'object',
			properties: {
				accessToken: {
					type: 'string',
					description: 'JWT access token',
				},
				refreshToken: {
					type: 'string',
					nullable: true,
					description: 'Refresh token (currently not implemented)',
				},
				user: {
					type: 'object',
					description: 'Authenticated user information',
				},
			},
		},
	})
	@ApiBadRequestResponse({
		description: 'Invalid login credentials or missing required fields',
	})
	@ApiBody({ type: UserAuthDto })
	@ApiQuery({ name: 'lang', required: false, description: 'Language code for localization' })
	async login(
		@Body() userAuthDto: UserAuthDto,
		@CurrentLanguage() lang?: string,
	): Promise<LoginResponse<IUser | IInstructor> | LoginErrorResponse | PasswordValidationErrorResponse> {
		const { email, password, role } = userAuthDto;

		if (role === ExternalLoggableUserTypeEnum.USER) {
			return await this.commandBus.execute(new UserLogInCommand(email, password, lang));
		}

		if (role === ExternalLoggableUserTypeEnum.INSTRUCTOR) {
			throw new BadRequestException('Instructor login is not yet implemented');
		}

		throw new BadRequestException('Invalid role');
	}

	@Post()
	@HttpCode(HttpStatus.CREATED)
	@ApiOperation({
		summary: 'Create a new user',
		description: 'Creates a new user account with the provided information',
	})
	@ApiResponse({ status: 201, description: 'User created successfully' })
	@ApiResponse({
		status: 400,
		description: 'Bad request - validation failed',
	})
	@ApiResponse({
		status: 409,
		description: 'Conflict - user already exists',
	})
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async createUser(@Body() createUserDto: CreateUserDto, @CurrentLanguage() lang?: string): Promise<UserEntity> {
		const userData = {
			user: {
				firstName: createUserDto.firstName,
				lastName: createUserDto.lastName,
				userName: createUserDto.userName,
				email: createUserDto.email,
				password: createUserDto.password,
				dateOfBirth: createUserDto.dateOfBirth,
				countryId: createUserDto.countryId,
				schoolLevel: createUserDto.schoolLevel,
				profilePictureUrl: createUserDto.profilePictureUrl,
				bio: createUserDto.bio,
				phoneNumber: createUserDto.phoneNumber,
				preferredLanguage: createUserDto.preferredLanguage || 'en',
				timezone: createUserDto.timezone || 'UTC',
			},
		};
		const command = new CreateUserCommand(userData, lang);
		return this.commandBus.execute(command);
	}
}
