import { Component, ElementRef, EventEmitter, inject, Input, Output } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';

export interface JoinCommunityPayload {
  name: string;
  mobile: string;
  email: string | null;
  topic: string | null;
  question: string | null;
}

type FieldKey = 'name' | 'mobile' | 'email' | 'topic' | 'question';

interface JoinField {
  key: FieldKey;
  label: string;
  type: 'text' | 'tel' | 'email' | 'textarea';
  theme: 'blue' | 'green' | 'coral';
  maxlength: number;
  required?: boolean;
  autocomplete?: string;
  hint?: string;
  errors: { required?: string; pattern?: string; email?: string };
}

const BD_MOBILE = /^(?:\+?88)?01[3-9]\d{8}$/;   // 01XXXXXXXXX


@Component({
  selector: 'app-community-join-form',
  templateUrl: './community-join-form.component.html',
  styleUrl: './community-join-form.component.css'
})
export class CommunityJoinFormComponent {
  /** parent sets true while the API call is running */
  @Input() submitting = false;
  @Output() joinCommunity = new EventEmitter<JoinCommunityPayload>();

  private readonly fb = inject(FormBuilder);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** true after the first submit attempt, so every error shows at once */
  submitted = false;

  /** all visible text lives here (Bengali from your screenshot in the comments) */
  readonly copy = {
    title: 'Join the community',
    subtitle: 'Give your name and mobile number and we will tell you about the next meeting or session.',
    submit: 'Join',
    submitting: 'Joining…',
  };

  readonly fields: JoinField[] = [
    {
      key: 'name', label: 'Name', type: 'text', theme: 'blue',
      maxlength: 100, required: true, autocomplete: 'name',
      errors: { required: 'Please enter your name.' },
    },
    {
      key: 'mobile', label: 'Mobile number', type: 'tel', theme: 'green',
      maxlength: 14, required: true, autocomplete: 'tel',
      errors: { required: 'Please enter your mobile number.', pattern: 'Enter a valid mobile number, e.g. 01XXXXXXXXX.' },
    },
    {
      key: 'email', label: 'Email', type: 'email', theme: 'coral',
      maxlength: 150, autocomplete: 'email',
      errors: { email: 'Enter a valid email address.' },
    },
    {
      key: 'topic', label: 'Topic for the next discussion', type: 'text', theme: 'blue',
      maxlength: 150,
      errors: {},
    },
    {
      key: 'question', label: 'Your question for the expert', type: 'textarea', theme: 'coral',
      maxlength: 500,
      hint: 'Ask general questions. Please do not share personal reports or sensitive health information.',
      errors: {},
    },
  ];

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
    mobile: ['', [Validators.required, Validators.pattern(BD_MOBILE)]],
    email: ['', [Validators.email, Validators.maxLength(150)]],
    topic: ['', [Validators.maxLength(150)]],
    question: ['', [Validators.maxLength(500)]],
  });

  /** show an error after the user leaves the field, or after a submit attempt */
  invalid(key: FieldKey): boolean {
    const c = this.form.controls[key];
    return c.invalid && (c.touched || this.submitted);
  }

  errorText(f: JoinField): string {
    const e = this.form.controls[f.key].errors;
    if (!e) return '';
    if (e['required']) return f.errors.required ?? '';
    if (e['pattern']) return f.errors.pattern ?? f.errors.required ?? '';
    if (e['email']) return f.errors.email ?? '';
    return '';
  }

  describedBy(f: JoinField): string | null {
    const ids = [
      this.invalid(f.key) ? `jc-${f.key}-error` : '',
      f.hint ? `jc-${f.key}-hint` : '',
    ].filter(Boolean);
    return ids.length ? ids.join(' ') : null;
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
    this.joinCommunity.emit({
      name: v.name.trim(),
      mobile: v.mobile.trim(),
      email: v.email.trim() || null,
      topic: v.topic.trim() || null,
      question: v.question.trim() || null,
    });
  }

  /** call from the parent after a successful save */
  reset(): void {
    this.form.reset({ name: '', mobile: '', email: '', topic: '', question: '' });
    this.submitted = false;
  }

  private focusFirstInvalid(): void {
    const first = this.fields.find(f => this.form.controls[f.key].invalid);
    if (first) this.host.nativeElement.querySelector<HTMLElement>(`#jc-${first.key}`)?.focus();
  }
}