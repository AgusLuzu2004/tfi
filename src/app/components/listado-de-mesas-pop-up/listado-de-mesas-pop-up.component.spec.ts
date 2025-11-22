import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { ListadoDeMesasPopUpComponent } from './listado-de-mesas-pop-up.component';

describe('ListadoDeMesasPopUpComponent', () => {
  let component: ListadoDeMesasPopUpComponent;
  let fixture: ComponentFixture<ListadoDeMesasPopUpComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ListadoDeMesasPopUpComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(ListadoDeMesasPopUpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
