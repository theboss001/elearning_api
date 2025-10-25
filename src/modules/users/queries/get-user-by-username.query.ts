export class GetUserByUserNameQuery {
	constructor(
		public readonly userName: string,
		public readonly lang?: string,
	) {}
}
