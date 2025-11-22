import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListadoDeEsperaPage } from './listado-de-espera.page';

describe('ListadoDeEsperaPage', () => {
  let component: ListadoDeEsperaPage;
  let fixture: ComponentFixture<ListadoDeEsperaPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ListadoDeEsperaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
