import { UserEntity } from '@entities/user.entity';
import { Controller, Put, HttpCode, HttpStatus, Param, Body, Get, UseGuards } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { CurrentAuth, CurrentLanguage } from 'src/common/decorators';
import {
	UpdateUserProfileCommand,
	UpdateUserStatusCommand,
	BulkUpdateUsersCommand,
} from '../commands';
import { UpdateUserProfileDto, UpdateUserStatusDto, BulkUpdateUsersDto } from '../dto';
import {
	GetUserWithAllRelationsQuery,
	GetUserWithCertificatesQuery,
	GetUserWithCoursesQuery,
} from '../queries';
import { AdminGuard } from '@common/guards/admin.guard';
import { RolesGuard, AppRole } from '@common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { AuthContext } from '@interfaces/auth';

@ApiTags('Users - Profile Management')
@UseGuards(AdminGuard, RolesGuard)
@Roles(AppRole.ADMIN)
@Controller('users/profile')
export class UsersProfileController {
	constructor(
		private readonly commandBus: CommandBus,
		private readonly queryBus: QueryBus,
	) {}

	@Put(':id')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({ summary: 'Update user profile' })
	@ApiParam({ name: 'id', description: 'User ID', type: 'string' })
	@ApiResponse({
		status: 200,
		description: 'Profile updated successfully',
	})
	@ApiResponse({
		status: 400,
		description: 'Bad request - validation failed',
	})
	@ApiResponse({ status: 404, description: 'User not found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async updateUserProfile(
		@Param('id') userId: string,
		@Body() updateProfileDto: UpdateUserProfileDto,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity> {
		const command = new UpdateUserProfileCommand({
			userId,
			profileData: updateProfileDto.profileData,
			lang,
			authContext: auth,
		});
		return this.commandBus.execute(command);
	}

	@Put(':id/status')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({ summary: 'Update user status' })
	@ApiParam({ name: 'id', description: 'User ID', type: 'string' })
	@ApiResponse({
		status: 200,
		description: 'Status updated successfully',
	})
	@ApiResponse({
		status: 400,
		description: 'Bad request - validation failed',
	})
	@ApiResponse({ status: 404, description: 'User not found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async updateUserStatus(
		@Param('id') userId: string,
		@Body() updateStatusDto: UpdateUserStatusDto,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity> {
		const command = new UpdateUserStatusCommand({
			userId,
			status: updateStatusDto.status,
			lang,
			authContext: auth,
		});
		return this.commandBus.execute(command);
	}

	@Put('bulk-update')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({ summary: 'Bulk update users' })
	@ApiResponse({ status: 200, description: 'Users updated successfully' })
	@ApiResponse({
		status: 400,
		description: 'Bad request - validation failed',
	})
	@ApiResponse({
		status: 404,
		description: 'One or more users not found',
	})
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async bulkUpdateUsers(
		@Body() bulkUpdateDto: BulkUpdateUsersDto,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity[]> {
		const command = new BulkUpdateUsersCommand({
			userIds: bulkUpdateDto.userIds,
			updateData: bulkUpdateDto.updateData,
			lang,
			authContext: auth,
		});
		return this.commandBus.execute(command);
	}

	@Get(':id/with-relations')
	@ApiOperation({ summary: 'Get user with all relations' })
	@ApiParam({ name: 'id', description: 'User ID', type: 'string' })
	@ApiResponse({ status: 200, description: 'User with relations found' })
	@ApiResponse({ status: 404, description: 'User not found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getUserWithAllRelations(
		@Param('id') userId: string,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity | null> {
		const query = new GetUserWithAllRelationsQuery(userId, lang, auth);
		return this.queryBus.execute(query);
	}

	@Get(':id/with-certificates')
	@ApiOperation({ summary: 'Get user with certificates' })
	@ApiParam({ name: 'id', description: 'User ID', type: 'string' })
	@ApiResponse({
		status: 200,
		description: 'User with certificates found',
	})
	@ApiResponse({ status: 404, description: 'User not found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getUserWithCertificates(
		@Param('id') userId: string,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity | null> {
		const query = new GetUserWithCertificatesQuery(userId, lang, auth);
		return this.queryBus.execute(query);
	}

	@Get(':id/with-courses')
	@ApiOperation({ summary: 'Get user with courses' })
	@ApiParam({ name: 'id', description: 'User ID', type: 'string' })
	@ApiResponse({ status: 200, description: 'User with courses found' })
	@ApiResponse({ status: 404, description: 'User not found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getUserWithCourses(
		@Param('id') userId: string,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity | null> {
		const query = new GetUserWithCoursesQuery(userId, lang, auth);
		return this.queryBus.execute(query);
	}
}
