import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListadoDeProductosPage } from './listado-de-productos.page';

describe('ListadoDeProductosPage', () => {
  let component: ListadoDeProductosPage;
  let fixture: ComponentFixture<ListadoDeProductosPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ListadoDeProductosPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
