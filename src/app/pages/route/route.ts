import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { SidebarComponent } from '../../shared/presentation/components/sidebar/sidebar';
import { PreciazoApiService } from '../../core/preciazo-api.service';

export interface RouteStopItem {
  id: number;
  number: number;
  colorClass: string;
  name: string;
  address: string;
  distance: string;
  itemsCount: number;
  savings: number;
  travelTime: string;
  isClosed?: boolean;
  products: string[];
  expanded?: boolean;
  confirmed?: boolean;
}

@Component({
  selector: 'app-route',
  standalone: true,
  imports: [CommonModule, MatIconModule, TranslatePipe, SidebarComponent],
  templateUrl: './route.html',
  styleUrl: './route.css',
})
export class Route implements OnInit {
  private readonly api = inject(PreciazoApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  transportMode: 'walk' | 'bus' | 'car' = 'bus';
  isLoading = true;
  totalDistance = '—';
  totalTime = '—';
  totalSavings = 0;
  routingSource = '';
  errorMessage = '';
  private excludedStores: string[] = [];

  stops: RouteStopItem[] = [];

  ngOnInit(): void {
    this.fetchOptimizedRoute();
  }

  private fetchOptimizedRoute(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.api.optimizeRoute(this.transportMode, this.excludedStores).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.totalDistance = `${res.totalDistanceKm} km`;
        this.totalTime = `${res.totalTimeMinutes} min`;
        this.totalSavings = res.totalSavings;
        this.routingSource = res.routingSource || 'OSRM';
        this.errorMessage = '';
        this.stops = (res.stops ?? []).map((s, idx) => ({
          id: s.id,
          number: s.order,
          colorClass: s.colorClass,
          name: s.name,
          address: s.address,
          distance: `${s.distanceKm} km`,
          itemsCount: s.itemsCount,
          savings: s.savings,
          travelTime: `${s.travelTimeMinutes} min`,
          isClosed: s.closed,
          products: s.products,
          expanded: idx === 0,
          confirmed: false,
        }));
        this.cdr.markForCheck();
      },
      error: () => {
        this.isLoading = false;
        this.totalDistance = '—';
        this.totalTime = '—';
        this.totalSavings = 0;
        this.routingSource = '';
        this.stops = [];
        this.errorMessage = 'route.loadError';
        this.cdr.markForCheck();
      },
    });
  }

  retryRoute(): void {
    this.fetchOptimizedRoute();
  }

  setTransportMode(mode: 'walk' | 'bus' | 'car'): void {
    this.transportMode = mode;
    this.fetchOptimizedRoute();
  }

  toggleStop(stop: RouteStopItem): void {
    stop.expanded = !stop.expanded;
  }

  confirmStop(stop: RouteStopItem, event: Event): void {
    event.stopPropagation();
    stop.confirmed = true;
    stop.expanded = false;
  }

  skipStop(stopId: number, event: Event): void {
    event.stopPropagation();
    const removed = this.stops.find((s) => s.id === stopId);
    if (removed) {
      this.excludedStores.push(removed.name);
    }
    this.fetchOptimizedRoute();
  }
}
