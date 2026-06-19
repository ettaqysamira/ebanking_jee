import { Component, OnInit } from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {CustomerService} from "../services/customer.service";
import {catchError, map, Observable, throwError} from "rxjs";
import {Customer} from "../model/customer.model";
import {FormBuilder, FormGroup} from "@angular/forms";
import {Router} from "@angular/router";

@Component({
  selector: 'app-customers',
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.css']
})
export class CustomersComponent implements OnInit {
  customers! : Observable<Array<Customer>>;
  errorMessage!: string;
  searchFormGroup : FormGroup | undefined;
  
  editingCustomerId: number | null = null;
  editCustomerData: any = { name: '', email: '' };

  constructor(private customerService : CustomerService, private fb : FormBuilder, private router : Router) { }

  ngOnInit(): void {
    this.searchFormGroup=this.fb.group({
      keyword : this.fb.control("")
    });
    this.handleSearchCustomers();
  }
  handleSearchCustomers() {
    let kw=this.searchFormGroup?.value.keyword;
    this.customers=this.customerService.searchCustomers(kw).pipe(
      catchError(err => {
        this.errorMessage=err.message;
        return throwError(err);
      })
    );
  }

  handleDeleteCustomer(c: Customer) {
    let conf = confirm("Are you sure?");
    if(!conf) return;
    this.customerService.deleteCustomer(c.id).subscribe({
      next : (resp) => {
        this.handleSearchCustomers();
      },
      error : err => {
        console.log(err);
      }
    })
  }

  handleCustomerAccounts(customer: Customer) {
    this.router.navigateByUrl("/customer-accounts/"+customer.id,{state :customer});
  }

  handleStartEdit(c: Customer) {
    this.editingCustomerId = c.id;
    this.editCustomerData = { name: c.name, email: c.email };
  }

  handleCancelEdit() {
    this.editingCustomerId = null;
    this.editCustomerData = { name: '', email: '' };
  }

  handleSaveEdit(c: Customer) {
    const updatedCustomer = { ...c, ...this.editCustomerData };
    this.customerService.updateCustomer(c.id, updatedCustomer).subscribe({
      next: () => {
        this.editingCustomerId = null;
        this.handleSearchCustomers();
      },
      error: (err) => {
        console.error(err);
        alert("Failed to update customer");
      }
    });
  }
}

