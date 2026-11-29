import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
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
  imports: [CommonModule, RouterLink, MatIconModule, SidebarComponent],
  templateUrl: './route.html',
  styleUrl: './route.css',
})
export class Route implements OnInit {
  private readonly api = inject(PreciazoApiService);

  transportMode: 'walk' | 'bus' | 'car' = 'bus';
  totalDistance = '5.8 km';
  totalTime = '34 min';
  totalSavings = 6.0;
  routingSource = 'OSRM_OPENSTREETMAP';
  errorMessage = '';
  private excludedStores: string[] = [];

  stops: RouteStopItem[] = [
    {
      id: 1,
      number: 1,
      colorClass: 'stop-red',
      name: 'Metro Miraflores',
      address: 'Av. Benavides 1944',
      distance: '0.3 km',
      itemsCount: 2,
      savings: 0.6,
      travelTime: '4 min',
      isClosed: false,
      products: ['Aceite Vegetal', 'Detergente'],
      expanded: true,
      confirmed: false,
    },
    {
      id: 2,
      number: 2,
      colorClass: 'stop-orange',
      name: 'Tottus San Borja',
      address: 'Av. Angamos Este 2650',
      distance: '2.1 km',
      itemsCount: 4,
      savings: 4.2,
      travelTime: '12 min',
      isClosed: false,
      products: ['Arroz Extra 2kg', 'Azúcar Rubia 1kg', 'Fideos x2', 'Leche Evap. x3'],
      expanded: false,
      confirmed: false,
    },
    {
      id: 3,
      number: 3,
      colorClass: 'stop-blue',
      name: 'Wong Surco',
      address: 'Av. Primavera 1190',
      distance: '3.4 km',
      itemsCount: 1,
      savings: 1.8,
      travelTime: '18 min',
      isClosed: true,
      products: ['Pan de Molde'],
      expanded: false,
      confirmed: false,
    },
  ];

  ngOnInit(): void {
    this.fetchOptimizedRoute();
  }

  private fetchOptimizedRoute(): void {
    this.api.optimizeRoute(this.transportMode, this.excludedStores).subscribe({
      next: (res) => {
        this.totalDistance = `${res.totalDistanceKm} km`;
        this.totalTime = `${res.totalTimeMinutes} min`;
        this.totalSavings = res.totalSavings;
        this.routingSource = res.routingSource;
        this.stops = res.stops.map((s, idx) => ({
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
      },
      error: () => {
        this.errorMessage = 'Could not calculate route from the server. Please retry.';
      },
    });
  }

  retryRoute(): void {
    this.errorMessage = '';
    this.fetchOptimizedRoute();
  }

  setTransportMode(mode: 'walk' | 'bus' | 'car'): void {
    this.transportMode = mode;
    this.totalTime = mode === 'walk' ? '58 min' : mode === 'car' ? '22 min' : '34 min';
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
    this.stops = this.stops.filter((s) => s.id !== stopId);
    this.recalculateRoute();
    this.fetchOptimizedRoute();
  }

  private recalculateRoute(): void {
    if (this.stops.length === 2) {
      this.totalDistance = '3.9 km';
      this.totalTime = '24 min';
      this.totalSavings = 4.8;
    } else if (this.stops.length === 1) {
      this.totalDistance = '1.8 km';
      this.totalTime = '12 min';
      this.totalSavings = 2.4;
    }
  }
}
