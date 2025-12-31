import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth.service';
import { ErrorHandler } from '../../utils/error-handler';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    public authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    // Redirect if already logged in
    if (this.authService.isAuthenticated()) {
      this.redirectBasedOnRole();
    }

    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onLogin() {
    if (this.loginForm.invalid) {
      return;
    }

    this.isLoading = true;
    const { email, password } = this.loginForm.value;

    this.authService.login(email, password).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.snackBar.open(response.message || 'Login successful!', 'Close', { 
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.redirectBasedOnRole();
        }
      },
      error: (error) => {
        this.isLoading = false;
        const message = ErrorHandler.getErrorMessage(error);
        this.snackBar.open(message, 'Close', { duration: 5000, panelClass: ['error-snackbar'] });
      }
    });
  }


  private redirectBasedOnRole() {
    const user = this.authService.getCurrentUser();
    if (!user) return;

    switch (user.role) {
      case 'Resident':
        this.router.navigate(['/visitor/approval']);
        break;
      case 'Security Guard':
        this.router.navigate(['/visitor/log']);
        break;
      case 'Admin':
        this.router.navigate(['/admin/dashboard']);
        break;
      default:
        this.router.navigate(['/login']);
    }
  }
}

