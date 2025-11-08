export enum ScopeEnum {
	USER_LEVEL = 'user_level',
	REGION_LEVEL = 'region_level',
	COUNTRY_LEVEL = 'country_level',
	GLOBAL = 'global',
	RANDOM = 'random',
}

export enum StateEnum {
	DEPRECATED = 'deprecated',
	BETA = 'beta',
	STABLE = 'stable',
	EXPERIMENTAL = 'experimental',
	REMOVED = 'removed',
}

export enum FeatureTypeEnum {
	PERMISSION = 'permission',
	RELEASE = 'release',
	OPERATIONAL = 'operational',
	INFRASTRUCTURE = 'infrastructure',
	OPS_SAFETY = 'ops_safety',
}
