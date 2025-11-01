import { Controller, Get, Param, Query } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiParam } from '@nestjs/swagger';
import { CurrentLanguage } from 'src/decorators';
import {
	GetUserDemographicsQuery,
	GetUserConversionStatsQuery,
	GetUserRetentionStatsQuery,
	GetUserEngagementStatsQuery,
	GetUserGrowthStatsQuery,
	GetUserReferralStatsQuery,
} from '../queries';
import {
	DemographicsStats,
	ConversionStats,
	RetentionStats,
	EngagementStats,
	GrowthStats,
	ReferralStats,
} from '@repositories/user-repository/user-repository.interface';

@ApiTags('Users - Analytics')
@Controller('users/analytics')
export class UsersAnalyticsController {
	constructor(private readonly queryBus: QueryBus) {}

	@Get('demographics')
	@ApiOperation({ summary: 'Get user demographics' })
	@ApiResponse({ status: 200, description: 'Demographics data' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getUserDemographics(@CurrentLanguage() lang?: string): Promise<DemographicsStats> {
		const query = new GetUserDemographicsQuery(lang);
		return this.queryBus.execute(query);
	}

	@Get('conversion-stats')
	@ApiOperation({ summary: 'Get user conversion statistics' })
	@ApiResponse({ status: 200, description: 'Conversion statistics' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getUserConversionStats(@CurrentLanguage() lang?: string): Promise<ConversionStats> {
		const query = new GetUserConversionStatsQuery(lang);
		return this.queryBus.execute(query);
	}

	@Get('retention-stats')
	@ApiOperation({ summary: 'Get user retention statistics' })
	@ApiResponse({ status: 200, description: 'Retention statistics' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getUserRetentionStats(@CurrentLanguage() lang?: string): Promise<RetentionStats> {
		const query = new GetUserRetentionStatsQuery(lang);
		return this.queryBus.execute(query);
	}

	@Get('engagement-stats')
	@ApiOperation({ summary: 'Get user engagement statistics' })
	@ApiResponse({ status: 200, description: 'Engagement statistics' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getUserEngagementStats(@CurrentLanguage() lang?: string): Promise<EngagementStats> {
		const query = new GetUserEngagementStatsQuery(lang);
		return this.queryBus.execute(query);
	}

	@Get('growth-stats')
	@ApiOperation({ summary: 'Get user growth statistics' })
	@ApiQuery({
		name: 'startDate',
		description: 'Start date',
		type: 'string',
	})
	@ApiQuery({ name: 'endDate', description: 'End date', type: 'string' })
	@ApiResponse({ status: 200, description: 'Growth statistics' })
	@ApiResponse({
		status: 400,
		description: 'Bad request - missing dates',
	})
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getUserGrowthStats(
		@Query('startDate') startDate: string,
		@Query('endDate') endDate: string,
		@CurrentLanguage() lang?: string,
	): Promise<GrowthStats> {
		const query = new GetUserGrowthStatsQuery(
			new Date(startDate),
			new Date(endDate),
			lang,
		);
		return this.queryBus.execute(query);
	}

	@Get(':id/referral-stats')
	@ApiOperation({ summary: 'Get user referral statistics' })
	@ApiParam({ name: 'id', description: 'User ID', type: 'string' })
	@ApiResponse({ status: 200, description: 'Referral statistics' })
	@ApiResponse({ status: 404, description: 'User not found' })
	@ApiResponse({ status: 500, description: 'Internal server error' })
	async getUserReferralStats(
		@Param('id') userId: string,
		@CurrentLanguage() lang?: string,
	): Promise<ReferralStats> {
		const query = new GetUserReferralStatsQuery(userId, lang);
		return this.queryBus.execute(query);
	}
}
