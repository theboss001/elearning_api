import { BadgeTypeEnum, BadgeLevelEnum } from '@enums/entities-enums';

export interface IBadge {
	id: string;
	name: string;
	description?: string;
	type: BadgeTypeEnum;
	level?: BadgeLevelEnum;
	iconUrl?: string;
	color?: string;
	pointsRequired?: number;
	isActive: boolean;
	displayOrder?: number;
	createdAt: Date;
	updatedAt?: Date;
	deletedAt?: Date;
}
