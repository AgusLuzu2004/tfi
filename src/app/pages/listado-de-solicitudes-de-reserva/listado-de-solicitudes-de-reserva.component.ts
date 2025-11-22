import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormControl, FormsModule, Validators } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonItem,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular/standalone';
import { Reserva } from 'src/app/interface/reserva';
import { Usuario } from 'src/app/class/usuario';
import { EstadoUsuario } from 'src/app/enums/estado-usuario';
import { AlertService } from 'src/app/services/alert';
import { ClienteService } from 'src/app/services/cliente-service';
import { NotificacionService } from 'src/app/services/notificacion-service';
import { UsuarioService } from 'src/app/services/usuario';
import { ListadoClientesPendientesPage } from '../listado-clientes-pendientes/listado-clientes-pendientes.page';
import { ReservaService } from 'src/app/services/reserva';
import { EstadoReserva } from 'src/app/enums/estado-reserva';
import { MesaService } from 'src/app/services/mesa';
import { Mesa } from 'src/app/interface/mesa';
import { TablaComponent } from 'src/app/components/tabla/tabla.component';
import { MostrarReservaComponent } from 'src/app/components/mostrar-reserva/mostrar-reserva.component';
import { BtnCerrarComponent } from 'src/app/components/btn-cerrar/btn-cerrar.component';
import { MostarMesaComponent } from 'src/app/components/mostar-mesa/mostar-mesa.component';
import { EstadoMesa } from 'src/app/enums/estado-mesa';
import { TipoMesa } from 'src/app/enums/tipo-mesa';
import { environment } from 'src/environments/environment';
import { Roles } from 'src/app/enums/roles';
import { TipoDeUsoMesa } from 'src/app/enums/tipo-de-uso-mesa';
import { Auth } from 'src/app/services/auth';
import { SolicitudReservaService } from 'src/app/services/solicitud-de-reserva-service';
import { SolicitudReserva } from 'src/app/interface/solicitud-reserva';
import { EstadoDeSolicitudReserva } from 'src/app/enums/estado-de-solicitud-reserva';
import { FechaService } from 'src/app/services/fecha.service';
import { MostrarSolicitudReservaComponent } from "src/app/components/mostrar-solicitud-reserva/mostrar-solicitud-reserva.component";
import { AltaComentarioComponent } from 'src/app/components/alta-comentario/alta-comentario.component';
import { BotonesFlotantesComponent } from "src/app/components/botones-flotantes/botones-flotantes.component";
import { IonLabel } from '@ionic/angular/standalone';


@Component({
  selector: 'app-listado-de-solicitudes-de-reserva',
  templateUrl: './listado-de-solicitudes-de-reserva.component.html',
  styleUrls: ['./listado-de-solicitudes-de-reserva.component.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    TablaComponent,
    MostrarReservaComponent,
    BtnCerrarComponent,
    MostarMesaComponent,
    MostrarSolicitudReservaComponent,
    AltaComentarioComponent,
    BotonesFlotantesComponent,
    IonLabel
]
})
export class ListadoDeSolicitudesDeReservaComponent  implements OnInit {

    listaDeReservasPendientes: Reserva[] = [];
    reservaSeleccionada: Reserva | null = null;
    usuarioReservaSeleccionada: Usuario | null = null;
    mesaReservaSeleccionada: Mesa | null = null;
    popUpMostrarSolicitudReserva: boolean = false;
    solicitudReservaSeleccionada: SolicitudReserva | null|undefined = null;
  
    public cabecerasTabla: string[] = [
      'Cliente',
      'Foto',
      'Fecha',
      'Hora',
    ];
    public listaDeAtributosTabla: string[] = [
      'nombreCompleto',
      'fotoUrl',
      'fechaCompleta',
      'hora',
    ];
    public canalTabla: string | undefined = 'solicitudReserva';
    public listaTabla: any[] = [];
  
  
    private listaDeSolicitudesDeReserva: SolicitudReserva[] = [];
    
  
    constructor(
      private clienteService: ClienteService,
      private alertService: AlertService,
      private notificacionService: NotificacionService,
      private reservaService: ReservaService,
      private mesaService: MesaService,
      private usuarioService: UsuarioService,
      private auth: Auth,
      private solicitudReservaService: SolicitudReservaService,
      private cd: ChangeDetectorRef,
    ) {}
  
