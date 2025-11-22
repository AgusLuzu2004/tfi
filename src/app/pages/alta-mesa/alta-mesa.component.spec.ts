import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { AltaMesaComponent } from './alta-mesa.component';

describe('AltaMesaComponent', () => {
  let component: AltaMesaComponent;
  let fixture: ComponentFixture<AltaMesaComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [AltaMesaComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AltaMesaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
