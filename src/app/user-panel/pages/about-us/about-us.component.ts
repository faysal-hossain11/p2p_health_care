import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { LookupService } from '../../../admin-panel/_core/service/lookup.service';
import { KeyPointsService } from '../../../admin-panel/_core/service/key-points.service';
import { CompanyInfoService } from '../../services/companyInfo.service';
import { ManagementTeamMember } from '../../common/management-team-card/management-team-card.component';

interface OrganizationMember {
	id: number;
	name: string;
	designation?: string;
	description?: string;
	image?: string;
	imageUrl?: string;
	details?: string[] | string;
}

interface OrganizationGroup {
	id: number;
	title: string;
	subtitle?: string;
	members: OrganizationMember[];
}

interface OrganizationSection {
	id: number;
	title: string;
	subtitle?: string;
	members: OrganizationMember[];
	groups: OrganizationGroup[];
}

interface StatItem {
	value: string;
	label: string;
}

interface AboutFeature {
	title: string;
	description: string;
	icon: string;
	image: string;
}

interface FutureFocus {
	title: string;
	description: string;
	icon: string;
	image: string;
}

interface InfoCard {
	title: string;
	description: string;
	icon: string;
	isHtml?: boolean;
}

interface LogoStoryKeyPoint {
	id: number;
	keyTitle: string;
	shortDescription: string;
	icon?: string;
	photo?: string;
	orderNo?: number;
	activeStatus: number | boolean;
}

@Component({
	selector: 'app-about-us',
	templateUrl: './about-us.component.html',
	styleUrl: './about-us.component.css'
})
export class AboutUsComponent implements OnInit, AfterViewInit, OnDestroy {

	@ViewChild('numbersBand') private numbersBand?: ElementRef<HTMLElement>;

	galleryList: any;
	photoGallery: any;

	stats: StatItem[] = [
		{ value: '60+', label: 'Test Types' },
		{ value: '15', label: 'Service Departments' },
		{ value: '24/7/365', label: 'Emergency Service' }
	];
	displayedStatValues = this.stats.map(({ value }) => value.replace(/\d+/g, '0'));
	private readonly prefersReducedMotion =
		typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
	private numbersObserver?: IntersectionObserver;
	private animationFrameId: number | null = null;

	workSteps: Array<{ title: string; description: string; icon: string }> = [];

	futureFocus: FutureFocus[] = [];

	visionData: any;
	missionData: any;
	objectiveData: any;
	goalData: any;
	aboutData: any;
	lookupTypeList: any;
	ourTechnologyData: any;
	ourValuesData: any;
	ourValuesKeyPoints: Array<{ id: number; icon?: string }> = [];
	ourPromisesData: any;
	howWeWorkData: any;
	whatsNextData: any;
	logoStoryData: any;
	logoStoryKeyPoints: LogoStoryKeyPoint[] = [];
	aboutFeatures: AboutFeature[] = [];
	rightsItems: InfoCard[] = [];

	organizationSections: OrganizationSection[] = [];

	constructor(
		private lookupService: LookupService,
		private keyPointsService: KeyPointsService,
		private companyInfoService: CompanyInfoService,
	) { }

	ngOnInit() {
		this.filterLookupData();
		this.getGalleryList();
		this.loadOrganization();
	}

	ngAfterViewInit(): void {
		if (this.prefersReducedMotion) {
			this.displayedStatValues = this.stats.map(({ value }) => value);
			return;
		}

		if (!this.numbersBand || typeof IntersectionObserver === 'undefined') {
			this.displayedStatValues = this.stats.map(({ value }) => value);
			return;
		}

		this.numbersObserver = new IntersectionObserver(entries => {
			if (entries.some(entry => entry.isIntersecting)) {
				this.numbersObserver?.disconnect();
				this.animateStatValues();
			}
		}, { threshold: 0.25 });
		this.numbersObserver.observe(this.numbersBand.nativeElement);
	}

	ngOnDestroy(): void {
		this.numbersObserver?.disconnect();
		if (this.animationFrameId !== null && typeof window !== 'undefined') {
			window.cancelAnimationFrame(this.animationFrameId);
		}
	}

