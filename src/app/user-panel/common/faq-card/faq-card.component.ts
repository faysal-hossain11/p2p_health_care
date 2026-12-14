import { Component, Input } from '@angular/core';

export interface FAQ {
  id: number;
  order: number;
  isActive: boolean;
  question: string;
  answer: string;
}

@Component({
  selector: 'app-faq-card',
  templateUrl: './faq-card.component.html',
  styleUrl: './faq-card.component.css'
})
export class FaqCardComponent {
    @Input() faqData: FAQ[] = [];
}