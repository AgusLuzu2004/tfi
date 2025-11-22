import { ChangeDetectorRef, Component, ElementRef, EventEmitter, Input, OnInit, Output, Renderer2, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from 'src/app/services/supabase.service';
import { IonList, IonListHeader, IonLabel, IonItem, IonAvatar, IonGrid, IonImg, IonCol, IonRow, IonContent, IonTitle } from '@ionic/angular/standalone';
import { NgStyle } from '@angular/common';
import { IonicModule } from "@ionic/angular";
import { TablaComponent } from '../tabla/tabla.component';

@Component({
  selector: 'app-listado',
  templateUrl: './listado.component.html',
  styleUrls: ['./listado.component.scss'],
  imports: [IonGrid, IonList, IonListHeader, IonLabel, IonItem, IonLabel, IonAvatar,
    IonGrid, IonRow, IonCol, IonImg, NgStyle, IonContent,IonTitle,
    TablaComponent
  ]
})
export class ListadoComponent  implements OnInit {


  @Input() listaTabla:any[];
  @Input() dataColums:string[];
  @Input() listaDeAtributos:string[];
  @Input() listaDeOpciones: { value: string | number, text: string , modo: 'asc'|'desc';}[] = [];
  @Input() valorSelect: string;
  @Input() titulo: string;
  @Input() buscador:boolean ;
  @Input() ordenamiento:boolean;
  @Input() filtro:boolean;
  @Input() maxWidthTable:string|undefined;
  @Input() maxHeightTable:string|undefined;
  @Input() heightMostPopular:string|undefined;
  @Input() widthMostPopular:string|undefined;
  @Input() tableChanges:string | undefined;
  @Input() btnCerrar:boolean;
  @Input() canalTabla: string|undefined;
  estilosCabecera: { [klass: string]: any; }|null|undefined;
  estilosTabla: { [klass: string]: any; }|null|undefined;
  estilosRenglones: { [klass: string]: any; }|null|undefined;

 
  @Output() eventoBuscar:EventEmitter<string> = new EventEmitter<string>();
  @Output() eventoAgregarElemento:EventEmitter<string> = new EventEmitter<string>();
  @Output() eventoModificarElemento:EventEmitter<any> = new EventEmitter<any>();
  @Output() eventoEliminarElemento:EventEmitter<any> = new EventEmitter<any>();
  @Output() eventoSeleccionarElemento:EventEmitter<any> = new EventEmitter<any>();
  @Input() frmGrup: FormGroup;
  @Input() buscadorNameFrm: string | number | null | undefined;
  @Input() headerList:boolean = true;
 

  constructor(private renderer2:Renderer2,private cd: ChangeDetectorRef) 
  { 
    this.ordenamiento = true;
    this.buscador = true;
    this.listaTabla = [];
    this.dataColums = [];
    this.listaDeAtributos = [];
    this.listaDeOpciones = [];
    this.filtro = false;
    this.titulo = 'Hola';
    this.valorSelect = '';
    this.frmGrup = new FormGroup({});
    this.buscadorNameFrm = null;
    this.btnCerrar = false;
  }

  ngOnInit() 
  {
    // this.dataColums = ['Foto','Nombre','DNI','CUIT','Fecha'];
    // this.listaDeAtributos = ['fotoUrl','nombre','dni','cuit','fecha'];
    // this.listaTabla = [
    //   {
    //     nombre: "Pedro",
    //     dni: "12345678",
    //     cuit: "20123456789",
    //     fotoUrl: "https://ionicframework.com/docs/img/demos/avatar.svg",
    //     fecha: "2022-01-01",
    //   },
    //   {
    //     nombre: "Juan",
    //     dni: "87654321",
    //     cuit: "20987654321",
    //     fotoUrl: "https://ionicframework.com/docs/img/demos/avatar.svg",
    //     fecha: "2022-02-10",
    //   },
    //   {
    //     nombre: "María",
    //     dni: "11223344",
    //     cuit: "20112233445",
    //     fotoUrl: "https://ionicframework.com/docs/img/demos/avatar.svg",
    //     fecha: "2022-03-15",
    //   },
    //   {
    //     nombre: "Lucía",
    //     dni: "55667788",
    //     cuit: "20556677889",
    //     fotoUrl: "https://ionicframework.com/docs/img/demos/avatar.svg",
    //     fecha: "2022-04-20",

    //   },
    //   {
    //     nombre: "Carlos",
    //     dni: "33445566",
    //     cuit: "20334455667",
    //     fotoUrl: "https://ionicframework.com/docs/img/demos/avatar.svg",
    //     fecha: "2022-05-05",
    //   }
    // ];
    
  }

  onBuscar(event:Event)
  {
    const inputElement = event.target as HTMLInputElement;
    const valorBuscado = inputElement.value;
    this.eventoBuscar.emit(valorBuscado);
  }

  onClickElementoTabla(elementoPresionado:any)
  {
    this.eventoSeleccionarElemento.emit(elementoPresionado);
  }

  OnAgregarElemento(event:any)
  {
    this.eventoAgregarElemento.emit(event);
  }

  OnModificarElemento(event:any)
  {
    this.eventoModificarElemento.emit(event);
  }

  OnEliminarElemento(event:any)
  {
    this.eventoEliminarElemento.emit(event);
  }

}
