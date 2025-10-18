export class DeleteFeatureCommand {
	constructor(
		public readonly key: string,
		public readonly lang?: string,
	) {}
}
