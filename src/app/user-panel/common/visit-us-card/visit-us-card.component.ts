import { Component, Input, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-visit-us-card',
  templateUrl: './visit-us-card.component.html',
  styleUrl: './visit-us-card.component.css'
})
export class VisitUsCardComponent implements OnInit {
  @Input() bgImg?: string;

  // Your Google Maps Embed URL (usually from an API or constant)
  @Input() mapUrl: string = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3690.6507239560647!2d91.78644257529338!3d22.329045479666046!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x30acd90035e9db15%3A0x5c9a391ec278bbfd!2sP2P%20HEALTH%20CARE%20PLC!5e0!3m2!1sen!2sbd!4v1776772216852!5m2!1sen!2sbd";
  
  safeMapUrl!: SafeResourceUrl;

  constructor(private sanitizer: DomSanitizer) {}

  ngOnInit(): void {
    this.safeMapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.mapUrl);
  }

}
