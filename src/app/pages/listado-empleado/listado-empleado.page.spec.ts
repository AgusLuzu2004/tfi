import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListadoEmpleadoPage } from './listado-empleado.page';

describe('ListadoEmpleadoPage', () => {
  let component: ListadoEmpleadoPage;
  let fixture: ComponentFixture<ListadoEmpleadoPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ListadoEmpleadoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
