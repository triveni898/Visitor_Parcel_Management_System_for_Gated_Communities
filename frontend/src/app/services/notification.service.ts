import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, interval, Subscription } from 'rxjs';
import { AuthService } from './auth.service';
import { VisitorService } from './visitor.service';
import { ParcelService } from './parcel.service';
import { switchMap, startWith } from 'rxjs/operators';

export interface Notification {
  id: string;
  type: 'visitor' | 'parcel';
  message: string;
  data: any;
  timestamp: Date;
  read: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  public notifications$ = this.notificationsSubject.asObservable();
  private pollingSubscription?: Subscription;
  private lastVisitorCheck: Date | null = null;
  private lastParcelCheck: Date | null = null;

  constructor(
    private authService: AuthService,
    private visitorService: VisitorService,
    private parcelService: ParcelService
  ) {}

  startPolling() {
    // Only poll for residents
    const user = this.authService.getCurrentUser();
    if (!user || user.role !== 'Resident') {
      console.log('Notification polling skipped: User is not a Resident');
      return;
    }

    // Prevent multiple polling subscriptions
    if (this.pollingSubscription && !this.pollingSubscription.closed) {
      console.log('Notification polling already running');
      return;
    }

    console.log('Starting notification polling for Resident');
    
    // Poll every 10 seconds for new visitors and parcels
    this.pollingSubscription = interval(10000)
      .pipe(startWith(0))
      .subscribe(() => {
        console.log('Polling for new visitors and parcels...');
        this.checkForNewVisitors();
        this.checkForNewParcels();
      });
  }

  stopPolling() {
    if (this.pollingSubscription && !this.pollingSubscription.closed) {
      console.log('Stopping notification polling');
      this.pollingSubscription.unsubscribe();
      this.pollingSubscription = undefined;
    }
  }

  private checkForNewVisitors() {
    this.visitorService.getVisitors().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          const visitors = response.data;
          const now = new Date();
          
          // Filter for pending approval visitors created after last check
          const pendingVisitors = visitors.filter((v: any) => {
            const createdDate = new Date(v.created_at);
            return (v.status === 'New' || v.status === 'Waiting for Approval') &&
                   (!this.lastVisitorCheck || createdDate > this.lastVisitorCheck);
          });

          pendingVisitors.forEach((visitor: any) => {
            this.addNotification({
              id: `visitor-${visitor.id}`,
              type: 'visitor',
              message: `New visitor "${visitor.name}" is waiting for approval`,
              data: visitor,
              timestamp: new Date(visitor.created_at),
              read: false
            });
          });

          // Update last check time
          this.lastVisitorCheck = now;
        }
      },
      error: (error) => {
        console.error('Error checking for new visitors:', error);
      }
    });
  }

  private checkForNewParcels() {
    this.parcelService.getParcels().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          const parcels = response.data;
          const now = new Date();
          
          // Filter for new parcels created after last check
          const newParcels = parcels.filter((p: any) => {
            const createdDate = new Date(p.created_at);
            return p.status === 'Received' &&
                   (!this.lastParcelCheck || createdDate > this.lastParcelCheck);
          });

          newParcels.forEach((parcel: any) => {
            this.addNotification({
              id: `parcel-${parcel.id}`,
              type: 'parcel',
              message: `New parcel "${parcel.name}" has been received`,
              data: parcel,
              timestamp: new Date(parcel.created_at),
              read: false
            });
          });

          // Update last check time
          this.lastParcelCheck = now;
        }
      },
      error: (error) => {
        console.error('Error checking for new parcels:', error);
      }
    });
  }

  private addNotification(notification: Notification) {
    const currentNotifications = this.notificationsSubject.value;
    
    // Check if notification already exists
    const exists = currentNotifications.some(n => n.id === notification.id);
    if (!exists) {
      console.log('New notification added:', notification.message);
      this.notificationsSubject.next([notification, ...currentNotifications]);
    }
  }

  markAsRead(notificationId: string) {
    const currentNotifications = this.notificationsSubject.value;
    const updatedNotifications = currentNotifications.map(n => 
      n.id === notificationId ? { ...n, read: true } : n
    );
    this.notificationsSubject.next(updatedNotifications);
  }

  markAllAsRead() {
    const currentNotifications = this.notificationsSubject.value;
    const updatedNotifications = currentNotifications.map(n => ({ ...n, read: true }));
    this.notificationsSubject.next(updatedNotifications);
  }

  clearNotification(notificationId: string) {
    const currentNotifications = this.notificationsSubject.value;
    const filteredNotifications = currentNotifications.filter(n => n.id !== notificationId);
    this.notificationsSubject.next(filteredNotifications);
  }

  clearAllNotifications() {
    this.notificationsSubject.next([]);
  }

  getUnreadCount(): Observable<number> {
    return new Observable(observer => {
      this.notifications$.subscribe(notifications => {
        const unreadCount = notifications.filter(n => !n.read).length;
        observer.next(unreadCount);
      });
    });
  }
}

