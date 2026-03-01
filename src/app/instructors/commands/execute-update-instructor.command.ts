import { ApplicationCommand } from '@common/commands/application-command';

export class UpdateInstructorCommand extends ApplicationCommand {
	readonly id: string;
	readonly updates: {
		firstName?: string;
		lastName?: string;
		bio?: string;
		profilePictureUrl?: string;
		expertiseArea?: string;
		specializations?: string[];
		countryId?: string;
		educationLevel?: string;
		certifications?: string[];
		experienceYear?: number;
		timezone?: string;
		teachingStyle?: string;
		contentFormatPreferences?: string[];
		availabilityStatus?: string;
		verificationStatus?: string;
		status?: string;
		contactEmail?: string;
		website?: string;
		socialLinks?: Record<string, string>;
		languageIds?: string[];
		featured?: boolean;
		commissionRate?: number;
		suspensionReason?: string;
		notes?: string;
		onboardingCompleted?: boolean;
	};
	readonly lang?: string;

	constructor(
		props: UpdateInstructorCommand,
	) {
		super(props);
		this.id = props.id;
		this.updates = props.updates;
		this.lang = props.lang;
	}
}
