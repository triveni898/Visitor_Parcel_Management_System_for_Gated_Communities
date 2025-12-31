import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ParcelService } from '../../services/parcel.service';
import { UserService } from '../../services/user.service';
import { ErrorHandler } from '../../utils/error-handler';

@Component({
  selector: 'app-parcel-log',
  templateUrl: './parcel-log.component.html',
  styleUrls: ['./parcel-log.component.scss']
})
export class ParcelLogComponent implements OnInit {
  parcelForm!: FormGroup;
  parcels: any[] = [];
  residents: any[] = [];
  displayedColumns: string[] = ['name', 'resident_name', 'purpose_description', 'status', 'created_at', 'actions'];
  isLoading = false;
  selectedFile: File | null = null;
  previewUrl: string | null = null;

  constructor(
    private fb: FormBuilder,
    private parcelService: ParcelService,
    private userService: UserService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.parcelForm = this.fb.group({
      resident_id: ['', Validators.required],
      name: ['', Validators.required],
      description: ['', Validators.required]
    });

    this.loadResidents();
    this.loadParcels();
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

  loadParcels() {
    this.isLoading = true;
    this.parcelService.getParcels().subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.parcels = response.data;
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
    if (this.parcelForm.invalid) {
      this.snackBar.open('Please fill all required fields', 'Close', { duration: 3000 });
      return;
    }

    this.isLoading = true;
    const formData = new FormData();
    formData.append('resident_id', this.parcelForm.value.resident_id);
    formData.append('name', this.parcelForm.value.name);
    formData.append('description', this.parcelForm.value.description);
    if (this.selectedFile) {
      formData.append('photo', this.selectedFile);
    }

    this.parcelService.createParcel(formData).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.snackBar.open(response.message || 'Parcel logged successfully!', 'Close', { 
            duration: 4000,
            panelClass: ['success-snackbar']
          });
          this.parcelForm.reset();
          this.removePhoto();
          this.loadParcels();
        }
      },
      error: (error) => {
        this.isLoading = false;
        const message = ErrorHandler.getErrorMessage(error);
        this.snackBar.open(message, 'Close', { duration: 5000, panelClass: ['error-snackbar'] });
      }
    });
  }

  updateStatus(parcel: any, status: string) {
    this.parcelService.updateParcelStatus(parcel.id, status).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open(response.message || 'Parcel status updated successfully!', 'Close', { 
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


