import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrl: './search-bar.component.css'
})
export class SearchBarComponent {
  @Input() departmentList: any[] = [];
  @Input() specialityList: any[] = [];

  // Values captured from the UI
  selectedDept: string = '';
  selectedSpeciality: string = '';
  searchQuery: string = '';

  @Output() onSearch = new EventEmitter<any>();

  handleSearch() {
    const searchData = {
      department: this.selectedDept,
      speciality: this.selectedSpeciality,
      query: this.searchQuery
    };
    this.onSearch.emit(searchData);
  }
}
