import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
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
  imports: [CommonModule, RouterLink, MatIconModule, SidebarComponent],
  templateUrl: './verification.html',
  styleUrl: './verification.css',
})
export class Verification implements OnInit {
  private readonly api = inject(PreciazoApiService);

  reports: VerificationCardItem[] = [
    {
      id: 1,
      store: 'Metro Miraflores',
      timeAgo: 'Hace 15 min',
      productName: 'Aceite Vegetal 1L',
      publishedPrice: 8.9,
      reportedPrice: 8.5,
      confirmedByText: '8 personas ya lo confirmaron',
      status: 'pending',
    },
    {
      id: 2,
      store: 'Tottus San Borja',
      timeAgo: 'Hace 42 min',
      productName: 'Arroz Extra 2kg',
      publishedPrice: 8.2,
      reportedPrice: 7.6,
      confirmedByText: '5 personas ya lo confirmaron',
      status: 'pending',
    },
    {
      id: 3,
      store: 'Wong Surco',
      timeAgo: 'Hace 1 h',
      productName: 'Leche Evaporada x3',
      publishedPrice: 10.8,
      reportedPrice: 10.5,
      confirmedByText: '3 personas ya lo confirmaron',
      status: 'pending',
    },
  ];

  errorMessage = '';

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports(): void {
    this.errorMessage = '';
    this.api.getVerifications().subscribe({
      next: (list) => {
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
      },
      error: () => {
        this.errorMessage = 'Could not load price verifications from the server. Please retry.';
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
      },
      error: () => {
        this.errorMessage = 'Could not confirm the price report. Please retry.';
      },
    });
  }

  rejectReport(report: VerificationCardItem): void {
    this.errorMessage = '';
    this.api.rejectVerification(report.id).subscribe({
      next: (updated) => {
        report.status = updated.status.toLowerCase() as 'pending' | 'confirmed' | 'rejected';
      },
      error: () => {
        this.errorMessage = 'Could not reject the price report. Please retry.';
      },
    });
  }
}
