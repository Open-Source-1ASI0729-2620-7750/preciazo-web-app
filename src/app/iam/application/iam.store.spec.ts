import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { TEST_PROVIDERS } from '../../shared/testing/test-providers';
import { ApiError } from '../../shared/infrastructure/api-error';
import { SignInCommand } from '../domain/model/sign-in.command';
import { IamStore } from './iam.store';

const SIGN_IN_URL = `${environment.platformProviderApiBaseUrl}${environment.platformProviderSignInEndpointPath}`;
const BUYER_RESPONSE = {
  id: 1,
  email: 'carlos.mendoza@preciazo.pe',
  fullName: 'Carlos Mendoza',
  roles: ['ROLE_BUYER'],
  token: 'jwt-token',
};

describe('IamStore', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: TEST_PROVIDERS });
  });

  afterEach(() => localStorage.clear());

  it('should start without a session', () => {
    const store = TestBed.inject(IamStore);

    expect(store.isSignedIn()).toBe(false);
    expect(store.homeRoute()).toBe('/login');
  });

  it('should save the session after a successful sign-in', () => {
    const store = TestBed.inject(IamStore);
    const http = TestBed.inject(HttpTestingController);

    store
      .signIn(new SignInCommand({ email: 'carlos.mendoza@preciazo.pe', password: 'secret1' }))
      .subscribe();
    const request = http.expectOne(SIGN_IN_URL);
    expect(request.request.body).toEqual({
      email: 'carlos.mendoza@preciazo.pe',
      password: 'secret1',
    });
    request.flush(BUYER_RESPONSE);

    expect(store.isSignedIn()).toBe(true);
    expect(store.currentUser()?.fullName).toBe('Carlos Mendoza');
    expect(store.currentToken()).toBe('jwt-token');
    expect(store.homeRoute()).toBe('/home');
    expect(localStorage.getItem('preciazo_session')).not.toBeNull();
  });

  it('should send a merchant to the merchant page', () => {
    const store = TestBed.inject(IamStore);
    const http = TestBed.inject(HttpTestingController);

    store
      .signIn(new SignInCommand({ email: 'alberto.ramos@preciazo.pe', password: 'secret1' }))
      .subscribe();
    http.expectOne(SIGN_IN_URL).flush({ ...BUYER_RESPONSE, id: 2, roles: ['ROLE_MERCHANT'] });

    expect(store.isMerchant()).toBe(true);
    expect(store.homeRoute()).toBe('/merchant');
  });

  it('should fail with an api error and keep no session when the credentials are wrong', () => {
    const store = TestBed.inject(IamStore);
    const http = TestBed.inject(HttpTestingController);
    let captured: unknown;

    store
      .signIn(new SignInCommand({ email: 'a@b.pe', password: 'wrong' }))
      .subscribe({ error: (error: unknown) => (captured = error) });
    http
      .expectOne(SIGN_IN_URL)
      .flush({ detail: 'Invalid email or password.' }, { status: 401, statusText: 'Unauthorized' });

    expect(captured).toBeInstanceOf(ApiError);
    expect((captured as ApiError).status).toBe(401);
    expect(store.isSignedIn()).toBe(false);
  });

  it('should clear the session on sign-out', () => {
    const store = TestBed.inject(IamStore);
    const http = TestBed.inject(HttpTestingController);
    store.signIn(new SignInCommand({ email: 'a@b.pe', password: 'secret1' })).subscribe();
    http.expectOne(SIGN_IN_URL).flush(BUYER_RESPONSE);

    store.signOut();

    expect(store.isSignedIn()).toBe(false);
    expect(localStorage.getItem('preciazo_session')).toBeNull();
  });

  it('should restore a saved session', () => {
    localStorage.setItem('preciazo_session', JSON.stringify(BUYER_RESPONSE));

    const store = TestBed.inject(IamStore);

    expect(store.isSignedIn()).toBe(true);
    expect(store.currentUser()?.email).toBe('carlos.mendoza@preciazo.pe');
  });

  it('should ignore a broken saved session', () => {
    localStorage.setItem('preciazo_session', '{"token":""}');

    const store = TestBed.inject(IamStore);

    expect(store.isSignedIn()).toBe(false);
    expect(localStorage.getItem('preciazo_session')).toBeNull();
  });
});