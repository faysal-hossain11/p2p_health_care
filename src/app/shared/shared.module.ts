import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataTablesModule } from 'angular-datatables';
import { ConfirmationDialogComponent } from './components/confirmation-dialog/confirmation-dialog.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { SafePipe } from '../pipes/safe.pipe';


@NgModule({
  
  declarations: [
    ConfirmationDialogComponent,
    SafePipe
  ],
  imports: [
    CommonModule,
    DataTablesModule,
    NgSelectModule,
    
     
  ],
  exports: [
    DataTablesModule,
    SafePipe
  ],

})
export class SharedModule { }
