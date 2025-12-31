import { Component, OnInit, OnDestroy } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { VisitorService } from '../../services/visitor.service';
import { NotificationService } from '../../services/notification.service';
import { ErrorHandler } from '../../utils/error-handler';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-resident-approval',
  templateUrl: './resident-approval.component.html',
  styleUrls: ['./resident-approval.component.scss']
})
export class ResidentApprovalComponent implements OnInit, OnDestroy {
  visitors: any[] = [];
  pendingVisitors: any[] = [];
  allVisitors: any[] = [];
  isLoading = false;
  selectedTab = 0;
  private notificationSubscription?: Subscription;

  constructor(
    private visitorService: VisitorService,
    private notificationService: NotificationService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadVisitors();
    // Start polling for notifications (if not already started)
    this.notificationService.startPolling();
    
    // Subscribe to notifications
    this.notificationSubscription = this.notificationService.notifications$.subscribe(notifications => {
      const unreadVisitors = notifications.filter(n => n.type === 'visitor' && !n.read);
      if (unreadVisitors.length > 0) {
        // Show notification for new visitors (only show the latest one)
        const latest = unreadVisitors[0];
        const snackBarRef = this.snackBar.open(latest.message, 'View', { 
          duration: 5000,
          panelClass: ['notification-snackbar']
        });
        
        snackBarRef.onAction().subscribe(() => {
          this.selectedTab = 0;
          this.loadVisitors();
          // Mark notification as read
          this.notificationService.markAsRead(latest.id);
        });
        
        // Mark as read after showing
        this.notificationService.markAsRead(latest.id);
      }
    });
  }

  ngOnDestroy() {
    if (this.notificationSubscription) {
      this.notificationSubscription.unsubscribe();
    }
    this.notificationService.stopPolling();
  }

  loadVisitors() {
    this.isLoading = true;
    this.visitorService.getVisitors().subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.allVisitors = response.data;
          this.pendingVisitors = response.data.filter((v: any) => 
            v.status === 'New' || v.status === 'Waiting for Approval'
          );
        }
      },
      error: (error) => {
        this.isLoading = false;
        const message = ErrorHandler.getErrorMessage(error);
        this.snackBar.open(message, 'Close', { duration: 5000, panelClass: ['error-snackbar'] });
      }
    });
  }

  approveVisitor(visitor: any) {
    this.visitorService.updateVisitorStatus(visitor.id, 'Approved').subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open(response.message || 'Visitor approved successfully!', 'Close', { 
            duration: 4000,
            panelClass: ['success-snackbar']
          });
          this.loadVisitors();
        }
      },
      error: (error) => {
        const message = ErrorHandler.getErrorMessage(error);
        this.snackBar.open(message, 'Close', { duration: 5000, panelClass: ['error-snackbar'] });
      }
    });
  }

  rejectVisitor(visitor: any) {
    this.visitorService.updateVisitorStatus(visitor.id, 'Rejected').subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open(response.message || 'Visitor rejected successfully!', 'Close', { 
            duration: 4000,
            panelClass: ['success-snackbar']
          });
          this.loadVisitors();
        }
      },
      error: (error) => {
        const message = ErrorHandler.getErrorMessage(error);
        this.snackBar.open(message, 'Close', { duration: 5000, panelClass: ['error-snackbar'] });
      }
    });
  }

  getStatusColor(status: string): string {
    const statusColors: any = {
      'New': 'primary',
      'Waiting for Approval': 'accent',
      'Approved': 'warn',
      'Rejected': '',
      'Entered': 'primary',
      'Exited': ''
    };
    return statusColors[status] || '';
  }
}


