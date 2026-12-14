import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class SweetToastService {

  success(message: string, res = '') {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: message + res,
      showConfirmButton: false,
      timer: 3000,
    });
  }

  error(message: string, res = '') {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'error',
      title: message,
      showConfirmButton: false,
      timer: 3000,
    });
  }

  info(message: string, res = '') {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'info',
      title: message + res,
      showConfirmButton: false,
      timer: 3000,
    });
  }

  warning(message: string, res = '') {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'warning',
      title: message + res,
      showConfirmButton: false,
      timer: 3000,
    });
  }
}
