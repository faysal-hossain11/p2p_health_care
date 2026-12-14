import { Injectable, ElementRef } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import * as moment from 'moment';
import { Observable, Subject, lastValueFrom, } from 'rxjs';
import { CompanyService } from './company.service';

@Injectable({
	providedIn: 'root',
})
export class UtilsService {
	constructor(private companyService: CompanyService) { }

	async getCompanyVarInfo() {
		let flag = false;
		let companyObj = null;

		companyObj = sessionStorage.getItem('customCompanyInfo');

		if (!companyObj) {
			var resp = await lastValueFrom(this.companyService.getCompanyVariable());

			if (resp) {
				if (resp.success && resp.obj && !flag) {
					for (var company of resp.obj) {
						if (company.activeStatus === 1) {
							companyObj = company;
							flag = true;
						}

						if (flag) {
							break;
						}
					}
				}

				sessionStorage.setItem('customCompanyInfo', JSON.stringify(companyObj));
				return companyObj;
			}
		} else {
			return JSON.parse(companyObj);
		}
	}
}
