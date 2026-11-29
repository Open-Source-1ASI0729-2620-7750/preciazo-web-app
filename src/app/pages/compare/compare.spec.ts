import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TEST_PROVIDERS } from '../../shared/testing/test-providers';
import { Compare } from './compare';

describe('Compare', () => {
  let fixture: ComponentFixture<Compare>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Compare],
      providers: TEST_PROVIDERS,
    }).compileComponents();

    fixture = TestBed.createComponent(Compare);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});