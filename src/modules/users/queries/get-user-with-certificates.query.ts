export class GetUserWithCertificatesQuery {
	constructor(
		public readonly userId: string,
		public readonly lang?: string,
	) {}
}
