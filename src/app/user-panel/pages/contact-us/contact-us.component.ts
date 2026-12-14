import { Component, OnInit } from '@angular/core';
import { CompanyInfoService } from '../../services/companyInfo.service';
import { HttpClient } from '@angular/common/http';
import { NgForm } from '@angular/forms';
import { SweetToastService } from '../../../admin-panel/_core/service/sweet-toast.service';

interface ContactItem {
  icon: string;
  label: string;
  link: string;
}

@Component({
  selector: 'app-contact-us',
  templateUrl: './contact-us.component.html',
  styleUrl: './contact-us.component.css'
})
export class ContactUsComponent implements OnInit{
  companyData:any = {};

  contactItems: ContactItem[] = [
    { icon: 'bi-telephone', label: '+880-1XXX-XXXXXX', link: 'tel:+8801XXXXXXXX' },
    { icon: 'bi-chat-dots', label: 'WhatsApp', link: 'https://wa.me/8801XXXXXXXX' },
    { icon: 'bi-envelope', label: 'info@p2phc.health', link: 'mailto:info@p2phc.health' }
  ];

  // Form Models
  public contactForm = {
    name: '',
    email: '',
    phone: '',
    message: ''
  };


  constructor(
    private companyInfo: CompanyInfoService,
    private http: HttpClient,
    private toastr: SweetToastService,
  ){}


  ngOnInit(){
    this.getCompanyInfoFromLocalStorage();
  }

  public isSubmitting = false;

  public onSubmitMessage(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }
    if (this.isSubmitting) return;

    const payload = {
      userName: this.contactForm.name.trim(),
      userEmail: this.contactForm.email.trim(),
      userPhone: this.contactForm.phone.trim(),
      userMessage: this.contactForm.message.trim()
    };

    this.isSubmitting = true;
    this.companyInfo.sendContactMessage(payload).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.toastr.success('Thank you! Your message has been sent. We will get back to you soon.');
        form.resetForm();
        this.contactForm = { name: '', email: '', phone: '', message: '' };
      },
      error: (err) => {
        this.isSubmitting = false;
        if (err.status === 429) {
          this.toastr.error(typeof err.error === 'string' ? err.error : 'Too many messages, please try again later');
        } else if (err.status === 400 && err.error?.errors?.length) {
          this.toastr.error(err.error.errors[0].msg);
        } else {
          this.toastr.error('Message sending failed, please try again');
        }
        console.error(err);
      }
    });
  }

  public readonly encodeURIComponent = encodeURIComponent;

  /** Last two words of the address, e.g. "Chattogram, Bangladesh" */
  public get shortAddress(): string {
    const words = String(this.companyData?.address || '').trim().split(/\s+/).filter(Boolean);
    return words.slice(-2).join(' ').replace(/[,.;]+$/, '');
  }

  getCompanyInfoList(){
    this.companyInfo.getCompanyInfoList({}).subscribe(
      (res) => {
        this.companyData = res.data.rows[0] ? res.data.rows[0] : {};
        
        if (this.companyData && Object.keys(this.companyData).length > 0) {
          localStorage.setItem('companyInfo', JSON.stringify(this.companyData));
        }
      }
    )
  }

  getCompanyInfoFromLocalStorage(){
    const savedCompanyInfo = localStorage.getItem('companyInfo');
    if (savedCompanyInfo) {
      this.companyData = JSON.parse(savedCompanyInfo);
    }
    else{
      this.getCompanyInfoList();
    }
  }
}