import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../service/auth.service';

@Component({
	selector: 'app-login',
	templateUrl: './login.component.html',
	styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

	public form!: FormGroup;
	private formSubmitAttempt: boolean = false;
	isLoading: boolean = false;
	errorMgs: any;
	loggedUserInfo: any;
	public passwordFieldType: string = 'password'; // Initially, password is hidden
	public passwordVisibilityIcon: string = 'fa-solid fa-eye-slash'; // Icon for showing hidden password


	constructor(
		private fb: FormBuilder,
		private authService: AuthService,
		// public form: FormGroup
	) { 
		this.form = this.fb.group({
			userName: ['', Validators.required],
			password: ['', Validators.required]
		});
	}

	ngOnInit(): void {

		this.loggedUserInfo = this.authService.getLoggedUserInfo();
		this.errorMgs = null;
		// this.createLoginForm();
		this.isLoadingStatus();
		this.isMessStatus();

	}
	togglePasswordVisibility() {
		this.passwordFieldType = this.passwordFieldType === 'password' ? 'text' : 'password'; // Toggle input type
		this.passwordVisibilityIcon = this.passwordFieldType === 'password' ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'; // Toggle icon
	}

	createLoginForm(): void {
		this.form = this.fb.group({
			userName: ['', Validators.required],
			password: ['', Validators.required]
		});
	}

	isFieldInvalid(field: any) {
		return (
			(!this.form?.get(field)?.valid && this.form?.get(field)?.touched) ||
			(this.form?.get(field)?.untouched && this.formSubmitAttempt)
		);
	}


	logout() {
		this.authService.logout();
	}


	isLoadingStatus(): void {
		this.authService.loadingStatus().subscribe(isLoading => this.isLoading = isLoading);
	}

	isMessStatus(): void {
		this.authService.messStatus().subscribe(errorMgs => this.errorMgs = errorMgs);
	}

	clearErrorMg() {
		this.errorMgs = null;
	}

	onSubmit() {

		// console.log('Submit=>', this.form.value);

		if (this.form?.valid) {
			this.authService.obtainAccessToken(this.form.value);
		}

		this.formSubmitAttempt = true;
	}




	isPasswordVisible: boolean = false;

	togglePw(): void {
		this.isPasswordVisible = !this.isPasswordVisible;
	}

	// Handle form submission
	createAccount(): void {
		// console.log('Account creation triggered');
	}
}
