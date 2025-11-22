import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { IonButton, IonTitle } from '@ionic/angular/standalone';
import { BtnCerrarComponent } from '../btn-cerrar/btn-cerrar.component';
import { TablaComponent } from '../tabla/tabla.component';
import { MostarMesaComponent } from '../mostar-mesa/mostar-mesa.component';
import { Mesa } from 'src/app/interface/mesa';
import { MesaService } from 'src/app/services/mesa';
import { Usuario } from 'src/app/class/usuario';
import { TipoMesa } from 'src/app/enums/tipo-mesa';
import { EstadoMesa } from 'src/app/enums/estado-mesa';

@Component({
  selector: 'app-listado-de-mesas-pop-up',
  templateUrl: './listado-de-mesas-pop-up.component.html',
  styleUrls: ['./listado-de-mesas-pop-up.component.scss'],
  imports: [IonButton,IonTitle,BtnCerrarComponent,TablaComponent,
    MostarMesaComponent
  ]
})
export class ListadoDeMesasPopUpComponent  implements OnInit {



  cabeceraMesas: string[] = ['Numero', 'Foto', 'Tipo', 'Capacidad'];
  listaDeAtributosTablaMesa: string[] = [
    'numero',
    'fotoUrl',
    'tipo',
    'cantidadDeComensales',
  ];
  canalTablaMesa: string | undefined = 'mesa';
  listaDeMesasTabla: any[] = [];
  popUpMostrarMesa: boolean = false;
  mesaSeleccionada: Mesa | null = null;

  @Input()  listaDeMesas: Mesa[] = [];

  @Output() eventoBtnCerrar: EventEmitter<void> = new EventEmitter();
  @Output() eventoAsignarMesa: EventEmitter<Mesa> = new EventEmitter();
  @Output() eventoError: EventEmitter<any> = new EventEmitter();


  constructor(private mesaService: MesaService,
    private cd:ChangeDetectorRef,
  ) { }

  async ngOnInit() 
  {
    try 
    {
      this.listaDeMesasTabla = await this.CrearListaTablaMesas(this.listaDeMesas);
      this.cd.detectChanges();
    } catch (error) 
    {
      this.eventoError.emit(error);
    }
  }

  onClickElementoMesa($event: any) {
    this.mesaSeleccionada = MesaService.TraerUnoPorId(
      this.listaDeMesas,
      $event.id
    ) as Mesa;
    this.popUpMostrarMesa = true;
  }

  onClickBtnCerrarMostrarMesa() {
    this.popUpMostrarMesa = false;
  }

  async onActualizarTablaMesa($event: any) {
    this.listaDeMesas = await this.TraerListaDeMesas();
    this.listaDeMesasTabla = await this.CrearListaTablaMesas(this.listaDeMesas);
    this.cd.detectChanges();
  }

    private async CrearListaTablaMesas(listaDeMesas: Mesa[]) {
      let listaStr: any[] = [];
      let usuario: Usuario;
      if (listaDeMesas) {
        for (let i = 0; i < listaDeMesas.length; i++) {
          listaStr.push(this.CrearUnObjetoTablaMesa(listaDeMesas[i]));
        }
      }
  
      return listaStr;
    }
  
    private CrearUnObjetoTablaMesa(unaMesa: Mesa) {
      let unObjetoTabla: any;
  
      if (unaMesa) {
        unObjetoTabla = {
          id: unaMesa.id,
          numero: unaMesa.numero,
          tipo: TipoMesa[unaMesa.tipo],
          cantidadDeComensales: unaMesa.cantidadDeComensales,
          fotoUrl: unaMesa.fotoUrl,
          estado: EstadoMesa[unaMesa.estado],
        };
      }
  
      return unObjetoTabla;
    }
  
    
  
    private async TraerListaDeMesas() {
      let lista: Mesa[] = [];
  
      try {
        const { data, error } = await this.mesaService.TraerLista();
        lista = await this.mesaService.DeserializarLista(data);
      } catch (error: any) {
        throw new Error(
          'Error al obtener la lista de registro de espera ' + error.message
        );
      }
  
      return lista;
    }

    onClickCerrar() 
    {
      this.eventoBtnCerrar.emit();
    }

    onAsignarMesa($event: Mesa) 
    {
      this.eventoAsignarMesa.emit($event);
    }

}
