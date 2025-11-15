import {
	Controller,
	Get,
	Param,
	Query,
	DefaultValuePipe,
	ParseIntPipe,
	UseGuards,
} from '@nestjs/common';
import {
	ApiBadRequestResponse,
	ApiOkResponse,
	ApiOperation,
	ApiParam,
	ApiQuery,
	ApiTags,
	ApiSecurity,
} from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import { Public, CurrentLanguage, RequireServiceType } from 'src/decorators';
import {
	InstructorPaginatedResponseDto,
	InstructorResponseDto,
	InstructorFullProfileDto,
	InstructorQueryDto,
} from '@modules/instructors/dto';
import {
	GetAllInstructorsQuery,
	GetInstructorByCodeQuery,
	GetInstructorByIdQuery,
	GetInstructorFullProfileQuery,
	GetFeaturedInstructorsQuery,
	GetTopRatedInstructorsQuery,
	SearchInstructorsQuery,
	GetInstructorsByCountryQuery,
	GetInstructorsByLanguageQuery,
	GetInstructorsByBadgeQuery,
	GetInstructorsByExpertiseQuery,
} from '@modules/instructors/queries';
import { ApiKeyGuard } from '@guards/api-key.guard';
import { ServiceType } from '@entities/api-key.entity';

@ApiTags('instructors - browse')
@Controller('instructors/browse')
export class InstructorsBrowseController {
	constructor(private readonly queryBus: QueryBus) {}

	@UseGuards(ApiKeyGuard)
	@RequireServiceType(ServiceType.INTERNAL_SERVICE, ServiceType.AI_AGENT)
	@ApiSecurity('apiKey')
	@Get()
	@ApiOperation({
		summary: 'Get all instructors',
		description: 'Retrieves the list of all instructors with optional filtering and pagination',
	})
	@ApiOkResponse({
		description: 'Instructors list retrieved successfully',
		type: InstructorPaginatedResponseDto,
	})
	@ApiBadRequestResponse({ description: 'Invalid query parameters' })
	@ApiQuery({ name: 'page', required: false, description: 'Page number', example: 1 })
	@ApiQuery({ name: 'limit', required: false, description: 'Items per page', example: 10 })
	@ApiQuery({
		name: 'status',
		required: false,
		description: 'Filter by status',
		example: 'active',
	})
	@ApiQuery({
		name: 'verificationStatus',
		required: false,
		description: 'Filter by verification status',
		example: 'verified',
	})
	@ApiQuery({
		name: 'availabilityStatus',
		required: false,
		description: 'Filter by availability status',
		example: 'available',
	})
	@ApiQuery({
		name: 'minRating',
		required: false,
		description: 'Minimum average rating',
		example: 4,
	})
	@ApiSecurity('apiKey')
	@UseGuards(ApiKeyGuard)
	@RequireServiceType(ServiceType.INTERNAL_SERVICE)
	async getAllInstructors(@Query() query: InstructorQueryDto, @CurrentLanguage() lang: string) {
		const { page, limit, orderBy, orderDirection, ...filters } = query;
		const pagination = { page, limit, orderBy, orderDirection };
		return this.queryBus.execute(new GetAllInstructorsQuery(filters, pagination, lang));
	}

	@Public()
	@Get('search')
	@ApiOperation({
		summary: 'Search instructors',
		description:
			'Search instructors by name, bio, expertise area, or title with result limitation',
	})
	@ApiQuery({ name: 'q', description: 'Search term', example: 'John Doe', required: true })
	@ApiQuery({
		name: 'limit',
		description: 'Maximum number of results',
		example: 10,
		required: false,
	})
	@ApiOkResponse({
		description: 'Search results retrieved successfully',
		type: [InstructorResponseDto],
	})
	@ApiBadRequestResponse({ description: 'Missing or invalid search term' })
	async searchInstructors(
		@Query('q') searchTerm: string,
		@Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
		@CurrentLanguage() lang?: string,
	) {
		return this.queryBus.execute(new SearchInstructorsQuery(searchTerm, limit, lang));
	}

	@ApiSecurity('apiKey')
	@UseGuards(ApiKeyGuard)
	@RequireServiceType(ServiceType.INTERNAL_SERVICE)
	@Get('featured')
	@ApiOperation({
		summary: 'Get featured instructors',
		description: 'Retrieves featured instructors with an optional limit',
	})
	@ApiOkResponse({
		description: 'Featured instructors retrieved successfully',
		type: [InstructorResponseDto],
	})
	@ApiQuery({
		name: 'limit',
		description: 'Maximum number of results',
		example: 10,
		required: false,
	})
	async getFeaturedInstructors(
		@Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
		@CurrentLanguage() lang: string,
	) {
		return this.queryBus.execute(new GetFeaturedInstructorsQuery(undefined, { limit }, lang));
	}

	@ApiSecurity('apiKey')
	@UseGuards(ApiKeyGuard)
	@RequireServiceType(ServiceType.INTERNAL_SERVICE)
	@Get('top-rated')
	@ApiOperation({
		summary: 'Get top-rated instructors',
		description: 'Retrieves instructors with the highest average ratings',
	})
	@ApiOkResponse({
		description: 'Top-rated instructors retrieved successfully',
		type: [InstructorResponseDto],
	})
	@ApiQuery({
		name: 'limit',
		description: 'Maximum number of results',
		example: 10,
		required: false,
	})
	async getTopRatedInstructors(
		@Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
		@CurrentLanguage() lang: string,
	) {
		return this.queryBus.execute(new GetTopRatedInstructorsQuery(undefined, { limit }, lang));
	}

