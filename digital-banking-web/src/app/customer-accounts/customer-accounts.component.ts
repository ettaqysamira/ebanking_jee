import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { Customer } from "../model/customer.model";
import { CustomerService } from '../services/customer.service';
import { AccountsService } from '../services/accounts.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-customer-accounts',
  templateUrl: './customer-accounts.component.html',
  styleUrls: ['./customer-accounts.component.css']
})
export class CustomerAccountsComponent implements OnInit {
  customerId!: number;
  customer!: Customer;
  accounts: any[] = [];
  errorMessage: string | null = null;
  
  accountForm!: FormGroup;
  loading = false;
  successMessage: string | null = null;

  constructor(
    private route: ActivatedRoute, 
    private router: Router,
    private customerService: CustomerService,
    private accountsService: AccountsService,
    private fb: FormBuilder
  ) {
    this.customer = this.router.getCurrentNavigation()?.extras.state as Customer;
  }

  ngOnInit(): void {
    this.customerId = this.route.snapshot.params['id'];
    this.fetchAccounts();

    this.accountForm = this.fb.group({
      accountType: ['CURRENT', Validators.required],
      balance: [0, [Validators.required, Validators.min(0)]],
      overDraft: [0],
      interestRate: [0]
    });

    // Update validators dynamically based on type selection
    this.accountForm.get('accountType')?.valueChanges.subscribe(type => {
      if (type === 'CURRENT') {
        this.accountForm.get('overDraft')?.setValidators([Validators.required, Validators.min(0)]);
        this.accountForm.get('interestRate')?.clearValidators();
      } else {
        this.accountForm.get('interestRate')?.setValidators([Validators.required, Validators.min(0)]);
        this.accountForm.get('overDraft')?.clearValidators();
      }
      this.accountForm.get('overDraft')?.updateValueAndValidity();
      this.accountForm.get('interestRate')?.updateValueAndValidity();
    });
  }

  fetchAccounts(): void {
    this.customerService.getCustomerAccounts(this.customerId).subscribe({
      next: (data) => {
        this.accounts = data;
      },
      error: (err) => {
        this.errorMessage = "Failed to load customer accounts: " + err.message;
        console.error(err);
      }
    });
  }

  handleCreateAccount(): void {
    if (this.accountForm.invalid) return;

    this.loading = true;
    this.successMessage = null;
    this.errorMessage = null;

    const val = this.accountForm.value;
    if (val.accountType === 'CURRENT') {
      this.accountsService.saveCurrentAccount(val.balance, val.overDraft, this.customerId).subscribe({
        next: () => {
          this.loading = false;
          this.successMessage = "Current Account created successfully!";
          this.accountForm.reset({ accountType: 'CURRENT', balance: 0, overDraft: 0, interestRate: 0 });
          this.fetchAccounts();
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage = "Failed to create account: " + err.message;
        }
      });
    } else {
      this.accountsService.saveSavingAccount(val.balance, val.interestRate, this.customerId).subscribe({
        next: () => {
          this.loading = false;
          this.successMessage = "Saving Account created successfully!";
          this.accountForm.reset({ accountType: 'SAVING', balance: 0, overDraft: 0, interestRate: 0 });
          this.fetchAccounts();
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage = "Failed to create account: " + err.message;
        }
      });
    }
  }
}
