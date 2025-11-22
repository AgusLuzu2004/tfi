import { NgStyle } from '@angular/common';
import { ChangeDetectorRef, Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonCol, IonRow,IonGrid, IonImg, IonAvatar } from '@ionic/angular/standalone';
import { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from 'src/app/services/supabase.service';

@Component({
  selector: 'app-tabla',
  templateUrl: './tabla.component.html',
  styleUrls: ['./tabla.component.scss'],
  standalone: true,
  imports: [IonGrid,IonCol,IonRow,FormsModule,ReactiveFormsModule,
    NgStyle,IonImg,IonAvatar
    
  ]
})
export class TablaComponent  implements OnInit,OnDestroy {
  
  @Input() cabeceras: string[] = [];
  @Input() listaDeDatos: any[] = [];
  @Input() listaDeAtributos: string[] = [];
  @Input() canalTabla: string|undefined;
  @Input() sizeCabecera: number|string = 3;
  @Input() sizeRenglones: number = 3;
  @Input() sizeSmCabecera: number = 3;
  @Input() sizeSmRenglones: number = 3;
  @Input() sizeTabla: number = 2;
  @Input() estilosCabecera: { [klass: string]: any; }|null|undefined;
  @Input() estilosTabla: { [klass: string]: any; }|null|undefined;
  @Input() estilosRenglones: { [klass: string]: any; }|null|undefined;
  @Output() eventoAgregarElemento:EventEmitter<any> = new EventEmitter<any>();
  @Output() eventoActualizarTabla:EventEmitter<any> = new EventEmitter<any>();
  @Output() eventoEliminarElemento:EventEmitter<any> = new EventEmitter<any>();
  @Output() eventoError:EventEmitter<any> = new EventEmitter<any>();
  @Output() eventoClickElemento:EventEmitter<any> = new EventEmitter<any>();
  
  private supabaseInstance:SupabaseClient;
  private canal:RealtimeChannel|undefined;
  


  constructor(private cd:ChangeDetectorRef) 
  { 
    this.supabaseInstance = SupabaseService.supabaseClient;
  }

  ngOnInit() 
  {
    try 
    {
      console.log("this.canalTabla:",this.canalTabla);
      if(this.canalTabla)
      {
        this.canal =  this.supabaseInstance.channel('schema-db-changes');
        this.canal.on('postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: this.canalTabla 
          },
          async (payload: any) => 
          {
            if(payload.eventType === 'INSERT')
            {
              console.log("INSERT:",payload);
              this.eventoAgregarElemento.emit(payload);
            }else{
              if(payload.eventType === 'DELETE')
              {
                this.eventoEliminarElemento.emit(payload);
              }else{
                if(payload.eventType === 'UPDATE')
                {
                  console.log("payload:",payload);
                  this.eventoActualizarTabla.emit(payload);
                }
              }
            }
            this.cd.detectChanges();
          }
        );
        console.log("this.canal:",this.canal);
        this.canal.subscribe();
      }
    } catch (error) 
    {
      this.eventoError.emit(error);
    }
  }

  async ngOnDestroy() 
  {
    this.canal?.unsubscribe();
  }

  onClickRenglon(event:any)
  {
    this.eventoClickElemento.emit(event);
  }

}