	@ApiSecurity('apiKey')
	@UseGuards(ApiKeyGuard)
	@RequireServiceType(ServiceType.INTERNAL_SERVICE)
	@Get('country/:countryId')
	@ApiOperation({
		summary: 'Get instructors by country',
		description: 'Retrieves all instructors from a specific country with pagination',
	})
	@ApiParam({
		name: 'countryId',
		description: 'Country UUID',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@ApiOkResponse({
		description: 'Instructors retrieved successfully',
		type: InstructorPaginatedResponseDto,
	})
	@ApiQuery({ name: 'page', required: false, description: 'Page number', example: 1 })
	@ApiQuery({
		name: 'limit',
		required: false,
		description: 'Number of items per page',
		example: 10,
	})
	async getInstructorsByCountry(
		@Param('countryId') countryId: string,
		@Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
		@Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
	) {
		const pagination = { page, limit };
		return this.queryBus.execute(
			new GetInstructorsByCountryQuery(countryId, undefined, pagination),
		);
	}

	@ApiSecurity('apiKey')
	@UseGuards(ApiKeyGuard)
	@RequireServiceType(ServiceType.INTERNAL_SERVICE)
	@Get('language/:languageId')
	@ApiOperation({
		summary: 'Get instructors by language',
		description: 'Retrieves instructors who teach in a specific language',
	})
	@ApiParam({
		name: 'languageId',
		description: 'Language UUID',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@ApiOkResponse({ description: 'Instructors retrieved successfully' })
	@ApiQuery({ name: 'page', required: false, description: 'Page number', example: 1 })
	@ApiQuery({
		name: 'limit',
		required: false,
		description: 'Number of items per page',
		example: 10,
	})
	async getInstructorsByLanguage(
		@Param('languageId') languageId: string,
		@Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
		@Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
		@CurrentLanguage() lang?: string,
	) {
		const pagination = { page, limit };
		return this.queryBus.execute(
			new GetInstructorsByLanguageQuery(languageId, pagination, lang),
		);
	}

	@ApiSecurity('apiKey')
	@UseGuards(ApiKeyGuard)
	@RequireServiceType(ServiceType.INTERNAL_SERVICE)
	@Get('badge/:badgeId')
	@ApiOperation({
		summary: 'Get instructors by badge',
		description: 'Retrieves instructors who have earned a specific badge',
	})
	@ApiParam({
		name: 'badgeId',
		description: 'Badge UUID',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@ApiOkResponse({ description: 'Instructors retrieved successfully' })
	async getInstructorsByBadge(
		@Param('badgeId') badgeId: string,
		@CurrentLanguage() lang?: string,
	) {
		return this.queryBus.execute(new GetInstructorsByBadgeQuery(badgeId, lang));
	}

	@ApiSecurity('apiKey')
	@UseGuards(ApiKeyGuard)
	@RequireServiceType(ServiceType.INTERNAL_SERVICE)
	@Get('expertise/:area')
	@ApiOperation({
		summary: 'Get instructors by expertise',
		description: 'Retrieves instructors with a specific expertise area',
	})
	@ApiParam({ name: 'area', description: 'Expertise area', example: 'Web Development' })
	@ApiOkResponse({ description: 'Instructors retrieved successfully' })
	async getInstructorsByExpertise(@Param('area') area: string, @CurrentLanguage() lang?: string) {
		return this.queryBus.execute(new GetInstructorsByExpertiseQuery(area, lang));
	}

	@ApiSecurity('apiKey')
	@UseGuards(ApiKeyGuard)
	@RequireServiceType(ServiceType.INTERNAL_SERVICE)
	@Get(':code/full-profile')
	@ApiOperation({
		summary: 'Get instructor with full profile',
		description: 'Retrieves a specific instructor with all related data using their code',
	})
	@ApiParam({ name: 'code', description: 'Instructor code', example: 'INST-2024-001' })
	@ApiOkResponse({
		description: 'Instructor with full profile retrieved successfully',
		type: InstructorFullProfileDto,
	})
	async getInstructorFullProfile(@Param('code') code: string, @CurrentLanguage() lang?: string) {
		return this.queryBus.execute(new GetInstructorFullProfileQuery(code, lang));
	}

	@ApiSecurity('apiKey')
	@UseGuards(ApiKeyGuard)
	@RequireServiceType(ServiceType.INTERNAL_SERVICE)
	@Get('code/:code')
	@ApiOperation({
		summary: 'Get instructor by code',
		description: 'Retrieves details of a specific instructor using their unique code',
	})
	@ApiParam({ name: 'code', description: 'Instructor code', example: 'INST-2024-001' })
	@ApiOkResponse({
		description: 'Instructor retrieved successfully',
		type: InstructorResponseDto,
	})
	async getInstructorByCode(@Param('code') code: string, @CurrentLanguage() lang?: string) {
		return this.queryBus.execute(new GetInstructorByCodeQuery(code, lang));
	}

	@ApiSecurity('apiKey')
	@UseGuards(ApiKeyGuard)
	@RequireServiceType(ServiceType.INTERNAL_SERVICE)
	@Get(':id')
	@ApiOperation({
		summary: 'Get instructor by ID',
		description: 'Retrieves details of a specific instructor using their UUID',
	})
	@ApiParam({
		name: 'id',
		description: 'Instructor UUID',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@ApiOkResponse({
		description: 'Instructor retrieved successfully',
		type: InstructorResponseDto,
	})
	async getInstructorById(@Param('id') id: string, @CurrentLanguage() lang?: string) {
		return this.queryBus.execute(new GetInstructorByIdQuery(id, lang));
	}
}
