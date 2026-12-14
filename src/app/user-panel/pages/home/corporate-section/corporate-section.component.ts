import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CompanyInfoService } from '../../../services/companyInfo.service';
import sliderConfig from './slide-config';


export interface CorporateClient {
	id: number;
	order: number;
	isActive: boolean;
	name: string;
	logo: string;
}

interface CorporateProgram {
	title: string;
	description: string;
	icon: string;
	featured?: boolean;
}


@Component({
	selector: 'app-corporate-section',
	templateUrl: './corporate-section.component.html',
	styleUrl: './corporate-section.component.css'
})
export class CorporateSectionComponent implements OnInit {

	clients: CorporateClient[] = [];
	corporatePrograms: CorporateProgram[] = [
		{
			title: 'Health Surveillance',
			description: 'The same checks repeated over the months, so shifts in staff health are noticed early.',
			icon: 'bi-activity',
			featured: true
		},
		{
			title: 'Annual Health Checkups',
			description: 'One full round of tests each year for the whole team, collected at your address.',
			icon: 'bi-calendar2-check'
		},
		{
			title: 'Pre-employment health checkups',
			description: 'A check for every new joiner before duties begin, so each person starts fit for the work.',
			icon: 'bi-person-add'
		},
		{
			title: 'Exit health checkups',
			description: 'A final check when someone leaves, so their health record is closed and handed over properly.',
			icon: 'bi-person-dash'
		}
	];

	slideConfig: any;
	slideConfigLTR: any;

	private activeTimer: any;

	constructor(
		private companyInfoService: CompanyInfoService
	) { }

	ngOnInit(): void {
		this.getCorporateClientsFromJson();

		this.slideConfig = { ...sliderConfig, rtl: true };
    	this.slideConfigLTR = { ...sliderConfig, rtl: false };

		this.startRandomHighlight();
	}

	getCorporateClientsFromJson() {
		this.companyInfoService.getCorporateClientsFromJson().subscribe(res => {
			this.clients = res.data.filter((c:any) => c.isActive);

			// .filter(c => c.isActive)
			// .sort((a, b) => a.order - b.order);
		});
	}



// 	startRandomHighlight() {
//     this.activeTimer = setInterval(() => {
//       // 1. Find all visible slide cards across both sliders
//       const cards = document.querySelectorAll('.client-pulse-card.slick-active');
      
//       if (cards.length > 0) {
//         // 2. Remove 'active' class from everyone first
//         cards.forEach(card => card.classList.remove('active'));

//         // 3. Pick a random index
//         const randomIndex = Math.floor(Math.random() * cards.length);
//         const selectedCard = cards[randomIndex];

//         // 4. Add the active class
//         selectedCard.classList.add('active');

//         // 5. Remove it after 1 second (creating the pulse effect)
//         setTimeout(() => {
//           selectedCard.classList.remove('active');
//         }, 1000);
//       }
//     }, 2000); // Trigger every 2 seconds for a balanced rhythm
//   }



  startRandomHighlight() {
	this.activeTimer = setInterval(() => {
		const cards = document.querySelectorAll('.client-pulse-card.slick-active');
		
		if (cards.length > 2) {
			// 1. Remove 'active' class from everyone first
			cards.forEach(card => card.classList.remove('active'));

			// 2. Pick the first random card
			const index1 = Math.floor(Math.random() * cards.length);
			
			// 3. Pick the second random card (ensuring it's different)
			let index2 = Math.floor(Math.random() * cards.length);
			while (index2 === index1) {
			index2 = Math.floor(Math.random() * cards.length);
			}

			const card1 = cards[index1];
			const card2 = cards[index2];

			// 4. Add the active class to both
			card1.classList.add('active');
			card2.classList.add('active');

			// 5. Remove after 1 second
			setTimeout(() => {
			card1.classList.remove('active');
			card2.classList.remove('active');
			}, 1000);
		}
	}, 2000); 
	}

  ngOnDestroy() {
    if (this.activeTimer) {
      clearInterval(this.activeTimer);
    }
  }
}