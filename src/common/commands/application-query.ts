import { IQuery } from '@nestjs/cqrs';

export class ApplicationQuery implements IQuery {
	readonly lang?: string;

	constructor(props?: { lang?: string }) {
		this.lang = props?.lang;
	}
}
