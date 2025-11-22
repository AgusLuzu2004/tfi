import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AltaDeEmpleadoPage } from './alta-de-empleado.page';

describe('AltaDeEmpleadoPage', () => {
  let component: AltaDeEmpleadoPage;
  let fixture: ComponentFixture<AltaDeEmpleadoPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AltaDeEmpleadoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
