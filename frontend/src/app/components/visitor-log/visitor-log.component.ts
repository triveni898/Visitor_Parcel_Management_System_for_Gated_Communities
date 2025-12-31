import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { VisitorService } from '../../services/visitor.service';
import { UserService } from '../../services/user.service';
import { ErrorHandler } from '../../utils/error-handler';

@Component({
  selector: 'app-visitor-log',
  templateUrl: './visitor-log.component.html',
  styleUrls: ['./visitor-log.component.scss']
})
export class VisitorLogComponent implements OnInit {
  visitorForm!: FormGroup;
  visitors: any[] = [];
  residents: any[] = [];
  displayedColumns: string[] = ['name', 'resident_name', 'purpose_description', 'status', 'created_at', 'actions'];
  isLoading = false;
  selectedFile: File | null = null;
  previewUrl: string | null = null;

  constructor(
    private fb: FormBuilder,
    private visitorService: VisitorService,
    private userService: UserService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.visitorForm = this.fb.group({
      resident_id: ['', Validators.required],
      name: ['', Validators.required],
      purpose: ['', Validators.required],
      vehicle_details: ['']
    });

    this.loadResidents();
    this.loadVisitors();
  }

  loadResidents() {
    this.userService.getUsersByRole('Resident').subscribe({
      next: (response) => {
        if (response.success) {
          this.residents = response.data;
        }
      },
      error: (error) => {
        const message = ErrorHandler.getErrorMessage(error);
        this.snackBar.open(message, 'Close', { duration: 5000, panelClass: ['error-snackbar'] });
      }
    });
  }

  loadVisitors() {
    this.isLoading = true;
    this.visitorService.getVisitors().subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.visitors = response.data;
        }
      },
      error: (error) => {
        this.isLoading = false;
        const message = ErrorHandler.getErrorMessage(error);
        this.snackBar.open(message, 'Close', { duration: 5000, panelClass: ['error-snackbar'] });
      }
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        this.selectedFile = file;
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.previewUrl = e.target.result;
        };
        reader.readAsDataURL(file);
      } else {
        this.snackBar.open('Please select an image file', 'Close', { duration: 3000 });
      }
    }
  }

  removePhoto() {
    this.selectedFile = null;
    this.previewUrl = null;
  }

  onSubmit() {
    if (this.visitorForm.invalid) {
      this.snackBar.open('Please fill all required fields', 'Close', { duration: 3000 });
      return;
    }

    this.isLoading = true;
    const formData = new FormData();
    formData.append('resident_id', this.visitorForm.value.resident_id);
    formData.append('name', this.visitorForm.value.name);
    formData.append('purpose', this.visitorForm.value.purpose);
    if (this.visitorForm.value.vehicle_details) {
      formData.append('vehicle_details', this.visitorForm.value.vehicle_details);
    }
    if (this.selectedFile) {
      formData.append('photo', this.selectedFile);
    }

    this.visitorService.createVisitor(formData).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.snackBar.open(response.message || 'Visitor logged successfully!', 'Close', { 
            duration: 4000,
            panelClass: ['success-snackbar']
          });
          this.visitorForm.reset();
          this.removePhoto();
          this.loadVisitors();
        }
      },
      error: (error) => {
        this.isLoading = false;
        const message = ErrorHandler.getErrorMessage(error);
        this.snackBar.open(message, 'Close', { duration: 5000, panelClass: ['error-snackbar'] });
      }
    });
  }

  updateStatus(visitor: any, status: string) {
    this.visitorService.updateVisitorStatus(visitor.id, status).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open(response.message || 'Visitor status updated successfully!', 'Close', { 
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


