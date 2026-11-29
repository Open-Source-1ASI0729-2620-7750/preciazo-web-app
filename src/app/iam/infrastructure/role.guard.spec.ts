import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { TEST_PROVIDERS } from '../../shared/testing/test-providers';
import { iamGuard } from './iam.guard';
import { roleGuard } from './role.guard';

const route = {} as ActivatedRouteSnapshot;
const state = {} as RouterStateSnapshot;

function saveSession(roles: string[]): void {
  localStorage.setItem(
    'preciazo_session',
    JSON.stringify({ id: 1, email: 'a@b.pe', fullName: 'Ana Perez', roles, token: 'jwt-token' }),
  );
}

function run(guard: ReturnType<typeof roleGuard>): boolean | UrlTree {
  return TestBed.runInInjectionContext(() => guard(route, state)) as boolean | UrlTree;
}

describe('IAM guards', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: TEST_PROVIDERS });
  });

  afterEach(() => localStorage.clear());

  it('iamGuard should send an anonymous visitor to the login', () => {
    const result = run(iamGuard);

    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/login');
  });

  it('iamGuard should let a signed-in user in', () => {
    saveSession(['ROLE_BUYER']);

    expect(run(iamGuard)).toBe(true);
  });

  it('roleGuard should let a user with the role in', () => {
    saveSession(['ROLE_MERCHANT']);

    expect(run(roleGuard('ROLE_MERCHANT'))).toBe(true);
  });

  it('roleGuard should send a buyer away from the merchant pages', () => {
    saveSession(['ROLE_BUYER']);

    const result = run(roleGuard('ROLE_MERCHANT'));

    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/home');
  });

  it('roleGuard should send an anonymous visitor to the login', () => {
    const result = run(roleGuard('ROLE_BUYER'));

    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/login');
  });
});