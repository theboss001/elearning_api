export class GetUserByEmailOrUserNameQuery {
	constructor(
		public readonly identifier: string,
		public readonly lang?: string,
	) {}
}
