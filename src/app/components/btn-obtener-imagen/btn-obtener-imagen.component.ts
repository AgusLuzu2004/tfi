import { Component, EventEmitter, Input, OnInit, Output, ViewChild, viewChild } from '@angular/core';
import { IonButton, IonHeader, IonToolbar, IonButtons, IonContent ,IonIcon,IonModal} from "@ionic/angular/standalone";


@Component({
  selector: 'app-btn-obtener-imagen',
  templateUrl: './btn-obtener-imagen.component.html',
  styleUrls: ['./btn-obtener-imagen.component.scss'],
  imports: [IonButton, IonIcon, 
    IonModal, IonHeader, 
    IonToolbar, IonButtons, IonContent],
})
export class BtnObtenerImagenComponent  implements OnInit {


  presentingElement!: HTMLElement | null;
  private canDismissOverride = false;
  @ViewChild('modal', { static: false }) modal: IonModal|undefined;
  @Input() mensaje: string = 'Obtener imagen';
  @Output() eventoBtnCamara:EventEmitter<any> = new EventEmitter<any>();
  @Output() eventoBtnObtenerImagenGaleria:EventEmitter<any> = new EventEmitter<any>();

  constructor() 
  {

  }

  ngOnInit() {}

  OnClickBtnCamara() 
  {
    this.modal?.dismiss('camara', 'confirm');
    this.eventoBtnCamara.emit();
  }

  OnClickCancel() 
  {
    this.modal?.dismiss(null, 'cancel');
  }

  OnClickBtnGaleria() 
  {
    this.modal?.dismiss('galeria', 'confirm');
    this.eventoBtnObtenerImagenGaleria.emit();
  }

  onAbrirModal() 
  {
  
  }
  
}
