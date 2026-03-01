import { HttpStatus, HttpExceptionOptions } from '@nestjs/common';

export type ApplicationExceptionMessage = string | Record<string, unknown>;

export interface ApplicationExceptionParams {
	status: HttpStatus;
	message: ApplicationExceptionMessage;
	code?: string;
	context?: Record<string, unknown>;
	args?: Record<string, unknown>;
	lang?: string;
	options?: HttpExceptionOptions | string;
}

export class ApplicationException extends Error {
	readonly status: HttpStatus;

	readonly messageOrKey: ApplicationExceptionMessage;

	readonly code?: string;

	readonly context?: Record<string, unknown>;

	readonly args?: Record<string, unknown>;

	readonly lang?: string;

	readonly description?: string;

	readonly cause?: unknown;

	constructor(params: ApplicationExceptionParams) {
		super(typeof params.message === 'string' ? params.message : 'ApplicationException');
		this.name = params.code ?? 'ApplicationException';
		this.status = params.status;
		this.messageOrKey = params.message;
		this.code = params.code;
		this.context = params.context;
		this.args = params.args;
		this.lang = params.lang;

		if (typeof params.options === 'string') {
			this.description = params.options;
		} else if (params.options) {
			this.description = params.options.description;
			this.cause = params.options.cause;
		}
	}
}
