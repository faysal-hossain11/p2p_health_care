import { Component, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { CommunityJoinFormComponent, JoinCommunityPayload } from './community-join-form/community-join-form.component';
import { CompanyInfoService } from '../../services/companyInfo.service';


interface CommunityFormat {
	theme: 'blue' | 'green' | 'coral';
	icon: string;          // bootstrap-icons class
	title: string;
	description: string;
	tags: string[];
	route?: string;        // optional: makes the whole card a link
}

@Component({
	selector: 'app-health-community',
	templateUrl: './health-community.component.html',
	styleUrl: './health-community.component.css'
})
export class HealthCommunityComponent {
	@ViewChild('join') joinForm?: CommunityJoinFormComponent;
	joining = false;
	selectedTopic: string | null = null;

	topics = [
		{ id: 'diabetes', label: 'Diabetes' },
		{ id: 'heart', label: 'Heart health' },
		{ id: 'womens', label: "Women's health" },
		{ id: 'mental', label: 'Mental wellbeing' },
		{ id: 'nutrition', label: 'Nutrition & lifestyle' },
		{ id: 'child', label: 'Child health' }
	];

	readonly formats: CommunityFormat[] = [
		{
			theme: 'blue',
			icon: 'bi-mic',
			title: 'Health talks',
			description: 'Clear conversations with doctors about prevention and everyday wellbeing.',
			tags: ['Awareness', 'Q&A'],
		},
		{
			theme: 'green',
			icon: 'bi-calendar4-week',
			title: 'Seminars',
			description: 'Focused sessions with specialist insights and audience questions.',
			tags: ['Specialists', 'Open discussion'],
		},
		{
			theme: 'coral',
			icon: 'bi-headphones',
			title: 'Podcasts',
			description: 'Conversations about health, lifestyle and common misconceptions.',
			tags: ['Listen', 'Learn'],
		},
	];

	readonly disclaimer =
		'This space does not offer treatment or diagnosis — you will simply be advised to see a doctor when needed.';



	constructor(
		private companyInfoService: CompanyInfoService,
		private toastr: ToastrService
	) { }

	selectTopic(topicLabel: string) {
		this.selectedTopic = topicLabel;
		this.joinForm?.form.controls.topic.setValue(topicLabel);
	}


	onJoin(payload: JoinCommunityPayload, form: CommunityJoinFormComponent): void {
		if (this.joining) return;
		this.joining = true;

		this.companyInfoService.joinHealthCommunity(payload)
			.pipe(finalize(() => this.joining = false))
			.subscribe({
				next: (response: any) => {
					if (!response?.info?.success) {
						this.toastr.error(response?.info?.message || 'Could not submit. Please try again.');
						return;
					}

					this.toastr.success('You have joined the community. We will let you know about upcoming sessions.');
					form.reset();
				},
				error: (error) => {
					this.toastr.error(error?.error?.info?.message || 'Could not submit. Please try again.');
				}
			});
	}

}
