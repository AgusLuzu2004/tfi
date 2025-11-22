import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { ListadoDePedidosDeDeiliveryComponent } from './listado-de-pedidos-de-deilivery.component';

describe('ListadoDePedidosDeDeiliveryComponent', () => {
  let component: ListadoDePedidosDeDeiliveryComponent;
  let fixture: ComponentFixture<ListadoDePedidosDeDeiliveryComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ListadoDePedidosDeDeiliveryComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(ListadoDePedidosDeDeiliveryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
