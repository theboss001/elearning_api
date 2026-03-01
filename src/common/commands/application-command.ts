import { ICommand, EventBus } from '@nestjs/cqrs';
import { randomUUID } from 'node:crypto';
import { UnitOfWork } from '@repositories/unit-of-work';

export type CommandProps<T> = Omit<T, 'queryRunnerId'> & Partial<ApplicationCommand>;

export class ApplicationCommand implements ICommand {
	readonly queryRunnerId?: string;

	constructor(props: CommandProps<unknown>) {
		this.queryRunnerId = props.queryRunnerId || randomUUID();
	}
}

export abstract class ApplicationCommandHandler<K extends ApplicationCommand, R> {
	constructor(
		protected readonly unitOfWork: UnitOfWork,
		protected event?: EventBus,
	) {}

	abstract action(command: K): Promise<R>;

	execute(command: K): Promise<R> {
		return this.unitOfWork.execute<R>(command.queryRunnerId, async () => this.action(command));
	}
}
