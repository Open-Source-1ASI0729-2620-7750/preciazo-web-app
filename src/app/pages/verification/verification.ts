import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { SidebarComponent } from '../../shared/presentation/components/sidebar/sidebar';
import { PreciazoApiService } from '../../core/preciazo-api.service';

export interface VerificationCardItem {
  id: number;
  store: string;
  timeAgo: string;
  productName: string;
  publishedPrice: number;
  reportedPrice: number;
  confirmedByText: string;
  status: 'pending' | 'confirmed' | 'rejected';
}

@Component({
  selector: 'app-verification',
  standalone: true,
  imports: [CommonModule, MatIconModule, TranslatePipe, SidebarComponent],
  templateUrl: './verification.html',
  styleUrl: './verification.css',
})
export class Verification implements OnInit {
  private readonly api = inject(PreciazoApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  isLoading = true;
  reports: VerificationCardItem[] = [];
  errorMessage = '';

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.api.getVerifications().subscribe({
      next: (list) => {
        this.isLoading = false;
        this.reports = (list ?? []).map((r) => ({
          id: r.id,
          store: r.storeName,
          timeAgo: 'Recent',
          productName: r.productName,
          publishedPrice: r.publishedPrice,
          reportedPrice: r.reportedPrice,
          confirmedByText: `${r.confirmationsCount} confirmations`,
          status: r.status.toLowerCase() as 'pending' | 'confirmed' | 'rejected',
        }));
        this.cdr.markForCheck();
      },
      error: () => {
        this.isLoading = false;
        this.reports = [];
        this.errorMessage = 'verification.loadError';
        this.cdr.markForCheck();
      },
    });
  }

  get pendingCount(): number {
    return this.reports.filter((r) => r.status === 'pending').length;
  }

  confirmReport(report: VerificationCardItem): void {
    this.errorMessage = '';
    this.api.confirmVerification(report.id).subscribe({
      next: (updated) => {
        report.status = updated.status.toLowerCase() as 'pending' | 'confirmed' | 'rejected';
        report.confirmedByText = `${updated.confirmationsCount} confirmations`;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'verification.confirmError';
        this.cdr.markForCheck();
      },
    });
  }

  rejectReport(report: VerificationCardItem): void {
    this.errorMessage = '';
    this.api.rejectVerification(report.id).subscribe({
      next: (updated) => {
        report.status = updated.status.toLowerCase() as 'pending' | 'confirmed' | 'rejected';
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'verification.rejectError';
        this.cdr.markForCheck();
      },
    });
  }
}