    async ngOnInit() 
    {
      try {
       
        this.listaDeSolicitudesDeReserva = await this.TraerSolicitudesDeReservaPendientes() as SolicitudReserva[];
     
        this.listaTabla = await this.CrearListaTabla(this.listaDeSolicitudesDeReserva);
        console.log("this.listaTabla:",this.listaTabla);
        this.cd.detectChanges();
        this.cd.detectChanges();
      } catch (error: any) {
        this.alertService.MostrarError('Error', error.message);
      }
    }
  
    private async TraerSolicitudesDeReservaPendientes() 
    {
      let lista: SolicitudReserva[] = [];
  
      try {
        const {data,error} = await this.solicitudReservaService.FiltrarPorEstadoBD(EstadoDeSolicitudReserva.Pendiente);
        lista = SolicitudReservaService.DeserializarLista(data);
      } catch (error: any) 
      {
        throw new Error(
          'Error al obtener la lista de solicitudes de reserva pendientes ' + error.message
        );
      }
  
      return lista;
    }
  
  
    async onClickElemento($event: any) 
    {
      try 
      {
        this.solicitudReservaSeleccionada = SolicitudReservaService.TraerUnoPorId(this.listaDeSolicitudesDeReserva,$event.id) as SolicitudReserva;
        this.popUpMostrarSolicitudReserva = true;
      } catch (error:any) 
      {
        this.alertService.MostrarError("Error",error.message);
      }
    }
  
    onClickCerrarMostrarSolicitudReserva()
    {
      this.popUpMostrarSolicitudReserva = false;
    }
  
  
    async onActualizarTabla(item: any) {
      try {
        
        this.listaDeSolicitudesDeReserva = await this.TraerSolicitudesDeReservaPendientes() as SolicitudReserva[];
        this.listaTabla = await this.CrearListaTabla(this.listaDeSolicitudesDeReserva);
      } catch (error: any) {
        this.alertService.MostrarError('Error', error.message);
      }
    }
  
    async onAgregarElemento(item: any) 
    {
      this.onActualizarTabla(item);
    }
  
    private async CrearListaTabla(listaDeSolicitud: SolicitudReserva[]) 
    {
      let listaStr: any[] = [];
      let usuarioDeserializado: Usuario;
  
      if (listaDeSolicitud) 
      {
        for (let i = 0; i < listaDeSolicitud.length; i++) 
        {
          usuarioDeserializado = await this.TraerUnUsuarioPorId(listaDeSolicitud[i].idDeCliente) as Usuario;
          listaStr.push(this.CrearUnObjetoTabla(listaDeSolicitud[i],usuarioDeserializado));
        }
      }
  
      return listaStr;
    }
  
    private CrearUnObjetoTabla(solicitudDeReserva:SolicitudReserva,
      usuarioDeserializado:Usuario
    ) 
    {
      let unObjetoTabla: any;
      console.log("usuarioDeserializado:",usuarioDeserializado);
      if (solicitudDeReserva) 
      {
        unObjetoTabla = {
          id: solicitudDeReserva.id,
          nombreCompleto: usuarioDeserializado.nombreCompleto,
          fotoUrl: usuarioDeserializado.fotoUrl,
          fechaCompleta: FechaService.formatearFecha(solicitudDeReserva.fechaDeReserva),
          hora: FechaService.formatearHora(solicitudDeReserva.horaDeReserva),
        };
      }
  
      return unObjetoTabla;
    }
  
    onClickBtnCerrarMostrarSolicitudReserva()
    {
      this.popUpMostrarSolicitudReserva = false;
    }
  
  
  
  
    private async TraerUnUsuarioPorId(id:number)
    {
      let usuario:Usuario|undefined;
  
      try
      {
        const {data,error} = await this.clienteService.TraerUnoPorIdBD(id);
        const dataArr = data as any[];
        usuario = await this.clienteService.DeserializarUno(dataArr[0]);
      } catch (ersror:any) 
      {
        throw new Error("Error al obtener el usuario");
      }
  
      return usuario;
    }


}
