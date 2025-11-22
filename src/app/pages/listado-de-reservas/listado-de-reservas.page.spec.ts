import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListadoDeReservasPage } from './listado-de-reservas.page';

describe('ListadoDeReservasPage', () => {
  let component: ListadoDeReservasPage;
  let fixture: ComponentFixture<ListadoDeReservasPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ListadoDeReservasPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
