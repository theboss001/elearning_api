import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { CurrentAuth, CurrentLanguage } from 'src/common/decorators';
import { UserEntity } from '@entities/user.entity';
import { UserActivationStatusEnum, SchoolLevelEnum } from '@enums/entities-enums';
import {
	SearchUsersQuery,
	GetUsersByCountryQuery,
	GetUsersByStatusQuery,
	GetUsersBySchoolLevelQuery,
	GetActiveUsersQuery,
	GetInactiveUsersQuery,
	GetLeaderboardQuery,
	GetTopPerformersQuery,
} from '../queries';
import { AdminGuard } from '@common/guards/admin.guard';
import { RolesGuard, AppRole } from '@common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { AuthContext } from '@interfaces/auth';

@ApiTags('Users - Search & Filters')
@UseGuards(AdminGuard, RolesGuard)
@Roles(AppRole.ADMIN)
@Controller('users/search')
export class UsersSearchController {
	constructor(private readonly queryBus: QueryBus) {}

	@Get()
	@ApiOperation({
		summary: 'Search users',
		description: 'Search users by name, email, or username with pagination options',
	})
	@ApiQuery({
		name: 'searchTerm',
		description: 'Search term (minimum 2 characters)',
		type: 'string',
		example: 'john',
	})
	@ApiQuery({
		name: 'limit',
		description: 'Maximum number of results',
		type: 'number',
		required: false,
		example: 10,
	})
	@ApiQuery({
		name: 'offset',
		description: 'Number of results to skip',
		type: 'number',
		required: false,
		example: 0,
	})
	@ApiQuery({
		name: 'fields',
		description: 'Fields to search in (comma-separated)',
		type: 'string',
		required: false,
		example: 'firstName,lastName,email',
	})
	@ApiResponse({ status: 200, description: 'Users found' })
	@ApiResponse({
		status: 400,
		description: 'Bad request - search term too short',
	})
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async searchUsers(
		@Query('searchTerm') searchTerm: string,
		@Query('limit') limit?: number,
		@Query('offset') offset?: number,
		@Query('fields') fields?: string,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity[]> {
		const options = {
			...(limit && { limit }),
			...(offset && { offset }),
			...(fields && { fields: fields.split(',') }),
		};
		const query = new SearchUsersQuery(searchTerm, options, lang, auth);
		return this.queryBus.execute(query);
	}

	@Get('by-country/:countryCode')
	@ApiOperation({ summary: 'Get users by country' })
	@ApiParam({
		name: 'countryCode',
		description: 'Country code',
		type: 'string',
	})
	@ApiResponse({ status: 200, description: 'Users found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getUsersByCountry(
		@Param('countryCode') countryCode: string,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity[]> {
		const query = new GetUsersByCountryQuery(countryCode, lang, auth);
		return this.queryBus.execute(query);
	}

	@Get('by-status/:status')
	@ApiOperation({ summary: 'Get users by status' })
	@ApiParam({
		name: 'status',
		description: 'User status',
		type: 'string',
	})
	@ApiResponse({ status: 200, description: 'Users found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getUsersByStatus(
		@Param('status') status: string,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity[]> {
		const query = new GetUsersByStatusQuery(status as UserActivationStatusEnum, lang, auth);
		return this.queryBus.execute(query);
	}

	@Get('by-school-level/:schoolLevel')
	@ApiOperation({ summary: 'Get users by school level' })
	@ApiParam({
		name: 'schoolLevel',
		description: 'School level',
		type: 'string',
	})
	@ApiResponse({ status: 200, description: 'Users found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getUsersBySchoolLevel(
		@Param('schoolLevel') schoolLevel: string,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity[]> {
		const query = new GetUsersBySchoolLevelQuery(schoolLevel as SchoolLevelEnum, lang, auth);
		return this.queryBus.execute(query);
	}

	@Get('active')
	@ApiOperation({ summary: 'Get active users' })
	@ApiQuery({
		name: 'days',
		description: 'Number of days',
		type: 'number',
	})
	@ApiResponse({ status: 200, description: 'Active users found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getActiveUsers(
		@Query('days') days: number,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity[]> {
		const query = new GetActiveUsersQuery(days, lang, auth);
		return this.queryBus.execute(query);
	}

	@Get('inactive')
	@ApiOperation({ summary: 'Get inactive users' })
	@ApiQuery({
		name: 'daysSinceLastActive',
		description: 'Days since last active',
		type: 'number',
	})
	@ApiResponse({ status: 200, description: 'Inactive users found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getInactiveUsers(
		@Query('daysSinceLastActive') daysSinceLastActive: number,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity[]> {
		const query = new GetInactiveUsersQuery(daysSinceLastActive, lang, auth);
		return this.queryBus.execute(query);
	}

	@Get('leaderboard')
	@ApiOperation({ summary: 'Get leaderboard' })
	@ApiQuery({
		name: 'limit',
		description: 'Limit number of results',
		type: 'number',
		required: false,
	})
	@ApiResponse({ status: 200, description: 'Leaderboard data' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getLeaderboard(
		@Query('limit') limit?: number,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity[]> {
		const query = new GetLeaderboardQuery(limit, lang, auth);
		return this.queryBus.execute(query);
	}

	@Get('top-performers')
	@ApiOperation({ summary: 'Get top performers' })
	@ApiQuery({
		name: 'limit',
		description: 'Limit number of results',
		type: 'number',
		required: false,
	})
	@ApiResponse({ status: 200, description: 'Top performers data' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getTopPerformers(
		@Query('limit') limit?: number,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity[]> {
		const query = new GetTopPerformersQuery(limit, lang, auth);
		return this.queryBus.execute(query);
	}
}