	private animateStatValues(): void {
		const duration = 1600;
		let startTime: number | undefined;

		const update = (timestamp: number): void => {
			startTime ??= timestamp;
			const progress = Math.min((timestamp - startTime) / duration, 1);
			this.displayedStatValues = this.stats.map(({ value }) =>
				value.replace(/\d+/g, number => String(Math.floor(Number(number) * progress))));

			if (progress < 1) {
				this.animationFrameId = window.requestAnimationFrame(update);
			} else {
				this.animationFrameId = null;
			}
		};

		this.animationFrameId = window.requestAnimationFrame(update);
	}

	private loadOrganization(): void {
		this.companyInfoService.getOrganizationList().subscribe({
			next: res => {
				this.organizationSections = res?.data ?? [];
			},
			error: error => {
				console.error('Failed to load organization sections', error);
				this.organizationSections = [];
			}
		});
	}

	toManagementCard(member: OrganizationMember): ManagementTeamMember {
		const details = Array.isArray(member.details)
			? member.details
			: typeof member.details === 'string' ? [member.details] : [];
		return {
			name: member.name,
			role: member.designation || '',
			photo: member.imageUrl || member.image || '',
			description: member.description || '',
			credentials: details
		};
	}

	getGalleryList() {
		this.companyInfoService.getGalleryList().subscribe((res: any) => {
			this.galleryList = res?.rows;
			this.photoGallery = this.galleryList.filter((item: any) => item.mediaType?.toLowerCase() === 'photo');
		});
	}

	filterLookupData() {
		const reqObj = {
			nos: [1, 77, 88, 103, 104, 107, 108, 110, 111, 112, 113, 116, 117]
		}

		this.lookupService.findByTypeNos(reqObj).subscribe({
			next: res => {
				const lookupData = res?.data ?? [];

				// Vision (88)
				this.visionData = lookupData.find((item: { lookupType: number; }) => item.lookupType === 88);

				// Mission (77)
				this.missionData = lookupData.find((item: { lookupType: number; }) => item.lookupType === 77);

				// Objectives (107)
				this.objectiveData = lookupData.find((item: { lookupType: number; }) => item.lookupType === 107);

				// Goals (104)
				this.goalData = lookupData.find((item: { lookupType: number; }) => item.lookupType === 104);

				// About | Company Overview(1)
				this.aboutData = lookupData.find((item: { lookupType: number; }) => item.lookupType === 1);

				// Our Technology & Equipment (103)
				this.ourTechnologyData = lookupData.find((item: { lookupType: number; }) => item.lookupType === 103);

				// Our Values (108)
				this.ourValuesData = lookupData.find((item: { lookupType: number; }) => item.lookupType === 108);

				this.ourPromisesData = lookupData.find((item: { lookupType: number; }) => item.lookupType === 110);
				if (this.ourPromisesData?.id) {
					this.loadPromiseKeyPoints(this.ourPromisesData.id);
				} else {
					this.aboutFeatures = [];
				}

				this.howWeWorkData = lookupData.find((item: { lookupType: number; }) => item.lookupType === 111);
				if (this.howWeWorkData?.id) {
					this.loadHowWeWorkSteps(this.howWeWorkData.id);
				} else {
					this.workSteps = [];
				}

				this.whatsNextData = lookupData.find((item: { lookupType: number; }) => item.lookupType === 112);
				if (this.whatsNextData?.id) {
					this.loadWhatsNextKeyPoints(this.whatsNextData.id);
				} else {
					this.futureFocus = [];
				}

				// Patient Rights (116) & Staff Rights (117), each managed from its own admin page
				this.rightsItems = [
					{ type: 116, icon: 'bi bi-heart-pulse' },
					{ type: 117, icon: 'bi bi-person-check' }
				]
					.map(({ type, icon }) => this.toInfoCard(
						lookupData.find((item: { lookupType: number; }) => item.lookupType === type), icon))
					.filter((card): card is InfoCard => !!card);

				this.logoStoryData = lookupData.find((item: { lookupType: number; }) => item.lookupType === 113);
				if (this.logoStoryData?.id) {
					this.loadLogoStoryKeyPoints(this.logoStoryData.id);
				} else {
					this.logoStoryKeyPoints = [];
				}
			},
			error: error => {
				console.error('Failed to load Our Promises lookup', error);
				this.aboutFeatures = [];
				this.workSteps = [];
				this.futureFocus = [];
				this.logoStoryKeyPoints = [];
			}
		});
	}

