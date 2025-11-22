import { NgStyle } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonItem,IonSelect, IonSelectOption, IonText ,IonIcon, IonButton} from '@ionic/angular/standalone';

@Component({
  selector: 'app-select',
  templateUrl: './select.component.html',
  styleUrls: ['./select.component.scss'],
  imports: [
    IonItem,IonSelect,IonSelectOption,IonText,IonIcon,IonButton,
    NgStyle,ReactiveFormsModule,FormsModule
  ]
})
export class SelectComponent  implements OnInit {

  @Input() label: string = '';
  @Input() lista: {valor:any,nombre:string}[] = [];
  @Input() frmGrupo: FormGroup = new FormGroup({});
  @Input() placeholder: string = '';
  @Input() icon: string|undefined = undefined;
  @Input() autocomplete: string = '';
  @Input() frmControlName: string|null = null;
  @Input() labelPlacement: string = 'floating';
  @Input() multiple: boolean = false;
  @Input() interface: "action-sheet" | "alert" | "modal" | "popover" = 'popover';
  @Input() fill: 'outline' | 'solid'|null = null;
  @Output() eventoSeleccion:EventEmitter<any> = new EventEmitter<any>();
  @Input() valueSeleccionado: any = 0;
  @Input() estilosIonSelect: { [klass: string]: any; }|null|undefined;
  
  constructor() { 
    if(this.lista.length > 0)
    {
      this.valueSeleccionado = this.lista[0].valor;
    }
   
  }

  ngOnInit() 
  {
   
  }


  onSeleccionar(valor:any)
  {
    this.eventoSeleccion.emit(valor);
  }

}
