import { ForbiddenException } from '@nestjs/common';
import { AuthContext } from '@interfaces/auth';
import { AppRole } from '@common/guards/roles.guard';

export const assertAdminAccess = (authContext: AuthContext | undefined) => {
	if (!authContext || authContext.actorRole !== AppRole.ADMIN) {
		throw new ForbiddenException('Administrator privileges required');
	}
};
