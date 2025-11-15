import {
	Body,
	Controller,
	Get,
	HttpCode,
	HttpStatus,
	Param,
	Post,
	Put,
	UseGuards,
	Query,
} from '@nestjs/common';
import {
	ApiBadRequestResponse,
	ApiConflictResponse,
	ApiCreatedResponse,
	ApiOkResponse,
	ApiOperation,
	ApiParam,
	ApiSecurity,
	ApiTags,
} from '@nestjs/swagger';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { AdminGuard } from '@guards/admin.guard';
import { AppRole } from '@guards/roles.guard';
import { Roles, CurrentLanguage, RequireServiceType } from 'src/decorators';
import {
	CreateInstructorDto,
	UpdateInstructorDto,
	InstructorResponseDto,
	InstructorStatisticsDto,
	InstructorPerformanceDto,
	InstructorPaginatedResponseDto,
	InstructorQueryDto,
} from '@modules/instructors/dto';
import { CreateInstructorCommand, UpdateInstructorCommand } from '@modules/instructors/commands';
import {
	GetPendingVerificationInstructorsQuery,
	GetInstructorStatisticsQuery,
	GetInstructorPerformanceQuery,
	GetAllInstructorsQuery,
} from '@modules/instructors/queries';
import { ServiceType } from '@entities/api-key.entity';
import { ApiKeyGuard } from '@guards/api-key.guard';
import { AdminRolesGuard } from '@guards/admin-roles.guard';

@ApiTags('instructors - administration')
@ApiSecurity('apiKey')
@UseGuards(ApiKeyGuard, AdminGuard, AdminRolesGuard)
@RequireServiceType(ServiceType.INTERNAL_SERVICE)
@Roles(AppRole.ADMIN)
@Controller('instructors/admin')
export class InstructorsAdminController {
	constructor(
		private readonly commandBus: CommandBus,
		private readonly queryBus: QueryBus,
	) {}

	@Get()
	@ApiOperation({
		summary: 'List instructors (admin)',
		description: 'Retrieves instructor accounts with full filtering and pagination options',
	})
	@ApiOkResponse({
		description: 'Instructor accounts retrieved successfully',
		type: InstructorPaginatedResponseDto,
	})
	@ApiBadRequestResponse({ description: 'Invalid filter or pagination parameters' })
	async listInstructors(@Query() query: InstructorQueryDto, @CurrentLanguage() lang: string) {
		const { page, limit, orderBy, orderDirection, ...filters } = query;
		const pagination = { page, limit, orderBy, orderDirection };
		return this.queryBus.execute(new GetAllInstructorsQuery(filters, pagination, lang));
	}

	@Get('statistics')
	@ApiOperation({
		summary: 'Get global instructor statistics',
		description: 'Provides aggregated analytics across all instructors for administrative use',
	})
	@ApiOkResponse({
		description: 'Instructor statistics retrieved successfully',
		type: InstructorStatisticsDto,
	})
	async getInstructorStatistics(@CurrentLanguage() lang?: string) {
		return this.queryBus.execute(new GetInstructorStatisticsQuery(lang));
	}

	@Get('pending-verification')
	@ApiOperation({
		summary: 'List instructors pending verification',
		description: 'Retrieves all instructors whose verification is pending review',
	})
	@ApiOkResponse({ description: 'Pending verification instructors retrieved successfully' })
	async getPendingVerificationInstructors(@CurrentLanguage() lang: string) {
		return this.queryBus.execute(new GetPendingVerificationInstructorsQuery(lang));
	}

	@Get(':id/performance')
	@ApiOperation({
		summary: 'Get instructor performance metrics',
		description: 'Provides performance and revenue metrics for a specific instructor',
	})
	@ApiParam({
		name: 'id',
		description: 'Instructor UUID',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@ApiOkResponse({
		description: 'Instructor performance metrics retrieved successfully',
		type: InstructorPerformanceDto,
	})
	async getInstructorPerformance(@Param('id') id: string, @CurrentLanguage() lang?: string) {
		return this.queryBus.execute(new GetInstructorPerformanceQuery(id, lang));
	}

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
	@ApiBadRequestResponse({ description: 'Invalid input data or validation error' })
	@ApiConflictResponse({ description: 'User already has an instructor profile' })
	async createInstructor(
		@Body() createDto: CreateInstructorDto,
		@CurrentLanguage() lang?: string,
	) {
		const command = new CreateInstructorCommand(
			createDto.userId,
			createDto.firstName,
			createDto.lastName,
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
			createDto.notes,
			lang,
		);

		return this.commandBus.execute(command);
	}

	@Put(':id')
	@ApiOperation({
		summary: 'Update an instructor',
		description: 'Updates an existing instructor profile by ID',
	})
	@ApiParam({
		name: 'id',
		description: 'Instructor UUID',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@ApiOkResponse({ description: 'Instructor updated successfully', type: InstructorResponseDto })
	@ApiBadRequestResponse({ description: 'Invalid input data or validation error' })
	async updateInstructor(
		@Param('id') id: string,
		@Body() updateDto: UpdateInstructorDto,
		@CurrentLanguage() lang?: string,
	) {
		const command = new UpdateInstructorCommand(id, updateDto, lang);
		return this.commandBus.execute(command);
	}
}
