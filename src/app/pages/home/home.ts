import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { SidebarComponent } from '../../shared/presentation/components/sidebar/sidebar';
import { PreciazoApiService } from '../../core/preciazo-api.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, TranslatePipe, SidebarComponent],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private readonly api = inject(PreciazoApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  categories = [
    { name: 'Canasta', icon: 'shopping_cart' },
    { name: 'Ofertas', icon: 'local_offer' },
    { name: 'Frescos', icon: 'eco' },
    { name: 'Lácteos', icon: 'local_drink' },
    { name: 'Limpieza', icon: 'cleaning_services' },
    { name: 'Bebidas', icon: 'liquor' },
  ];

  deals = [
    {
      store: 'Metro',
      name: 'Aceite Vegetal 1L',
      price: 8.9,
      oldPrice: 11.5,
      discount: '-23%',
      image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=60',
    },
    {
      store: 'Wong',
      name: 'Leche Evaporada x6',
      price: 18.5,
      oldPrice: 22.0,
      discount: '-16%',
      image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500&auto=format&fit=crop&q=60',
    },
    {
      store: 'Tottus',
      name: 'Arroz Extra x10kg',
      price: 34.9,
      oldPrice: 39.9,
      discount: '-13%',
      image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format&fit=crop&q=60',
    },
  ];

  nearbyStores = [
    {
      name: 'Metro',
      type: 'Supermercado',
      status: 'Abierto',
      distance: '0.3 km',
      rating: '4.5',
      productsCount: '8420 productos',
      address: 'Av. Benavides 1944, Miraflores',
      open: true,
      isLocal: false,
    },
    {
      name: 'Bodega Don Alberto',
      type: 'Bodega de Barrio',
      status: 'Abierto',
      distance: '0.5 km',
      rating: '4.8',
      productsCount: '620 productos',
      address: 'Calle San Martín 380, Miraflores',
      open: true,
      isLocal: true,
    },
    {
      name: 'Wong',
      type: 'Supermercado',
      status: 'Abierto',
      distance: '0.7 km',
      rating: '4.7',
      productsCount: '9100 productos',
      address: 'Av. República de Panamá 5900, Miraflores',
      open: true,
      isLocal: false,
    },
    {
      name: 'Tottus',
      type: 'Supermercado',
      status: 'Abierto',
      distance: '1.2 km',
      rating: '4.3',
      productsCount: '7800 productos',
      address: 'Av. Comandante Espinar 719, Miraflores',
      open: true,
      isLocal: false,
    },
  ];

  private readonly dealImages = [
    'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format&fit=crop&q=60',
  ];

  ngOnInit(): void {
    this.api.getDeals().subscribe({
      next: (apiDeals) => {
        if (!apiDeals?.length) return;
        this.deals = apiDeals.slice(0, 3).map((d, idx) => ({
          store: d.store,
          name: d.productName,
          price: d.price,
          oldPrice: d.oldPrice,
          discount: d.discountBadge,
          image: this.dealImages[idx % this.dealImages.length],
        }));
        this.cdr.markForCheck();
      },
      error: () => {},
    });

    this.api.getStores().subscribe({
      next: (apiStores) => {
        if (!apiStores?.length) return;
        this.nearbyStores = apiStores.map((s) => ({
          name: s.name,
          type: s.type,
          status: s.open ? 'Open' : 'Closed',
          distance: `${s.distanceKm} km`,
          rating: s.rating.toFixed(1),
          productsCount: `${s.productsCount} SKUs`,
          address: s.address,
          open: s.open,
          isLocal: s.localStore,
        }));
        this.cdr.markForCheck();
      },
      error: () => {},
    });
  }
}
