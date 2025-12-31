import { Component, OnInit } from '@angular/core';
import { VisitorService } from '../../services/visitor.service';
import { ParcelService } from '../../services/parcel.service';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {
  visitors: any[] = [];
  parcels: any[] = [];
  users: any[] = [];
  stats = {
    totalVisitors: 0,
    totalParcels: 0,
    totalUsers: 0,
    pendingApprovals: 0,
    pendingAcknowledged: 0
  };
  isLoading = false;

  constructor(
    private visitorService: VisitorService,
    private parcelService: ParcelService,
    private userService: UserService
  ) {}

  ngOnInit() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.isLoading = true;

    // Load visitors
    this.visitorService.getVisitors().subscribe({
      next: (response) => {
        if (response.success) {
          this.visitors = response.data;
          this.stats.totalVisitors = response.data.length;
          this.stats.pendingApprovals = response.data.filter((v: any) => 
            v.status === 'New' || v.status === 'Waiting for Approval'
          ).length;
        }
      },
      error: (error) => {
        console.error('Error loading visitors:', error);
      }
    });

    // Load parcels
    this.parcelService.getParcels().subscribe({
      next: (response) => {
        if (response.success) {
          this.parcels = response.data;
          this.stats.totalParcels = response.data.length;
          this.stats.pendingAcknowledged = response.data.filter((p: any) => 
            p.status === 'Received'
          ).length;
        }
      },
      error: (error) => {
        console.error('Error loading parcels:', error);
      }
    });

    // Load users
    this.userService.getAllUsers().subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.users = response.data;
          this.stats.totalUsers = response.data.length;
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error loading users:', error);
      }
    });
  }

  getUsersByRole(role: string): number {
    return this.users.filter(u => u.role === role).length;
  }

  getStatusCount(type: string, status: string): number {
    if (type === 'visitor') {
      return this.visitors.filter((v: any) => v.status === status).length;
    } else {
      return this.parcels.filter((p: any) => p.status === status).length;
    }
  }

  getStatusColor(status: string): string {
    const statusColors: any = {
      'New': 'primary',
      'Approved': 'warn',
      'Entered': 'primary',
      'Exited': '',
      'Received': 'primary',
      'Acknowledged': 'accent',
      'Collected': 'warn'
    };
    return statusColors[status] || '';
  }
}

