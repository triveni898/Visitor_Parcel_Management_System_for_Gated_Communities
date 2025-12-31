import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './services/auth.service';
import { NotificationService } from './services/notification.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'Visitor & Parcel Management System';
  isAuthenticated = false;
  currentUser: any = null;
  private userSubscription?: Subscription;

  constructor(
    private authService: AuthService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit() {
    this.userSubscription = this.authService.currentUser$.subscribe(user => {
      this.isAuthenticated = !!user;
      this.currentUser = user;
      
      // Start/stop notifications based on authentication and role
      if (user && user.role === 'Resident') {
        // Start polling when Resident logs in
        this.notificationService.startPolling();
      } else {
        // Stop polling for non-Residents or when logged out
        this.notificationService.stopPolling();
      }
    });
  }

  ngOnDestroy() {
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
    }
    this.notificationService.stopPolling();
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  get userRole() {
    return this.currentUser?.role || '';
  }

  get userName() {
    return this.currentUser?.name || '';
  }
}


