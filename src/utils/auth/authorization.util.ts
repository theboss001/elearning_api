import { ExceptionsService } from '@exceptions/exceptions.service';
import { AuthContext } from '@interfaces/auth';
import { AppRole } from '@common/guards/roles.guard';

export const assertAdminAccess = (
	authContext: AuthContext | undefined,
	exceptionsService: ExceptionsService,
	lang?: string,
) => {
	if (!authContext || authContext.actorRole !== AppRole.ADMIN) {
		exceptionsService.ForbiddenException(
			'common.error.forbidden',
			'Administrator privileges required',
			lang,
		);
	}
};
