import {
	Body,
	Controller,
	Get,
	HttpCode,
	HttpStatus,
	NotFoundException,
	Put,
	UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { InstructorGuard } from '@guards/instructor.guard';
import { CurrentAuth, CurrentLanguage, CurrentUser } from 'src/decorators';
import {
	InstructorFullProfileDto,
	UpdateInstructorDto,
	InstructorPerformanceDto,
} from '@modules/instructors/dto';
import {
	GetInstructorByIdQuery,
	GetInstructorCoursesQuery,
	GetInstructorStudentsQuery,
	GetInstructorFollowersQuery,
	GetInstructorFullProfileQuery,
	GetInstructorPerformanceQuery,
} from '@modules/instructors/queries';
import { UpdateInstructorCommand } from '@modules/instructors/commands';
import { UserEntity } from '@entities/user.entity';
import { AuthContext } from '@interfaces/auth';

@ApiTags('instructors - profile')
@ApiBearerAuth('access-token')
@UseGuards(InstructorGuard)
@Controller('instructors/me')
export class InstructorsProfileController {
	constructor(
		private readonly queryBus: QueryBus,
		private readonly commandBus: CommandBus,
	) {}

	@Get()
	@ApiOperation({
		summary: 'Get my instructor profile',
		description: 'Retrieves the authenticated instructor profile.',
	})
	@ApiOkResponse({
		description: 'Instructor profile retrieved successfully',
		type: InstructorFullProfileDto,
	})
	async getMyProfile(@CurrentUser() user: UserEntity, @CurrentLanguage() lang?: string) {
		const instructorProfile = user?.instructorProfile;
		if (!instructorProfile) {
			throw new NotFoundException('Instructor profile not found for current user');
		}

		if (instructorProfile.instructorCode) {
			return this.queryBus.execute(
				new GetInstructorFullProfileQuery(instructorProfile.instructorCode, lang),
			);
		}

		return this.queryBus.execute(new GetInstructorByIdQuery(instructorProfile.id, lang));
	}

	@Get('performance')
	@ApiOperation({
		summary: 'Get my performance metrics',
		description: 'Provides performance and revenue analytics for the authenticated instructor.',
	})
	@ApiOkResponse({
		description: 'Instructor performance metrics retrieved successfully',
		type: InstructorPerformanceDto,
	})
	async getMyPerformance(@CurrentAuth() auth: AuthContext, @CurrentLanguage() lang?: string) {
		const instructorId = auth.instructorProfileId ?? auth.actorId;
		return this.queryBus.execute(new GetInstructorPerformanceQuery(instructorId, lang));
	}

	@Put()
	@HttpCode(HttpStatus.OK)
	@ApiOperation({
		summary: 'Update my instructor profile',
		description: 'Allows an instructor to update their own profile.',
	})
	@ApiOkResponse({ description: 'Instructor profile updated successfully' })
	async updateMyProfile(
		@CurrentUser() user: UserEntity,
		@Body() updateDto: UpdateInstructorDto,
		@CurrentLanguage() lang?: string,
	) {
		if (!user.instructorProfile) {
			throw new NotFoundException('Instructor profile not found for current user');
		}

		const command = new UpdateInstructorCommand(user.instructorProfile.id, updateDto, lang);
		return this.commandBus.execute(command);
	}

	@Get('courses')
	@ApiOperation({
		summary: 'Get my courses',
		description: 'Retrieves all courses taught by the authenticated instructor.',
	})
	@ApiOkResponse({ description: 'Instructor courses retrieved successfully' })
	async getMyCourses(@CurrentAuth() auth: AuthContext, @CurrentLanguage() lang?: string) {
		const instructorId = auth.instructorProfileId ?? auth.actorId;
		return this.queryBus.execute(new GetInstructorCoursesQuery(instructorId, lang));
	}

	@Get('students')
	@ApiOperation({
		summary: 'Get my students',
		description: 'Retrieves all students enrolled in the instructor courses.',
	})
	@ApiOkResponse({ description: 'Instructor students retrieved successfully' })
	async getMyStudents(@CurrentAuth() auth: AuthContext, @CurrentLanguage() lang?: string) {
		const instructorId = auth.instructorProfileId ?? auth.actorId;
		return this.queryBus.execute(new GetInstructorStudentsQuery(instructorId, lang));
	}

	@Get('followers')
	@ApiOperation({
		summary: 'Get my followers',
		description: 'Retrieves all users following the instructor.',
	})
	@ApiOkResponse({ description: 'Instructor followers retrieved successfully' })
	async getMyFollowers(@CurrentAuth() auth: AuthContext, @CurrentLanguage() lang?: string) {
		const instructorId = auth.instructorProfileId ?? auth.actorId;
		return this.queryBus.execute(new GetInstructorFollowersQuery(instructorId, lang));
	}
}
