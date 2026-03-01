import { CurrentAuth, CurrentLanguage } from '@common/decorators';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { UserGuard } from '@common/guards/user.guard';
import { AuthContext } from '@interfaces/auth';
import {
	UseGuards,
	Controller,
	Inject,
	Post,
	HttpCode,
	HttpStatus,
	Param,
	Body,
	Delete,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import {
	ApiTags,
	ApiBearerAuth,
	ApiOperation,
	ApiParam,
	ApiOkResponse,
	ApiBadRequestResponse,
	ApiNotFoundResponse,
	ApiConflictResponse,
} from '@nestjs/swagger';
import { AppProvidersTokens } from '@utils/app-constants';
import { FollowInstructorCommand, UnfollowInstructorCommand } from '../commands';
import { FollowInstructorDto } from '../dto';

@ApiTags('follow/instructors')
@ApiBearerAuth('access-token')
@UseGuards(UserGuard)
@Controller('follow/instructors')
export class InstructorsFollowController {
	constructor(
		private readonly commandBus: CommandBus,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionsService: ExceptionsService,
	) {}

	@Post(':id/follow')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({
		summary: 'Follow an instructor',
		description: 'Allows a user to follow an instructor to receive updates and notifications',
	})
	@ApiParam({
		name: 'id',
		description: 'Instructor UUID',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@ApiOkResponse({ description: 'Successfully followed instructor' })
	@ApiBadRequestResponse({ description: 'Invalid request or user already following instructor' })
	@ApiNotFoundResponse({ description: 'Instructor or user not found' })
	@ApiConflictResponse({ description: 'User is already following this instructor' })
	async followInstructor(
		@Param('id') id: string,
		@Body() dto: FollowInstructorDto,
		@CurrentAuth() auth: AuthContext,
		@CurrentLanguage() lang?: string,
	) {
		if (dto.userId && dto.userId !== auth.actorId) {
			this.exceptionsService.ForbiddenException(
				'common.error.forbidden',
				'You can only follow instructors on behalf of your own account',
				lang,
			);
		}
		const command = new FollowInstructorCommand({
			instructorId: id,
			userId: auth.actorId,
			lang,
		});
		return this.commandBus.execute(command);
	}

	@Delete(':id/follow')
	@HttpCode(HttpStatus.OK)
	@ApiOperation({
		summary: 'Unfollow an instructor',
		description: 'Allows a user to stop following an instructor',
	})
	@ApiParam({
		name: 'id',
		description: 'Instructor UUID',
		example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
	})
	@ApiOkResponse({ description: 'Successfully unfollowed instructor' })
	@ApiBadRequestResponse({ description: 'Invalid request or user is not following instructor' })
	@ApiNotFoundResponse({ description: 'Instructor or user not found' })
	async unfollowInstructor(
		@Param('id') id: string,
		@Body() dto: FollowInstructorDto,
		@CurrentAuth() auth: AuthContext,
		@CurrentLanguage() lang?: string,
	) {
		if (dto.userId && dto.userId !== auth.actorId) {
			this.exceptionsService.ForbiddenException(
				'common.error.forbidden',
				'You can only unfollow instructors on behalf of your own account',
				lang,
			);
		}

		const command = new UnfollowInstructorCommand({
			instructorId: id,
			userId: auth.actorId,
			lang,
		});
		return this.commandBus.execute(command);
	}
}
