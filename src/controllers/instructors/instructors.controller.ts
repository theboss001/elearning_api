import { Controller, Get, Post, Put, Param, Query, Body, DefaultValuePipe, ParseIntPipe, HttpCode, HttpStatus } from '@nestjs/common';
import {
	ApiTags,
	ApiOperation,
	ApiParam,
	ApiQuery,
	ApiBadRequestResponse,
	ApiNotFoundResponse,
	ApiOkResponse,
	ApiCreatedResponse,
	ApiConflictResponse,
} from '@nestjs/swagger';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CurrentLanguage } from '../../decorators';
import {
	InstructorResponseDto,
	InstructorPaginatedResponseDto,
	InstructorStatisticsDto,
	InstructorFullProfileDto,
	InstructorQueryDto,
	CreateInstructorDto,
	UpdateInstructorDto,
} from '@modules/instructors/dto';
import {
	GetAllInstructorsQuery,
	GetInstructorByCodeQuery,
	GetInstructorByIdQuery,
	GetInstructorFullProfileQuery,
	GetFeaturedInstructorsQuery,
	GetTopRatedInstructorsQuery,
	SearchInstructorsQuery,
	GetInstructorStatisticsQuery,
	GetInstructorsByCountryQuery,
	GetPendingVerificationInstructorsQuery,
} from '@modules/instructors/queries';
import { CreateInstructorCommand, UpdateInstructorCommand } from '@modules/instructors/commands';

@ApiTags('instructors')
@Controller('instructors')
export class InstructorsController {
	constructor(
		private readonly queryBus: QueryBus,
		private readonly commandBus: CommandBus,
	) {}

	/**
	 * Get all instructors with optional filtering and pagination
	 * GET /instructors?page=1&limit=10&status=active&minRating=4.0
	 */
	@Get()
	@ApiOperation({
		summary: 'Get all instructors',
		description: 'Retrieves the list of all instructors with optional filtering and pagination',
	})
	@ApiOkResponse({
		description: 'Instructors list retrieved successfully',
		type: InstructorPaginatedResponseDto,
	})
	@ApiBadRequestResponse({
		description: 'Invalid query parameters',
	})
	@ApiQuery({
		name: 'page',
		required: false,
		description: 'Page number',
		example: 1,
	})
	@ApiQuery({
		name: 'limit',
		required: false,
		description: 'Number of items per page',
		example: 10,
	})
	@ApiQuery({
		name: 'status',
		required: false,
		description: 'Filter by instructor status',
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
		example: 'active',
	})
	@ApiQuery({
		name: 'minRating',
		required: false,
		description: 'Minimum average rating',
		example: 4.0,
	})
	async getAllInstructors(@Query() query: InstructorQueryDto, @CurrentLanguage() lang: string) {
		// Separate filters and pagination from the combined query
		const { page, limit, orderBy, orderDirection, ...filters } = query;
		const pagination = { page, limit, orderBy, orderDirection };

		return await this.queryBus.execute(new GetAllInstructorsQuery(filters, pagination, lang));
	}

	/**
	 * Search instructors by name, bio, or expertise
	 * GET /instructors/search?q=John&limit=5
	 */
	@Get('search')
	@ApiOperation({
		summary: 'Search instructors',
		description: 'Search instructors by name, bio, expertise area, or title with result limitation',
	})
	@ApiQuery({
		name: 'q',
		description: 'Search term',
		example: 'John Doe',
		required: true,
	})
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
	@ApiBadRequestResponse({
		description: 'Missing or invalid search term',
	})
	async searchInstructors(
		@Query('q') searchTerm: string,
		@Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
		@CurrentLanguage() lang?: string,
	) {
		if (!searchTerm) {
			return { error: 'Search term is required' };
		}
		return await this.queryBus.execute(new SearchInstructorsQuery(searchTerm, limit, lang));
	}

	/**
	 * Get featured instructors
	 * GET /instructors/featured?limit=10
	 */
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
	async getFeaturedInstructors(@Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number, @CurrentLanguage() lang: string) {
		return await this.queryBus.execute(new GetFeaturedInstructorsQuery(undefined, { limit }, lang));
	}

	/**
	 * Get top-rated instructors
	 * GET /instructors/top-rated?limit=10
	 */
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
	async getTopRatedInstructors(@Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number, @CurrentLanguage() lang: string) {
		return await this.queryBus.execute(new GetTopRatedInstructorsQuery(undefined, { limit }, lang));
	}

	/**
	 * Get pending verification instructors
	 * GET /instructors/pending-verification
	 */
	@Get('pending-verification')
	@ApiOperation({
		summary: 'Get pending verification instructors',
		description: 'Retrieves all instructors with pending verification status',
	})
	@ApiOkResponse({
		description: 'Pending verification instructors retrieved successfully',
		type: [InstructorResponseDto],
	})
	async getPendingVerificationInstructors(@CurrentLanguage() lang: string) {
		return await this.queryBus.execute(new GetPendingVerificationInstructorsQuery(lang));
	}

