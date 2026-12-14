import { DOCUMENT } from '@angular/common';
import { Component, ElementRef, HostListener, Inject, OnDestroy, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { Subscription, filter } from 'rxjs';

@Component({
	selector: 'app-navigation',
	templateUrl: './navigation.component.html',
	styleUrl: './navigation.component.css'
})
export class NavigationComponent implements OnInit, OnDestroy {
	activeMenu: string | null = null;
	isHomePage = false;
	isScrolled = false;
	private routerSub!: Subscription;

	constructor(
		private eRef: ElementRef,
		private router: Router,
		@Inject(DOCUMENT) private document: Document
	) { }

	ngOnInit() {
		// Check route on initial load and on every navigation end
		this.checkRoute(this.router.url);

		this.routerSub = this.router.events.pipe(
			filter(event => event instanceof NavigationEnd)
		).subscribe((event: any) => {
			this.checkRoute(event.urlAfterRedirects);
		});
	}

	ngOnDestroy() {
		if (this.routerSub) {
			this.routerSub.unsubscribe();
		}
	}

	private checkRoute(url: string) {
		// Returns true if we are on the root homepage '/'
		this.isHomePage = url === '/' || url === '/home' || url.split('?')[0] === '/';
		this.updateGlobalScrollState();
	}

	// Listen to window scroll events
	@HostListener('window:scroll', [])
	onWindowScroll() {
		// If scrolled past 20px, set isScrolled to true
		const scrollTop = window.pageYOffset || this.document.documentElement.scrollTop || this.document.body.scrollTop || 0;
		this.isScrolled = scrollTop > 20;
		this.updateGlobalScrollState();
	}

	// Optional: Pushes classes up to body if your top-bar is a separate component
	private updateGlobalScrollState() {
		const body = this.document.body;
		if (this.isHomePage && !this.isScrolled) {
			body.classList.add('on-top-home');
		} else {
			body.classList.remove('on-top-home');
		}
	}

	toggleMenu(menu: string, event: Event) {
		event.preventDefault();
		event.stopPropagation();
		this.activeMenu = this.activeMenu === menu ? null : menu;
	}

	@HostListener('document:click', ['$event'])
	clickOutside(event: Event) {
		if (!this.eRef.nativeElement.contains(event.target)) {
			this.activeMenu = null;
		}
	}
}