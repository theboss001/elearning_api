import { Controller, Get, Param, Query, Post, Body, Patch, Delete, HttpCode } from '@nestjs/common';
import {
	ApiTags,
	ApiOperation,
	ApiOkResponse,
	ApiQuery,
	ApiParam,
	ApiBody,
	ApiNotFoundResponse,
	ApiBadRequestResponse,
	ApiBearerAuth,
} from '@nestjs/swagger';
import { QueryBus, CommandBus } from '@nestjs/cqrs';
import { SetFeatureCommand } from '@modules/features/commands/set-feature.command';
import { UpdateFeatureCommand } from '@modules/features/commands/update-feature.command';
import { DeleteFeatureCommand } from '@modules/features/commands/delete-feature.command';
import { GetFeatureQuery } from '@modules/features/queries/get-feature.query';
import { GetFeaturesQuery } from '@modules/features/queries/get-features.query';
import { Scope, State, FeatureType, FeatureMap } from '@app-types/feature-toggle';
import { SetFeatureDto } from '@modules/features/dto/set-feature.dto';
import { UpdateFeatureDto } from '@modules/features';
import { IFeatureToggleConfig } from '@interfaces/features';
import { CurrentLanguage } from '../../decorators';

@ApiTags('features')
@ApiBearerAuth('access-token')
@Controller('features')
export class FeaturesController {
	constructor(
		private readonly queryBus: QueryBus,
		private readonly commandBus: CommandBus,
	) {}

	@Get()
	@ApiOperation({
		summary: 'Get features list or map',
		description:
			'Returns a map of all features when no filters are provided or a filtered list when filters are passed',
	})
	@ApiOkResponse({ description: 'Features retrieved successfully' })
	@ApiQuery({
		name: 'scope',
		required: false,
		description: 'Filter by scope',
	})
	@ApiQuery({
		name: 'enabled',
		required: false,
		description: 'Filter by enabled status',
		type: Boolean,
	})
	@ApiQuery({
		name: 'state',
		required: false,
		description: 'Filter by state',
	})
	@ApiQuery({
		name: 'type',
		required: false,
		description: 'Filter by type',
	})
	@ApiQuery({
		name: 'lang',
		required: false,
		description: 'Language code for localization (e.g., en, fr)',
	})
	@ApiNotFoundResponse({ description: 'No features defined' })
	@HttpCode(200)
	@HttpCode(404)
	async getFeatures(
		@Query('scope') scope?: Scope,
		@Query('enabled') enabled?: string,
		@Query('state') state?: State,
		@Query('type') type?: FeatureType,
		@CurrentLanguage() lang?: string,
	): Promise<FeatureMap | IFeatureToggleConfig[]> {
		const enabledBool = enabled === undefined ? undefined : enabled === 'true';
		return await this.queryBus.execute(
			new GetFeaturesQuery(scope, enabledBool, state, type, lang),
		);
	}

	@Get(':key')
	@ApiOperation({
		summary: 'Get single feature',
		description: 'Returns configuration for a single feature by key',
	})
	@ApiParam({ name: 'key', description: 'Feature key' })
	@ApiOkResponse({ description: 'Feature retrieved successfully' })
	@ApiNotFoundResponse({ description: 'Feature not found' })
	@ApiParam({
		name: 'lang',
		required: false,
		description: 'Language code for localization (e.g., en, fr)',
	})
	@HttpCode(200)
	@HttpCode(404)
	async getFeature(
		@Param('key') key: string,
		@CurrentLanguage() lang?: string,
	): Promise<IFeatureToggleConfig | undefined> {
		return await this.queryBus.execute(new GetFeatureQuery(key, lang));
	}

	@Post()
	@ApiOperation({
		summary: 'Create or set feature',
		description: 'Creates or upserts a feature toggle',
	})
	@ApiOkResponse({ description: 'Feature upserted successfully' })
	@ApiParam({
		name: 'lang',
		required: false,
		description: 'Language code for localization (e.g., en, fr)',
	})
	@ApiBody({ type: SetFeatureDto })
	@HttpCode(200)
	@HttpCode(400)
	@ApiBadRequestResponse({ description: 'Invalid input data' })
	async setFeature(@Body() body: SetFeatureDto, @CurrentLanguage() lang?: string): Promise<void> {
		await this.commandBus.execute(
			new SetFeatureCommand(
				body.key,
				body.scope,
				body.state,
				body.enabled,
				body.description,
				lang,
			),
		);
	}

	@Patch(':key')
	@ApiOperation({
		summary: 'Update feature',
		description: 'Partial update of feature toggles',
	})
	@ApiOkResponse({ description: 'Feature updated successfully' })
	@ApiBody({ type: UpdateFeatureDto })
	@ApiParam({ name: 'key', description: 'Feature key' })
	@ApiParam({
		name: 'lang',
		required: false,
		description: 'Language code for localization (e.g., en, fr)',
	})
	@HttpCode(200)
	@HttpCode(404)
	@HttpCode(400)
	@ApiNotFoundResponse({ description: 'Feature not found' })
	@ApiBadRequestResponse({ description: 'Invalid input data' })
	async updateFeature(
		@Param('key') key: string,
		@Body() body: Partial<UpdateFeatureDto>,
		@CurrentLanguage() lang?: string,
	): Promise<void> {
		await this.commandBus.execute(new UpdateFeatureCommand(key, body, lang));
	}

	@Patch(':key/enable')
	@ApiOperation({
		summary: 'Enable/disable feature',
		description: 'Toggle feature enabled state',
	})
	@ApiOkResponse({
		description: 'Feature enable state updated successfully',
	})
	@ApiBody({
		schema: {
			type: 'object',
			properties: { enabled: { type: 'boolean' } },
			required: ['enabled'],
		},
	})
	@ApiParam({ name: 'key', description: 'Feature key' })
	@ApiQuery({
		name: 'lang',
		required: false,
		description: 'Language code for localization (e.g., en, fr)',
	})
	@HttpCode(200)
	@HttpCode(404)
	@ApiNotFoundResponse({ description: 'Feature not found' })
	@ApiBadRequestResponse({ description: 'Invalid input data' })
	async toggleFeature(
		@Param('key') key: string,
		@Body() body: { enabled: boolean },
		@CurrentLanguage() lang?: string,
	): Promise<void> {
		await this.commandBus.execute(
			new UpdateFeatureCommand(key, { enabled: body.enabled }, lang),
		);
	}

	@Delete(':key')
	@HttpCode(204)
	@ApiNotFoundResponse({ description: 'Feature not found' })
	@ApiBadRequestResponse({ description: 'Invalid input data' })
	@ApiParam({ name: 'key', description: 'Feature key' })
	@ApiParam({
		name: 'lang',
		required: false,
		description: 'Language code for localization (e.g., en, fr)',
	})
	@ApiOperation({
		summary: 'Delete feature',
		description: 'Deletes a feature toggle by key',
	})
	async deleteFeature(
		@Param('key') key: string,
		@CurrentLanguage() lang?: string,
	): Promise<void> {
		await this.commandBus.execute(new DeleteFeatureCommand(key, lang));
	}
}
