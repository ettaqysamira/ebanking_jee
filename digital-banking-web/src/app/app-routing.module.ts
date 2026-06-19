import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {CustomersComponent} from "./customers/customers.component";
import {AccountsComponent} from "./accounts/accounts.component";
import {NewCustomerComponent} from "./new-customer/new-customer.component";
import {CustomerAccountsComponent} from "./customer-accounts/customer-accounts.component";
import {LoginComponent} from "./login/login.component";
import {ProfileComponent} from "./profile/profile.component";
import {DashboardComponent} from "./dashboard/dashboard.component";
import {AuthGuard} from "./guards/auth.guard";

const routes: Routes = [
  { path :"login", component : LoginComponent},
  { path :"dashboard", component : DashboardComponent, canActivate: [AuthGuard]},
  { path :"customers", component : CustomersComponent, canActivate: [AuthGuard]},
  { path :"accounts", component : AccountsComponent, canActivate: [AuthGuard]},
  { path :"new-customer", component : NewCustomerComponent, canActivate: [AuthGuard]},
  { path :"customer-accounts/:id", component : CustomerAccountsComponent, canActivate: [AuthGuard]},
  { path :"profile", component : ProfileComponent, canActivate: [AuthGuard]},
  { path :"", redirectTo: "/dashboard", pathMatch: "full"}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

