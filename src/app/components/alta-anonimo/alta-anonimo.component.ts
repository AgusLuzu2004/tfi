import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { RegistroComponent } from "../registro/registro.component";
import { Roles } from 'src/app/enums/roles';
import { FormGroup } from '@angular/forms';
import { BtnCerrarComponent } from "../btn-cerrar/btn-cerrar.component";
import { IonicModule } from "@ionic/angular";
import { IonTitle } from '@ionic/angular/standalone';

@Component({
  selector: 'app-alta-anonimo',
  templateUrl: './alta-anonimo.component.html',
  styleUrls: ['./alta-anonimo.component.scss'],
  imports: [RegistroComponent, BtnCerrarComponent, IonTitle],
})
export class AltaAnonimoComponent  implements OnInit {
  
  rol: Roles = Roles.Anonimo;
  @Output() eventoRegistro:EventEmitter<FormGroup> = new EventEmitter<FormGroup>();
  @Output() eventoCerrar:EventEmitter<any> = new EventEmitter<any>();


  constructor() { 

  }

  ngOnInit() {}

  onBtnRegistroClick($event:FormGroup)
  {
    this.eventoRegistro.emit($event);
  }

  onBtnCerrarClick()
  {
    console.log("onBtnCerrarClick");
    this.eventoCerrar.emit();
  }
}
