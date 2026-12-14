import { Component } from '@angular/core';

@Component({
  selector: 'app-departments',
  templateUrl: './departments.component.html',
  styleUrl: './departments.component.css'
})
export class DepartmentsComponent {

  handleSearchEvent(event: any) {
    if(event.query){
      // console.log("query", event.query);
    }
  
    // const searchData = {
    //   department: this.selectedDept,
    //   speciality: this.selectedSpeciality,
    //   query: this.searchQuery
    // };
    // Perform your API call here
  }
}
