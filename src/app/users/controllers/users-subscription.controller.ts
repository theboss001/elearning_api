import { UserEntity } from '@entities/user.entity';
import { SubscriptionStatusEnum } from '@enums/entities-enums';
import { Controller, Put, HttpCode, HttpStatus, Param, Body, Get, UseGuards } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { CurrentAuth, CurrentLanguage } from 'src/common/decorators';
import { UpdateUserSubscriptionCommand, UpdateUserLearningStatsCommand } from '../commands';
import { UpdateUserSubscriptionDto, UpdateUserLearningStatsDto } from '../dto';
import { GetUsersBySubscriptionStatusQuery, GetUserLearningProgressQuery } from '../queries';
import { LearningProgress } from '@repositories/user-repository/user-repository.interface';
import { AdminGuard } from '@common/guards/admin.guard';
import { RolesGuard, AppRole } from '@common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { AuthContext } from '@interfaces/auth';

@ApiTags('Users - Subscription & Learning')
@UseGuards(AdminGuard, RolesGuard)
@Roles(AppRole.ADMIN)
@Controller('users/subscription')
export class UsersSubscriptionController {
	constructor(
		private readonly commandBus: CommandBus,
		private readonly queryBus: QueryBus,
	) {}

	@Put(':id')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({ summary: 'Update user subscription' })
	@ApiParam({ name: 'id', description: 'User ID', type: 'string' })
	@ApiResponse({
		status: 200,
		description: 'Subscription updated successfully',
	})
	@ApiResponse({
		status: 400,
		description: 'Bad request - validation failed',
	})
	@ApiResponse({ status: 404, description: 'User not found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async updateUserSubscription(
		@Param('id') userId: string,
		@Body() updateSubscriptionDto: UpdateUserSubscriptionDto,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity> {
		const command = new UpdateUserSubscriptionCommand({
			userId,
			planId: updateSubscriptionDto.planId,
			status: updateSubscriptionDto.status,
			startDate: updateSubscriptionDto.startDate,
			endDate: updateSubscriptionDto.endDate,
			lang,
			authContext: auth,
		});
		return this.commandBus.execute(command);
	}

	@Put(':id/learning-stats')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({ summary: 'Update user learning statistics' })
	@ApiParam({ name: 'id', description: 'User ID', type: 'string' })
	@ApiResponse({
		status: 200,
		description: 'Learning stats updated successfully',
	})
	@ApiResponse({
		status: 400,
		description: 'Bad request - validation failed',
	})
	@ApiResponse({ status: 404, description: 'User not found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async updateUserLearningStats(
		@Param('id') userId: string,
		@Body() updateStatsDto: UpdateUserLearningStatsDto,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity> {
		const command = new UpdateUserLearningStatsCommand({
			userId,
			stats: updateStatsDto.stats,
			lang,
			authContext: auth,
		});
		return this.commandBus.execute(command);
	}

	@Get('by-status/:status')
	@ApiOperation({ summary: 'Get users by subscription status' })
	@ApiParam({
		name: 'status',
		description: 'Subscription status',
		type: 'string',
	})
	@ApiResponse({ status: 200, description: 'Users found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getUsersBySubscriptionStatus(
		@Param('status') status: string,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<UserEntity[]> {
		const query = new GetUsersBySubscriptionStatusQuery(
			status as SubscriptionStatusEnum,
			lang,
			auth,
		);
		return this.queryBus.execute(query);
	}

	@Get(':id/learning-progress')
	@ApiOperation({ summary: 'Get user learning progress' })
	@ApiParam({ name: 'id', description: 'User ID', type: 'string' })
	@ApiResponse({ status: 200, description: 'Learning progress data' })
	@ApiResponse({ status: 404, description: 'User not found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getUserLearningProgress(
		@Param('id') userId: string,
		@CurrentLanguage() lang?: string,
		@CurrentAuth() auth?: AuthContext,
	): Promise<LearningProgress> {
		const query = new GetUserLearningProgressQuery(userId, lang, auth);
		return this.queryBus.execute(query);
	}
}
