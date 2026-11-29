import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TEST_PROVIDERS } from '../../shared/testing/test-providers';
import { Merchant } from './merchant';

describe('Merchant', () => {
  let fixture: ComponentFixture<Merchant>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Merchant],
      providers: TEST_PROVIDERS,
    }).compileComponents();

    fixture = TestBed.createComponent(Merchant);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});