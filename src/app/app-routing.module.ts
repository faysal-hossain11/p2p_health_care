import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { 
    path: '', 
    loadChildren: () => import('./user-panel/user-panel.module').then(m => m.UserPanelModule) 
  },
  { 
    path: 'dashboard',
    loadChildren: () => import('./admin-panel/admin-panel.module').then(m => m.AdminPanelModule) 
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
