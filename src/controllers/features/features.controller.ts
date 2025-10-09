import { Controller, Get, Param, Query, Post, Body, Patch, Delete, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiOkResponse, ApiQuery, ApiParam, ApiBody, ApiNotFoundResponse } from '@nestjs/swagger';
import { QueryBus, CommandBus } from '@nestjs/cqrs';
import { SetFeatureCommand } from '@modules/features/commands/set-feature.command';
import { UpdateFeatureCommand } from '@modules/features/commands/update-feature.command';
import { DeleteFeatureCommand } from '@modules/features/commands/delete-feature.command';
import { GetFeatureQuery } from '@modules/features/queries/get-feature.query';
import { GetFeaturesQuery } from '@modules/features/queries/get-features.query';
import { Scope, State, FeatureType, FeatureMap } from '@app-types/feature-toggle';
import { SetFeatureDto } from '@modules/features/dto/set-feature.dto';
import { IFeatureToggleConfig } from '@interfaces/features';
import { CurrentLanguage } from 'src/decorators';

@ApiTags('features')
@Controller('features')
export class FeaturesController {
	constructor(
		private readonly queryBus: QueryBus,
		private readonly commandBus: CommandBus,
	) {}

	@Get()
	@ApiOperation({
		summary: 'Get features list or map',
		description: 'Returns a map of all features when no filters are provided or a filtered list when filters are passed',
	})
	@ApiOkResponse({ description: 'Features retrieved successfully' })
	@ApiQuery({ name: 'scope', required: false, description: 'Filter by scope' })
	@ApiQuery({ name: 'enabled', required: false, description: 'Filter by enabled status', type: Boolean })
	@ApiQuery({ name: 'state', required: false, description: 'Filter by state' })
	@ApiQuery({ name: 'type', required: false, description: 'Filter by type' })
	@ApiQuery({ name: 'lang', required: false, description: 'Language code for localization (e.g., en, fr)' })
	@ApiNotFoundResponse({ description: 'No features defined' })
	async getFeatures(
		@Query('scope') scope?: Scope,
		@Query('enabled') enabled?: string,
		@Query('state') state?: State,
		@Query('type') type?: FeatureType,
		@CurrentLanguage() lang?: string,
	): Promise<FeatureMap | IFeatureToggleConfig[]> {
		const enabledBool = enabled === undefined ? undefined : enabled === 'true';
		return await this.queryBus.execute(new GetFeaturesQuery(scope, enabledBool, state, type, lang));
	}

	@Get(':key')
	@ApiOperation({ summary: 'Get single feature', description: 'Returns configuration for a single feature by key' })
	@ApiParam({ name: 'key', description: 'Feature key' })
	@ApiOkResponse({ description: 'Feature retrieved successfully' })
	async getFeature(@Param('key') key: string, @CurrentLanguage() lang?: string): Promise<IFeatureToggleConfig | undefined> {
		return await this.queryBus.execute(new GetFeatureQuery(key, lang));
	}

	@Post()
	@ApiOperation({ summary: 'Create or set feature', description: 'Creates or upserts a feature toggle' })
	@ApiOkResponse({ description: 'Feature upserted successfully' })
	@ApiBody({ type: SetFeatureDto })
	async setFeature(@Body() body: SetFeatureDto, @CurrentLanguage() lang?: string): Promise<void> {
		await this.commandBus.execute(new SetFeatureCommand(body.key, body.scope, body.state, body.enabled, body.description, lang));
	}

	@Patch(':key')
	@ApiOperation({ summary: 'Update feature', description: 'Partial update of feature toggles' })
	@ApiOkResponse({ description: 'Feature updated successfully' })
	async updateFeature(
		@Param('key') key: string,
		@Body() body: Partial<{ scope: Scope; state: State; type: FeatureType; enabled: boolean; description: string }>,
	): Promise<void> {
		await this.commandBus.execute(new UpdateFeatureCommand(key, body));
	}

	@Patch(':key/enable')
	@ApiOperation({ summary: 'Enable/disable feature', description: 'Toggle feature enabled state' })
	@ApiOkResponse({ description: 'Feature enable state updated successfully' })
	async toggleFeature(@Param('key') key: string, @Body() body: { enabled: boolean }): Promise<void> {
		await this.commandBus.execute(new UpdateFeatureCommand(key, { enabled: body.enabled }));
	}

	@Delete(':key')
	@HttpCode(204)
	@ApiOperation({ summary: 'Delete feature', description: 'Deletes a feature toggle by key' })
	async deleteFeature(@Param('key') key: string): Promise<void> {
		await this.commandBus.execute(new DeleteFeatureCommand(key));
	}
}
