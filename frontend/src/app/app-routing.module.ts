import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { VisitorLogComponent } from './components/visitor-log/visitor-log.component';
import { ResidentApprovalComponent } from './components/resident-approval/resident-approval.component';
import { ParcelLogComponent } from './components/parcel-log/parcel-log.component';
import { ResidentParcelComponent } from './components/resident-parcel/resident-parcel.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { UserManagementComponent } from './components/user-management/user-management.component';
import { AuthGuard } from './guards/auth.guard';
import { RoleGuard } from './guards/role.guard';

const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  {
    path: 'visitor/log',
    component: VisitorLogComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['Security Guard'] }
  },
  {
    path: 'visitor/approval',
    component: ResidentApprovalComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['Resident'] }
  },
  {
    path: 'parcel/log',
    component: ParcelLogComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['Security Guard'] }
  },
  {
    path: 'parcel/tracking',
    component: ResidentParcelComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['Resident'] }
  },
  {
    path: 'admin/dashboard',
    component: AdminDashboardComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['Admin'] }
  },
  {
    path: 'admin/users',
    component: UserManagementComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['Admin'] }
  },
  { path: '**', redirectTo: '/login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

