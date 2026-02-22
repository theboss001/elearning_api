import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthContext } from '@interfaces/auth';

export const CurrentAuth = createParamDecorator(
	(data: keyof AuthContext | undefined, ctx: ExecutionContext) => {
		const request = ctx.switchToHttp().getRequest();
		const authContext = request['authContext'] as AuthContext | undefined;

		if (!authContext) {
			return undefined;
		}

		if (data) {
			return authContext[data];
		}

		return authContext;
	},
);
