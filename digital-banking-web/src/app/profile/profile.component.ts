import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  username: string | null = '';
  roles: string[] = [];
  passwordForm!: FormGroup;
  loading = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  constructor(private fb: FormBuilder, private authService: AuthService) { }

  ngOnInit(): void {
    this.username = this.authService.getUsername();
    this.roles = this.authService.getRoles();

    this.passwordForm = this.fb.group({
      oldPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(4)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(control: AbstractControl): { [key: string]: boolean } | null {
    const newPassword = control.get('newPassword');
    const confirmPassword = control.get('confirmPassword');
    if (newPassword && confirmPassword && newPassword.value !== confirmPassword.value) {
      return { 'mismatch': true };
    }
    return null;
  }

  handleChangePassword(): void {
    if (this.passwordForm.invalid) return;

    this.loading = true;
    this.successMessage = null;
    this.errorMessage = null;

    const data = {
      oldPassword: this.passwordForm.value.oldPassword,
      newPassword: this.passwordForm.value.newPassword
    };

    this.authService.changePassword(data).subscribe({
      next: () => {
        this.loading = false;
        this.successMessage = 'Password updated successfully!';
        this.passwordForm.reset();
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.error || 'Failed to update password. Check your old password.';
        console.error(err);
      }
    });
  }
}
