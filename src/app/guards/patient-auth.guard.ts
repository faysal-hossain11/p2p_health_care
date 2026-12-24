import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PatientAuthService } from '../user-panel/services/patient-auth.service';

/** Lets only a signed-in patient in; others go to /login and come back afterwards. */
export const patientAuthGuard: CanActivateFn = (_route, state) => {
  if (inject(PatientAuthService).isLoggedIn) {
    return true;
  }
  return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
