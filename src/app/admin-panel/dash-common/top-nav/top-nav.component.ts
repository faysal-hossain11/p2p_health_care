import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../service/auth.service';


@Component({
  selector: 'app-top-nav',
  templateUrl: './top-nav.component.html',
  styleUrls: ['./top-nav.component.css']
})
export class TopNavComponent implements OnInit {
  @Output() toggleVal:EventEmitter<any> = new EventEmitter();

  isCollapse!: boolean;

  loggedUserInfo : any;

  constructor(private router: Router, private authService: AuthService ) { }
  
  

  ngOnInit(): void {

    this.loggedUserInfo =  this.authService.getLoggedUserInfo();

    if(!this.loggedUserInfo){

      this.router.navigate([`/`]);
    }

    if(localStorage.getItem("sideBarToggleVal")){
      this.getSideBarVal();
    }else{
      this.isCollapse = false;
    }
    
  }

  toggle() {
    this.isCollapse = !this.isCollapse;

    window.localStorage.setItem("sideBarToggleVal", JSON.stringify(this.isCollapse))

    if (this.isCollapse) {
      this.toggleVal.emit(this.isCollapse);
    } else {
      this.toggleVal.emit(this.isCollapse);
    }
  }

  getSideBarVal(){
    // console.log('sideBarToggleVal', localStorage.getItem("sideBarToggleVal"))

    if(localStorage.getItem("sideBarToggleVal") == 'true'){
      this.isCollapse = true;
      this.toggleVal.emit(this.isCollapse);
    }else{
      this.isCollapse = false;
      this.toggleVal.emit(this.isCollapse);
    }
  }




  logout(){
    this.authService.logout();
  }

}
