import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { iamInterceptor } from './iam.interceptor';
import { provideRouter } from '@angular/router';
import { IamStore } from '../application/iam.store';

const API_URL = `${environment.platformProviderApiBaseUrl}/catalog/stores`;

describe('iamInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([iamInterceptor])),
        provideHttpClientTesting(),
        provideRouter([{ path: 'login', children: [] }]),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    controller.verify();
    localStorage.clear();
  });

  it('should not add a token when there is no session', () => {
    http.get(API_URL).subscribe();

    expect(controller.expectOne(API_URL).request.headers.has('Authorization')).toBe(false);
  });

  it('should add the bearer token to platform requests when there is a session', () => {
    localStorage.setItem(
      'preciazo_session',
      JSON.stringify({
        id: 1,
        email: 'a@b.pe',
        fullName: 'Ana Perez',
        roles: ['ROLE_BUYER'],
        token: 'jwt-token',
      }),
    );

    http.get(API_URL).subscribe();

    expect(controller.expectOne(API_URL).request.headers.get('Authorization')).toBe(
      'Bearer jwt-token',
    );
  });

  it('should not send the token to other sites', () => {
    localStorage.setItem(
      'preciazo_session',
      JSON.stringify({
        id: 1,
        email: 'a@b.pe',
        fullName: 'Ana Perez',
        roles: ['ROLE_BUYER'],
        token: 'jwt-token',
      }),
    );

    http.get('https://example.com/data').subscribe();

    expect(
      controller.expectOne('https://example.com/data').request.headers.has('Authorization'),
    ).toBe(false);
  });

    it('should sign out when the platform rejects the token', () => {
    localStorage.setItem(
      'preciazo_session',
      JSON.stringify({
        id: 1,
        email: 'a@b.pe',
        fullName: 'Ana Perez',
        roles: ['ROLE_BUYER'],
        token: 'expired-token',
      }),
    );

    http.get(API_URL).subscribe({ error: () => {} });
    controller.expectOne(API_URL).flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(TestBed.inject(IamStore).isSignedIn()).toBe(false);
    expect(localStorage.getItem('preciazo_session')).toBeNull();
  });
});