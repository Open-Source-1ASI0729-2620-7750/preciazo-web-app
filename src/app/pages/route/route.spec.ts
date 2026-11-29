import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TEST_PROVIDERS } from '../../shared/testing/test-providers';
import { Route } from './route';

describe('Route', () => {
  let fixture: ComponentFixture<Route>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Route],
      providers: TEST_PROVIDERS,
    }).compileComponents();

    fixture = TestBed.createComponent(Route);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});