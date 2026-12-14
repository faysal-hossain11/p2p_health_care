import { Component, Input, OnInit } from '@angular/core';

interface ScheduleGroup {
    shiftdtlNo: number;
    title: string;
    icon: string;
    items: any[];
}

@Component({
	selector: 'app-doctor-card-detailed',
	templateUrl: './doctor-card-detailed.component.html',
	styleUrl: './doctor-card-detailed.component.css'
})
export class DoctorCardDetailedComponent implements OnInit {
	@Input() doc: any;
	@Input() urls: any;



	ngOnInit() {
		// console.log(this.doc)
	}


	get groupedSchedules(): ScheduleGroup[] {
		if (!this.doc?.scheduleData) return [];
		
		const groups = this.doc.scheduleData.reduce((acc: Record<number, ScheduleGroup>, curr: any) => {
			const key = curr.shiftdtlNo;
			if (!acc[key]) {
					acc[key] = {
						shiftdtlNo: key,
						title: key === 1 ? 'Morning' : 'Evening',
						icon: key === 1 ? 'bi bi-brightness-high text-dark' : 'bi bi-moon text-dark',
						items: []
					};
			}
			acc[key].items.push(curr);
			return acc;
		}, {});

		return Object.values(groups);
	}

	// Keep your existing methods
	docDegTruncate(str: string, length: number): string {
		if (!str) return '';
		return str.length > length ? str.substring(0, length) + '...' : str;
	}
}
