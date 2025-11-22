import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { ListadoDePedidosDeDeliberyPopUpComponent } from './listado-de-pedidos-de-delibery-pop-up.component';

describe('ListadoDePedidosDeDeliberyPopUpComponent', () => {
  let component: ListadoDePedidosDeDeliberyPopUpComponent;
  let fixture: ComponentFixture<ListadoDePedidosDeDeliberyPopUpComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ListadoDePedidosDeDeliberyPopUpComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(ListadoDePedidosDeDeliberyPopUpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
