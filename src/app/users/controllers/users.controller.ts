import {
	Controller,
	Get,
	Put,
	Delete,
	Body,
	Param,
	Query,
	HttpCode,
	HttpStatus,
	UseGuards,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { CurrentAuth, CurrentLanguage } from 'src/common/decorators';
import { UserEntity } from '@entities/user.entity';
import { UpdateUserCommand, DeleteUserCommand } from '../commands';
import { UpdateUserRequestDto } from '../dto';
import {
	GetUserByIdQuery,
	GetUserByEmailQuery,
	GetUserByUserNameQuery,
	GetUserByEmailOrUserNameQuery,
	GetAllUsersQuery,
} from '../queries';
import { AdminGuard } from '@common/guards/admin.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard, AppRole } from '@common/guards/roles.guard';
import { AuthContext } from '@interfaces/auth';

@ApiTags('Users - Core')
@UseGuards(AdminGuard, RolesGuard)
@Roles(AppRole.ADMIN)
@Controller('users')
export class UsersController {
	constructor(
		private readonly commandBus: CommandBus,
		private readonly queryBus: QueryBus,
	) {}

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
		@Body() body: UpdateUserRequestDto,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity> {
		const command = new UpdateUserCommand({
			userId,
			updateData: body,
			lang,
			authContext: auth,
		});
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
	async deleteUser(
		@Param('id') userId: string,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<void> {
		const command = new DeleteUserCommand({
			userId,
			lang,
			authContext: auth,
		});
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
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity | null> {
		const options = {
			...(includeRelations && {
				relations: ['courses', 'certificates', 'orders', 'quizResponses', 'country'],
			}),
		};
		const query = new GetUserByIdQuery(userId, options, lang, auth);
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
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity | null> {
		const query = new GetUserByEmailQuery(email, includePassword, lang, auth);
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
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity | null> {
		const query = new GetUserByUserNameQuery(username, lang, auth);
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
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity | null> {
		const query = new GetUserByEmailOrUserNameQuery(identifier, lang, auth);
		return this.queryBus.execute(query);
	}

	@Get()
	@ApiOperation({ summary: 'Get all users' })
	@ApiResponse({ status: 200, description: 'Users found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getAllUsers(
		@Query() options?: Record<string, unknown>,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity[]> {
		const query = new GetAllUsersQuery(options, lang, auth);
		return this.queryBus.execute(query);
	}
}
