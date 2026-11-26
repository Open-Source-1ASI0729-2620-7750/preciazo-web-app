import { Injectable, signal } from '@angular/core';

export type LocaleCode = 'en_US' | 'es_419';

const DICTIONARY: Record<LocaleCode, Record<string, string>> = {
  en_US: {
    'brand.tagline': 'PRICE INTELLIGENCE PLATFORM',
    'login.badge': 'SHOP SMARTER. SELL BETTER.',
    'login.heading': 'Smart decisions for every purchase.',
    'login.desc': 'Compare real prices, optimize multi-stop routes, and trust community-verified data.',
    'login.stat1': 'verified prices',
    'login.stat2': 'connected stores',
    'login.welcome': 'WELCOME',
    'login.title': 'Sign In',
    'login.subtitle': 'Enter your credentials to access Preciazo.',
    'login.buyer': 'I am a Buyer',
    'login.merchant': 'I am a Merchant',
    'login.email': 'Email address',
    'login.password': 'Password',
    'login.submitBuyer': 'Sign in as Buyer',
    'login.submitMerchant': 'Sign in as Merchant',
    'login.signingIn': 'Signing in...',
    'login.demoNote': 'Demo accounts seeded on backend — or register a new account.',
    'login.offlineFallback': 'Backend unreachable — entered offline preview mode.',
    'login.invalidCreds': 'Invalid email or password.',
    'nav.home': 'Home',
    'nav.homeSub': 'Main dashboard',
    'nav.lists': 'My Lists',
    'nav.listsSub': 'Baskets & budget',
    'nav.compare': 'Compare Prices',
    'nav.compareSub': 'Multi-store prices',
    'nav.route': 'Route',
    'nav.routeSub': 'Optimal itinerary',
    'nav.verification': 'Community Verification',
    'nav.verificationSub': 'Validate reported prices',
    'nav.logout': 'Sign out',
    'role.buyer': 'Independent Buyer',
    'role.merchant': 'Retail Merchant',
    'footer.terms': 'Terms & Conditions',
    'footer.ethics': 'Aligned with ACM/IEEE & CIP Code of Ethics',
    'terms.title': 'Terms and Conditions of Service',
    'terms.close': 'Close',
    'terms.body1': 'Preciazo (PeruTech) operates in accordance with the ACM/IEEE Software Engineering Code of Ethics and the Code of Ethics of the Colegio de Ingenieros del Perú (CIP).',
    'terms.body2': 'User credentials are protected via BCrypt hashing and stateless JWT authentication. Community price reports and merchant inventories are displayed transparently for informational comparison across Lima Metropolitana.',
    'terms.body3': 'Users agree not to submit fraudulent pricing data or misuse platform APIs. Personal data is processed solely for shopping planning, route optimization, and store management.',
  },
  es_419: {
    'brand.tagline': 'PLATAFORMA DE PRECIOS',
    'login.badge': 'COMPRA MEJOR. VENDE MEJOR.',
    'login.heading': 'Decisiones inteligentes para cada compra.',
    'login.desc': 'Compara precios, optimiza tus rutas y conecta con información verificada por la comunidad.',
    'login.stat1': 'precios verificados',
    'login.stat2': 'tiendas conectadas',
    'login.welcome': 'BIENVENIDO',
    'login.title': 'Iniciar Sesión',
    'login.subtitle': 'Ingresa tus credenciales para acceder a la plataforma.',
    'login.buyer': 'Soy Comprador',
    'login.merchant': 'Soy Comerciante',
    'login.email': 'Correo electrónico',
    'login.password': 'Contraseña',
    'login.submitBuyer': 'Ingresar como Comprador',
    'login.submitMerchant': 'Ingresar como Comerciante',
    'login.signingIn': 'Ingresando...',
    'login.demoNote': 'Cuentas de prueba sembradas en el backend.',
    'login.offlineFallback': 'Backend no disponible — modo vista previa activado.',
    'login.invalidCreds': 'Correo electrónico o contraseña incorrectos.',
    'nav.home': 'Inicio',
    'nav.homeSub': 'Panel principal',
    'nav.lists': 'Mis Listas',
    'nav.listsSub': 'Canastas y presupuesto',
    'nav.compare': 'Comparar Precios',
    'nav.compareSub': 'Precios multi-tienda',
    'nav.route': 'Ruta',
    'nav.routeSub': 'Itinerario óptimo',
    'nav.verification': 'Verificación Comunitaria',
    'nav.verificationSub': 'Valida precios reportados',
    'nav.logout': 'Cerrar sesión',
    'role.buyer': 'Comprador Independiente',
    'role.merchant': 'Comerciante Minorista',
    'footer.terms': 'Términos y Condiciones',
    'footer.ethics': 'Alineado al Código de Ética ACM/IEEE y CIP',
    'terms.title': 'Términos y Condiciones de Servicio',
    'terms.close': 'Cerrar',
    'terms.body1': 'Preciazo (PeruTech) opera conforme a los principios del Código de Ética de Ingeniería de Software ACM/IEEE y del Colegio de Ingenieros del Perú (CIP).',
    'terms.body2': 'Las credenciales se protegen mediante cifrado BCrypt y autenticación JWT sin estado. Los reportes comunitarios de precios e inventarios de comercios se presentan con transparencia para comparación en Lima Metropolitana.',
    'terms.body3': 'Los usuarios se comprometen a no registrar precios fraudulentos ni hacer uso indebido de las APIs. Los datos personales se emplean únicamente para planificación de compras, rutas óptimas y gestión de comercios.',
  },
};

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly storageKey = 'preciazo_locale';
  // Default language is English (en_US) per course specification
  readonly locale = signal<LocaleCode>(this.loadInitialLocale());

  private loadInitialLocale(): LocaleCode {
    if (typeof window === 'undefined') return 'en_US';
    const saved = window.localStorage.getItem(this.storageKey);
    return saved === 'es_419' ? 'es_419' : 'en_US';
  }

  setLocale(next: LocaleCode): void {
    this.locale.set(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(this.storageKey, next);
      document.documentElement.lang = next === 'es_419' ? 'es-419' : 'en-US';
    }
  }

  toggleLocale(): void {
    this.setLocale(this.locale() === 'en_US' ? 'es_419' : 'en_US');
  }

  t(key: string): string {
    return DICTIONARY[this.locale()][key] ?? key;
  }
}
