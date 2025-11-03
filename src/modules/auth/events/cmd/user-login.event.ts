import { IUser } from '@interfaces/index';

export class UserLogInEvent {
	constructor(public readonly user: IUser) {}
}