	/**
	 * Get instructor statistics
	 * GET /instructors/meta/statistics
	 */
	@Get('meta/statistics')
	@ApiOperation({
		summary: 'Get instructor statistics',
		description: 'Retrieves global statistics about instructors (total, by status, education level, country, etc.)',
	})
	@ApiOkResponse({
		description: 'Statistics retrieved successfully',
		type: InstructorStatisticsDto,
	})
	async getInstructorStatistics(@CurrentLanguage() lang?: string) {
		return await this.queryBus.execute(new GetInstructorStatisticsQuery(lang));
	}

	/**
	 * Get instructors by country
	 * GET /instructors/country/:countryId?page=1&limit=10
	 */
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
	@ApiNotFoundResponse({
		description: 'Country not found',
	})
	@ApiQuery({
		name: 'page',
		required: false,
		description: 'Page number',
		example: 1,
	})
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
		return await this.queryBus.execute(new GetInstructorsByCountryQuery(countryId, undefined, pagination));
	}

	/**
	 * Get instructor by code with full profile
	 * GET /instructors/:code/full-profile
	 */
	@Get(':code/full-profile')
	@ApiOperation({
		summary: 'Get instructor with full profile',
		description: 'Retrieves a specific instructor with all relations (user, country, languages, badges, courses, students, followers)',
	})
	@ApiParam({
		name: 'code',
		description: 'Instructor code',
		example: 'INST-2024-001',
	})
	@ApiOkResponse({
		description: 'Instructor with full profile retrieved successfully',
		type: InstructorFullProfileDto,
	})
	@ApiNotFoundResponse({
		description: 'Instructor not found',
	})
	async getInstructorFullProfile(@Param('code') code: string, @CurrentLanguage() lang?: string) {
		return await this.queryBus.execute(new GetInstructorFullProfileQuery(code, lang));
	}

	/**
	 * Get instructor by code
	 * GET /instructors/code/:code
	 */
	@Get('code/:code')
	@ApiOperation({
		summary: 'Get instructor by code',
		description: 'Retrieves details of a specific instructor using their unique code',
	})
	@ApiParam({
		name: 'code',
		description: 'Instructor code',
		example: 'INST-2024-001',
	})
	@ApiOkResponse({
		description: 'Instructor retrieved successfully',
		type: InstructorResponseDto,
	})
	@ApiNotFoundResponse({
		description: 'Instructor not found',
	})
	async getInstructorByCode(@Param('code') code: string, @CurrentLanguage() lang?: string) {
		return await this.queryBus.execute(new GetInstructorByCodeQuery(code, lang));
	}

	/**
	 * Get instructor by ID
	 * GET /instructors/id/:id
	 */
	@Get('id/:id')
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
	@ApiNotFoundResponse({
		description: 'Instructor not found',
	})
	async getInstructorById(@Param('id') id: string, @CurrentLanguage() lang?: string) {
		return await this.queryBus.execute(new GetInstructorByIdQuery(id, lang));
	}

	/**
	 * Create a new instructor
	 * POST /instructors
	 */
	@Post()
	@HttpCode(HttpStatus.CREATED)
	@ApiOperation({
		summary: 'Create a new instructor',
		description: 'Creates a new instructor profile and associates it with a user account',
	})
	@ApiCreatedResponse({
		description: 'Instructor created successfully',
		type: InstructorResponseDto,
	})
	@ApiBadRequestResponse({
		description: 'Invalid input data or validation error',
	})
	@ApiConflictResponse({
		description: 'User already has an instructor profile',
	})
	async createInstructor(@Body() createDto: CreateInstructorDto, @CurrentLanguage() lang?: string) {
		const command = new CreateInstructorCommand(
			createDto.userId,
			createDto.firstName,
			createDto.lastName,
			createDto.password,
			createDto.profilePictureUrl,
			createDto.expertiseArea,
			createDto.specializations,
			createDto.countryId,
			createDto.educationLevel,
			createDto.certifications,
			createDto.experienceYear,
			createDto.bio,
			createDto.timezone,
			createDto.teachingStyle,
			createDto.contentFormatPreferences,
			createDto.contactEmail,
			createDto.website,
			createDto.socialLinks,
			createDto.languageIds,
			createDto.availabilityStatus,
			createDto.featured,
			createDto.notes,
			lang,
		);

		return await this.commandBus.execute(command);
	}

	/**
	 * Update an instructor
	 * PUT /instructors/:id
	 */
	@Put(':id')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({
		summary: 'Update an instructor',
		description: 'Updates an existing instructor profile by ID',
	})
	@ApiParam({
		name: 'id',
		description: 'Instructor UUID',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@ApiOkResponse({
		description: 'Instructor updated successfully',
		type: InstructorResponseDto,
	})
	@ApiBadRequestResponse({
		description: 'Invalid input data or validation error',
	})
	@ApiNotFoundResponse({
		description: 'Instructor not found',
	})
	async updateInstructor(@Param('id') id: string, @Body() updateDto: UpdateInstructorDto, @CurrentLanguage() lang?: string) {
		const command = new UpdateInstructorCommand(id, updateDto, lang);
		return await this.commandBus.execute(command);
	}
}
