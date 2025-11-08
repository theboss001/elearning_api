import { ExceptionsService } from '@exceptions/exceptions.service';
import { AuthContext } from '@interfaces/auth';
import { UserRole } from '@guards/roles.guard';

export const assertAdminAccess = (
	authContext: AuthContext | undefined,
	exceptionsService: ExceptionsService,
	lang?: string,
) => {
	if (
		!authContext ||
		(authContext.actorRole !== UserRole.ADMIN && authContext.actorRole !== UserRole.SUPER_ADMIN)
	) {
		exceptionsService.ForbiddenException(
			'common.error.forbidden',
			'Administrator privileges required',
			lang,
		);
	}
};
