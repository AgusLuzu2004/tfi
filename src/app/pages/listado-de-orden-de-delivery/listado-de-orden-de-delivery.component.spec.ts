import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { ListadoDeOrdenDeDeliveryComponent } from './listado-de-orden-de-delivery.component';

describe('ListadoDeOrdenDeDeliveryComponent', () => {
  let component: ListadoDeOrdenDeDeliveryComponent;
  let fixture: ComponentFixture<ListadoDeOrdenDeDeliveryComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ListadoDeOrdenDeDeliveryComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(ListadoDeOrdenDeDeliveryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
