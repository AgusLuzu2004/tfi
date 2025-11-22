import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { MostrarSolicitudReservaComponent } from './mostrar-solicitud-reserva.component';

describe('MostrarSolicitudReservaComponent', () => {
  let component: MostrarSolicitudReservaComponent;
  let fixture: ComponentFixture<MostrarSolicitudReservaComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ MostrarSolicitudReservaComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(MostrarSolicitudReservaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
