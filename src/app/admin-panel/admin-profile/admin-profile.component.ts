import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-admin-profile',
  templateUrl: './admin-profile.component.html',
  styleUrls: ['./admin-profile.component.css']
})
export class AdminProfileComponent implements OnInit {
  loggedUserInfo: any;

  constructor(
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.getUserInfo();
  }

  getUserInfo(){
    this.loggedUserInfo = this.authService.getLoggedUserInfo();
    // console.log("this.loggedUserInfo", this.loggedUserInfo)
  }

}
