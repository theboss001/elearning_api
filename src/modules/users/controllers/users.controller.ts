import {
	Controller,
	Post,
	Get,
	Put,
	Delete,
	Body,
	Param,
	Query,
	HttpCode,
	HttpStatus,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { CurrentLanguage } from 'src/decorators';
import { UserEntity } from '@entities/user.entity';
import {
	CreateUserCommand,
	UpdateUserCommand,
	DeleteUserCommand,
	VerifyUserEmailCommand,
	UpdateUserPasswordCommand,
} from '../commands';
import { CreateUserDto, UpdateUserDto, UpdateUserPasswordDto } from '../dto';
import {
	GetUserByIdQuery,
	GetUserByEmailQuery,
	GetUserByUserNameQuery,
	GetUserByEmailOrUserNameQuery,
	GetAllUsersQuery,
} from '../queries';

@ApiTags('Users - Core')
@Controller('users')
export class UsersController {
	constructor(
		private readonly commandBus: CommandBus,
		private readonly queryBus: QueryBus,
	) {}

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
	async createUser(
		@Body() createUserDto: CreateUserDto,
		@CurrentLanguage() lang?: string,
	): Promise<UserEntity> {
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

	@Put(':id')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({
		summary: 'Update user information',
		description: 'Updates user information by ID',
	})
	@ApiParam({
		name: 'id',
		description: 'User ID',
		type: 'string',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@ApiResponse({ status: 200, description: 'User updated successfully' })
	@ApiResponse({
		status: 400,
		description: 'Bad request - validation failed',
	})
	@ApiResponse({ status: 404, description: 'User not found' })
	@ApiResponse({
		status: 409,
		description: 'Conflict - email or username already exists',
	})
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async updateUser(
		@Param('id') userId: string,
		@Body() updateUserDto: UpdateUserDto,
		@CurrentLanguage() lang?: string,
	): Promise<UserEntity> {
		const updateData = {
			user: {
				...(updateUserDto.firstName && {
					firstName: updateUserDto.firstName,
				}),
				...(updateUserDto.lastName && {
					lastName: updateUserDto.lastName,
				}),
				...(updateUserDto.userName && {
					userName: updateUserDto.userName,
				}),
				...(updateUserDto.email && {
					email: updateUserDto.email,
				}),
				...(updateUserDto.dateOfBirth && {
					dateOfBirth: updateUserDto.dateOfBirth,
				}),
				...(updateUserDto.countryId && {
					countryId: updateUserDto.countryId,
				}),
				...(updateUserDto.schoolLevel && {
					schoolLevel: updateUserDto.schoolLevel,
				}),
				...(updateUserDto.profilePictureUrl && {
					profilePictureUrl: updateUserDto.profilePictureUrl,
				}),
				...(updateUserDto.bio && {
					bio: updateUserDto.bio,
				}),
				...(updateUserDto.phoneNumber && {
					phoneNumber: updateUserDto.phoneNumber,
				}),
				...(updateUserDto.preferredLanguage && {
					preferredLanguage: updateUserDto.preferredLanguage,
				}),
				...(updateUserDto.timezone && {
					timezone: updateUserDto.timezone,
				}),
			},
		};
		const command = new UpdateUserCommand(userId, updateData, lang);
		return this.commandBus.execute(command);
	}

	@Delete(':id')
	@HttpCode(HttpStatus.NO_CONTENT)
	@ApiOperation({ summary: 'Delete user' })
	@ApiParam({
		name: 'id',
		description: 'User ID',
		type: 'string',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@ApiResponse({ status: 204, description: 'User deleted successfully' })
	@ApiResponse({ status: 404, description: 'User not found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async deleteUser(@Param('id') userId: string, @CurrentLanguage() lang?: string): Promise<void> {
		const command = new DeleteUserCommand(userId, lang);
		return this.commandBus.execute(command);
	}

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

	@Get(':id')
	@ApiOperation({
		summary: 'Get user by ID',
		description: 'Retrieves a user by their unique identifier with optional relations',
	})
	@ApiParam({
		name: 'id',
		description: 'User ID',
		type: 'string',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@ApiQuery({
		name: 'includePassword',
		description: 'Include password in response (admin only)',
		type: 'boolean',
		required: false,
		example: false,
	})
	@ApiQuery({
		name: 'includeRelations',
		description: 'Include related entities (courses, certificates, etc.)',
		type: 'boolean',
		required: false,
		example: false,
	})
	@ApiResponse({ status: 200, description: 'User found' })
	@ApiResponse({ status: 404, description: 'User not found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getUserById(
		@Param('id') userId: string,
		@Query('includePassword') includePassword?: boolean,
		@Query('includeRelations') includeRelations?: boolean,
		@CurrentLanguage() lang?: string,
	): Promise<UserEntity | null> {
		const options = {
			...(includeRelations && {
				relations: ['courses', 'certificates', 'orders', 'quizResponses', 'country'],
			}),
		};
		const query = new GetUserByIdQuery(userId, options, lang);
		return this.queryBus.execute(query);
	}

	@Get('by-email/:email')
	@ApiOperation({ summary: 'Get user by email' })
	@ApiParam({
		name: 'email',
		description: 'User email',
		type: 'string',
		example: 'user@example.com',
	})
	@ApiResponse({ status: 200, description: 'User found' })
	@ApiResponse({ status: 404, description: 'User not found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getUserByEmail(
		@Param('email') email: string,
		@Query('includePassword') includePassword?: boolean,
		@CurrentLanguage() lang?: string,
	): Promise<UserEntity | null> {
		const query = new GetUserByEmailQuery(email, includePassword, lang);
		return this.queryBus.execute(query);
	}

	@Get('by-username/:username')
	@ApiOperation({ summary: 'Get user by username' })
	@ApiParam({
		name: 'username',
		description: 'Username',
		type: 'string',
		example: 'john_doe',
	})
	@ApiResponse({ status: 200, description: 'User found' })
	@ApiResponse({ status: 404, description: 'User not found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getUserByUsername(
		@Param('username') username: string,
		@CurrentLanguage() lang?: string,
	): Promise<UserEntity | null> {
		const query = new GetUserByUserNameQuery(username, lang);
		return this.queryBus.execute(query);
	}

	@Get('by-identifier/:identifier')
	@ApiOperation({ summary: 'Get user by email or username' })
	@ApiParam({
		name: 'identifier',
		description: 'Email or username',
		type: 'string',
	})
	@ApiResponse({ status: 200, description: 'User found' })
	@ApiResponse({ status: 404, description: 'User not found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getUserByEmailOrUsername(
		@Param('identifier') identifier: string,
		@CurrentLanguage() lang?: string,
	): Promise<UserEntity | null> {
		const query = new GetUserByEmailOrUserNameQuery(identifier, lang);
		return this.queryBus.execute(query);
	}

	@Get()
	@ApiOperation({ summary: 'Get all users' })
	@ApiResponse({ status: 200, description: 'Users found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getAllUsers(
		@Query() options?: Record<string, unknown>,
		@CurrentLanguage() lang?: string,
	): Promise<UserEntity[]> {
		const query = new GetAllUsersQuery(options, lang);
		return this.queryBus.execute(query);
	}
}
