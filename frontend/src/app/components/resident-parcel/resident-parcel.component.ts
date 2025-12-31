import { Component, OnInit, OnDestroy } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { ParcelService } from '../../services/parcel.service';
import { NotificationService } from '../../services/notification.service';
import { ErrorHandler } from '../../utils/error-handler';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-resident-parcel',
  templateUrl: './resident-parcel.component.html',
  styleUrls: ['./resident-parcel.component.scss']
})
export class ResidentParcelComponent implements OnInit, OnDestroy {
  parcels: any[] = [];
  pendingParcels: any[] = [];
  allParcels: any[] = [];
  isLoading = false;
  selectedTab = 0;
  private notificationSubscription?: Subscription;

  constructor(
    private parcelService: ParcelService,
    private notificationService: NotificationService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadParcels();
    // Start polling for notifications (if not already started)
    this.notificationService.startPolling();
    
    // Subscribe to notifications
    this.notificationSubscription = this.notificationService.notifications$.subscribe(notifications => {
      const unreadParcels = notifications.filter(n => n.type === 'parcel' && !n.read);
      if (unreadParcels.length > 0) {
        // Show notification for new parcels (only show the latest one)
        const latest = unreadParcels[0];
        const snackBarRef = this.snackBar.open(latest.message, 'View', { 
          duration: 5000,
          panelClass: ['notification-snackbar']
        });
        
        snackBarRef.onAction().subscribe(() => {
          this.selectedTab = 0;
          this.loadParcels();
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

  loadParcels() {
    this.isLoading = true;
    this.parcelService.getParcels().subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.allParcels = response.data;
          this.pendingParcels = response.data.filter((p: any) => p.status === 'Received');
        }
      },
      error: (error) => {
        this.isLoading = false;
        const message = ErrorHandler.getErrorMessage(error);
        this.snackBar.open(message, 'Close', { duration: 5000, panelClass: ['error-snackbar'] });
      }
    });
  }

  acknowledgeParcel(parcel: any) {
    this.parcelService.updateParcelStatus(parcel.id, 'Acknowledged').subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open(response.message || 'Parcel acknowledged successfully!', 'Close', { 
            duration: 4000,
            panelClass: ['success-snackbar']
          });
          this.loadParcels();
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
      'Received': 'primary',
      'Acknowledged': 'accent',
      'Collected': 'warn'
    };
    return statusColors[status] || '';
  }
}


