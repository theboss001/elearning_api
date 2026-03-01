import { ApplicationCommand } from '@common/commands';

export class CreateInstructorCommand extends ApplicationCommand {
	readonly userId: string;
	readonly firstName: string;
	readonly lastName: string;
	readonly profilePictureUrl?: string;
	readonly expertiseArea?: string;
	readonly specializations?: string[];
	readonly countryId: string;
	readonly educationLevel: string;
	readonly certifications?: string[];
	readonly experienceYear?: number;
	readonly bio?: string;
	readonly timezone?: string;
	readonly teachingStyle?: string;
	readonly contentFormatPreferences?: string[];
	readonly contactEmail?: string;
	readonly website?: string;
	readonly socialLinks?: Record<string, string>;
	readonly languageIds?: string[];
	readonly availabilityStatus?: string;
	readonly notes?: string;
	readonly lang?: string;

	constructor(props: CreateInstructorCommand) {
		super(props);

		this.userId = props.userId;
		this.firstName = props.firstName;
		this.lastName = props.lastName;
		this.profilePictureUrl = props.profilePictureUrl;
		this.expertiseArea = props.expertiseArea;
		this.specializations = props.specializations;
		this.countryId = props.countryId;
		this.educationLevel = props.educationLevel;
		this.certifications = props.certifications;
		this.experienceYear = props.experienceYear;
		this.bio = props.bio;
		this.timezone = props.timezone;
		this.teachingStyle = props.teachingStyle;
		this.contentFormatPreferences = props.contentFormatPreferences;
		this.contactEmail = props.contactEmail;
		this.website = props.website;
		this.socialLinks = props.socialLinks;
		this.languageIds = props.languageIds;
		this.availabilityStatus = props.availabilityStatus;
		this.notes = props.notes;
		this.lang = props.lang;
	}
}
