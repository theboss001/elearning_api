import {
	Controller,
	HttpCode,
	Post,
	Body,
	BadRequestException,
	HttpStatus,
	Param,
	Put,
	Req,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import {
	InstructorLogInCommand,
	UserLogInCommand,
	InstructorSignupCommand,
	InstructorSignupResult,
	CreateRefreshTokenCommand,
	CreateRefreshTokenResponse,
} from '@modules/auth/commands/cmd';
import {
	IInstructor,
	IUser,
	LoginErrorResponse,
	LoginResponse,
	PasswordValidationErrorResponse,
} from '@interfaces/index';
import { UserAuthDto } from '@modules/auth/dtos/user-auth.dto';
import { InstructorSignupDto } from '@modules/auth/dtos/instructor-signup.dto';
import { CreateRefreshTokenDto } from '@modules/auth/dtos/create-refresh-token.dto';
import { CurrentLanguage } from 'src/decorators';
import { Request } from 'express';
import { ExternalLoggableUserTypeEnum } from '@enums/user-type';
import {
	ApiBadRequestResponse,
	ApiBody,
	ApiOkResponse,
	ApiQuery,
	ApiTags,
	ApiOperation,
	ApiResponse,
	ApiParam,
	ApiCreatedResponse,
	ApiSecurity,
} from '@nestjs/swagger';
import { UserEntity } from '@entities/user.entity';
import {
	CreateUserDto,
	CreateUserCommand,
	VerifyUserEmailCommand,
	UpdateUserPasswordCommand,
	UpdateUserPasswordDto,
} from '@modules/users';

@ApiTags('Auth')
@ApiSecurity('apiKey')
@Controller('auth')
export class AuthController {
	constructor(private readonly commandBus: CommandBus) {}

	/**
	 * User Registration
	 * @param createUserDto - The request body for user account creation
	 * @param lang - The detected language in user environment
	 * @returns  - The created user entity
	 */
	@Post('/user/signup')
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
	async createUser(
		@Body() createUserDto: CreateUserDto,
		@CurrentLanguage() lang?: string,
	): Promise<UserEntity> {
		const userData = {
			user: {
				...createUserDto,
			},
		};
		const command = new CreateUserCommand(userData, lang);
		return this.commandBus.execute(command);
	}

	@Post('/instructor/signup')
	@HttpCode(HttpStatus.CREATED)
	@ApiOperation({
		summary: 'Register a new instructor',
		description:
			'Creates both the user account and instructor profile in a single operation for self-service instructor onboarding.',
	})
	@ApiCreatedResponse({ description: 'Instructor account created successfully' })
	@ApiBadRequestResponse({ description: 'Invalid payload or validation error' })
	async createInstructorAccount(
		@Body() signupDto: InstructorSignupDto,
		@CurrentLanguage() lang?: string,
	): Promise<InstructorSignupResult> {
		return this.commandBus.execute(new InstructorSignupCommand(signupDto, lang));
	}

	/**
	 * User Login
	 * @param userAuthDto - The request body for user authentication
	 * @param lang - The detected language in user environment
	 * @returns - The login response containing user information and tokens
	 */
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
		@Req() req?: Request,
	): Promise<
		LoginResponse<IUser | IInstructor> | LoginErrorResponse | PasswordValidationErrorResponse
	> {
		const { email, password, role } = userAuthDto;

		// Capture connection metadata
		const forwardedFor = (req?.headers?.['x-forwarded-for'] as string) || '';
		const ip = forwardedFor.split(',')[0]?.trim() || (req?.ip as string) || undefined;
		const userAgent = (req?.headers?.['user-agent'] as string) || undefined;
		const deviceId = (req?.headers?.['x-device-id'] as string) || undefined;

		if (role === ExternalLoggableUserTypeEnum.USER) {
			return await this.commandBus.execute(
				new UserLogInCommand(email, password, lang, {
					ipAddress: ip,
					userAgent,
					deviceId,
				}),
			);
		}

		if (role === ExternalLoggableUserTypeEnum.INSTRUCTOR) {
			return await this.commandBus.execute(
				new InstructorLogInCommand(email, password, lang, {
					ipAddress: ip,
					userAgent,
					deviceId,
				}),
			);
		}

		throw new BadRequestException('Invalid role');
	}

	/**
	 * Verify User Email
	 * @param userId - The ID of the user to verify email for
	 * @param lang - The detected language in user environment
	 * @returns - A response indicating the result of the email verification
	 */
	@Post(':id/verify-email')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({ summary: 'Verify user email' })
	@ApiParam({
		name: 'id',
		description: 'User ID',
		type: 'string',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@ApiResponse({
		status: 200,
		description: 'Email verified successfully',
	})
	@ApiResponse({ status: 400, description: 'Email already verified' })
	@ApiResponse({ status: 404, description: 'User not found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async verifyUserEmail(
		@Param('id') userId: string,
		@CurrentLanguage() lang?: string,
	): Promise<{
		responseMessage: string;
		statusCode: number;
		userId: string;
	}> {
		const command = new VerifyUserEmailCommand(userId, lang);
		return this.commandBus.execute(command);
	}

	@Put(':id/password')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({ summary: 'Update user password' })
	@ApiParam({
		name: 'id',
		description: 'User ID',
		type: 'string',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@ApiResponse({
		status: 200,
		description: 'Password updated successfully',
	})
	@ApiResponse({
		status: 400,
		description: 'Bad request - validation failed',
	})
	@ApiResponse({ status: 404, description: 'User not found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async updateUserPassword(
		@Param('id') userId: string,
		@Body() updatePasswordDto: UpdateUserPasswordDto,
		@CurrentLanguage() lang?: string,
	): Promise<void> {
		const command = new UpdateUserPasswordCommand(userId, updatePasswordDto.newPassword, lang);
		return this.commandBus.execute(command);
	}

	@Post('refresh')
	async createRefreshToken(
		@Body() createRefreshTokenDto: CreateRefreshTokenDto,
	): Promise<CreateRefreshTokenResponse> {
		const { tokenToRefresh } = createRefreshTokenDto;
		return this.commandBus.execute(new CreateRefreshTokenCommand(tokenToRefresh));
	}
}
