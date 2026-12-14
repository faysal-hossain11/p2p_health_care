import { Component, EventEmitter, Output, Input, inject, ElementRef } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';

export interface ReviewPayload {
  name: string;
  phone: string | null;
  rating: number;
  review: string;
}

const DEFAULT_RATING = 5;

@Component({
  selector: 'app-testimonial-form',
  templateUrl: './testimonial-form.component.html',
  styleUrl: './testimonial-form.component.css'
})

export class TestimonialFormComponent {
  /** parent sets true while the API call is running */
  @Input() submitting = false;
  @Output() submitReview = new EventEmitter<ReviewPayload>();

  private readonly fb = inject(FormBuilder);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly stars = [1, 2, 3, 4, 5];
  readonly maxReview = 1500;
  hover = 0;

  /** true after the first submit attempt, so every error shows at once */
  submitted = false;

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
    phone: ['', [Validators.pattern(/^(?:\+?88)?01[3-9]\d{8}$/)]],   // 01XXXXXXXXX
    rating: [DEFAULT_RATING],
    review: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(this.maxReview)]],
  });

  get rating(): number { return this.form.controls.rating.value; }
  get reviewLength(): number { return this.form.controls.review.value.length; }

  /** show an error after the user leaves the field, or after a submit attempt */
  invalid(control: 'name' | 'phone' | 'review'): boolean {
    const c = this.form.controls[control];
    return c.invalid && (c.touched || this.submitted);
  }

  setRating(value: number): void {
    this.form.controls.rating.setValue(value);
  }

  /** arrow keys / Home / End move the rating, like a native radio group */
  onStarKey(e: KeyboardEvent): void {
    let next = this.rating;
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowUp': next = this.rating + 1; break;
      case 'ArrowLeft':
      case 'ArrowDown': next = this.rating - 1; break;
      case 'Home': next = 1; break;
      case 'End': next = this.stars.length; break;
      default: return;
    }
    e.preventDefault();
    next = Math.min(this.stars.length, Math.max(1, next));
    this.setRating(next);
    setTimeout(() =>
      this.host.nativeElement.querySelector<HTMLElement>(`.star-btn[data-star="${next}"]`)?.focus());
  }

  onSubmit(): void {
    if (this.submitting) return;
    this.submitted = true;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.focusFirstInvalid();
      return;
    }
    const v = this.form.getRawValue();
    this.submitReview.emit({
      name: v.name.trim(),
      phone: v.phone.trim() || null,
      rating: v.rating,
      review: v.review.trim(),
    });
  }

  /** call from the parent after a successful save */
  reset(): void {
    this.form.reset({ name: '', phone: '', rating: DEFAULT_RATING, review: '' });
    this.submitted = false;
    this.hover = 0;
  }

  private focusFirstInvalid(): void {
    const first = (['name', 'phone', 'review'] as const).find(c => this.form.controls[c].invalid);
    if (first) this.host.nativeElement.querySelector<HTMLElement>(`#rv-${first}`)?.focus();
  }
}