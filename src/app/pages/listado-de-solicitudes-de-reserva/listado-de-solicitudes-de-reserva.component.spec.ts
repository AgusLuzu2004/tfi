import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { ListadoDeSolicitudesDeReservaComponent } from './listado-de-solicitudes-de-reserva.component';

describe('ListadoDeSolicitudesDeReservaComponent', () => {
  let component: ListadoDeSolicitudesDeReservaComponent;
  let fixture: ComponentFixture<ListadoDeSolicitudesDeReservaComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ListadoDeSolicitudesDeReservaComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(ListadoDeSolicitudesDeReservaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
