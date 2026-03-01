import { UserProfile } from '@repositories/user-repository/user-repository.interface';
import { AuthContext } from '@interfaces/auth';
import { ApplicationCommand } from '@common/commands';

export class UpdateUserProfileCommand extends ApplicationCommand {
	readonly userId: string;
	readonly profileData: Partial<UserProfile>;
	readonly lang?: string;
	readonly authContext?: AuthContext;

	constructor(
		props: UpdateUserProfileCommand,
	) {
		super(props);
		this.userId = props.userId;
		this.profileData = props.profileData;
		this.lang = props.lang;
		this.authContext = props.authContext;
	}
}
