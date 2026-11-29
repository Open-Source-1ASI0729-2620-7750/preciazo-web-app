import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TEST_PROVIDERS } from '../../../../shared/testing/test-providers';
import { Lists } from './lists';

describe('Lists', () => {
  let fixture: ComponentFixture<Lists>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Lists],
      providers: TEST_PROVIDERS,
    }).compileComponents();

    fixture = TestBed.createComponent(Lists);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
