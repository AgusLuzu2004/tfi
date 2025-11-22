import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { MostrarUnPedidoDeDeliveryComponent } from './mostrar-un-pedido-de-delivery.component';

describe('MostrarUnPedidoDeDeliveryComponent', () => {
  let component: MostrarUnPedidoDeDeliveryComponent;
  let fixture: ComponentFixture<MostrarUnPedidoDeDeliveryComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ MostrarUnPedidoDeDeliveryComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(MostrarUnPedidoDeDeliveryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
