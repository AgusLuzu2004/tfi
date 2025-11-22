import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';

@Component({
  selector: 'app-btn-cerrar',
  templateUrl: './btn-cerrar.component.html',
  styleUrls: ['./btn-cerrar.component.scss'],
  imports: [
    IonIcon,
  ]
})
export class BtnCerrarComponent  implements OnInit {


  @Output() eventoBtnCerrar:EventEmitter<any> = new EventEmitter<any>();
  constructor() { }

  ngOnInit() {}

  onClickBtnCerrar() 
  {
    this.eventoBtnCerrar.emit();
  }

}