	private loadPromiseKeyPoints(lookupId: number): void {
		this.keyPointsService.getGridById({ id: lookupId }).subscribe({
			next: (res: any) => {
				const keyPoints = (res?.data?.rows ?? [])
					.filter((item: any) => item.activeStatus)
					.sort((a: any, b: any) => (a.orderNo ?? 0) - (b.orderNo ?? 0));

				this.aboutFeatures = keyPoints.map((item: any) => ({
					title: item.keyTitle,
					description: item.shortDescription || '',
					icon: (item.icon || 'bi bi-patch-check').replace(/^bi\s+/, ''),
					image: item.photo || ''
				}));
			},
			error: error => {
				console.error('Failed to load Our Promises key points', error);
				this.aboutFeatures = [];
			}
		});
	}

	private loadHowWeWorkSteps(lookupId: number): void {
		this.keyPointsService.getGridById({ id: lookupId }).subscribe({
			next: (res: any) => {
				this.workSteps = (res?.data?.rows ?? [])
					.filter((item: any) => item.activeStatus)
					.sort((a: any, b: any) => (a.orderNo ?? 0) - (b.orderNo ?? 0))
					.map((item: any) => ({
						title: item.keyTitle,
						description: item.shortDescription || '',
						icon: (item.icon || 'bi bi-check-circle').replace(/^bi\s+/, '')
					}));
			},
			error: error => {
				console.error('Failed to load How We Work key points', error);
				this.workSteps = [];
			}
		});
	}

	private loadWhatsNextKeyPoints(lookupId: number): void {
		this.keyPointsService.getGridById({ id: lookupId }).subscribe({
			next: (res: any) => {
				this.futureFocus = (res?.data?.rows ?? [])
					.filter((item: any) => item.activeStatus)
					.sort((a: any, b: any) => (a.orderNo ?? 0) - (b.orderNo ?? 0))
					.map((item: any) => ({
						title: item.keyTitle,
						description: item.shortDescription || '',
						icon: (item.icon || 'bi bi-lightbulb').replace(/^bi\s+/, ''),
						image: item.photo || ''
					}));
			},
			error: error => {
				console.error('Failed to load Whats Next key points', error);
				this.futureFocus = [];
			}
		});
	}

	/** Mission & Vision cards, shown only when the admin has published them */
	get missionVisionCards(): InfoCard[] {
		const cards: InfoCard[] = [];
		const toCard = (data: any, fallbackTitle: string, fallbackIcon: string): InfoCard | null => {
			if (!data || !data.activeStatus) return null;
			return {
				title: data.lookupTitle || fallbackTitle,
				description: data.shortDescription || data.lookupDescription || '',
				icon: data.icon || fallbackIcon,
				isHtml: true
			};
		};
		const mission = toCard(this.missionData, 'Our Mission', 'bi bi-bullseye');
		const vision = toCard(this.visionData, 'Our Vision', 'bi bi-eye');
		if (mission) cards.push(mission);
		if (vision) cards.push(vision);
		return cards;
	}

	private toInfoCard(data: any, fallbackIcon: string): InfoCard | null {
		if (!data || !data.activeStatus || !data.lookupTitle) return null;
		return {
			title: data.lookupTitle,
			description: data.shortDescription || data.lookupDescription || '',
			icon: data.icon || fallbackIcon,
			isHtml: true
		};
	}

	private loadLogoStoryKeyPoints(lookupId: number): void {
		this.keyPointsService.getGridById({ id: lookupId }).subscribe({
			next: (res: any) => {
				this.logoStoryKeyPoints = (res?.data?.rows ?? [])
					.filter((item: LogoStoryKeyPoint) => item.activeStatus)
					.sort((a: LogoStoryKeyPoint, b: LogoStoryKeyPoint) => (a.orderNo ?? 0) - (b.orderNo ?? 0));
			},
			error: error => {
				console.error('Failed to load The Story of Our Logo key points', error);
				this.logoStoryKeyPoints = [];
			}
		});
	}

}
