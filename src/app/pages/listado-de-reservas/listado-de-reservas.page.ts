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
import { BtnCerrarComponent } from 'src/app/components/btn-cerrar/btn-cerrar.component';
import { MostarMesaComponent } from 'src/app/components/mostar-mesa/mostar-mesa.component';
import { EstadoMesa } from 'src/app/enums/estado-mesa';
import { TipoMesa } from 'src/app/enums/tipo-mesa';
import { environment } from 'src/environments/environment';
import { Roles } from 'src/app/enums/roles';
import { TipoDeUsoMesa } from 'src/app/enums/tipo-de-uso-mesa';
import { Auth } from 'src/app/services/auth';
import { FechaService } from 'src/app/services/fecha.service';
import { AltaComentarioComponent } from 'src/app/components/alta-comentario/alta-comentario.component';
import { BotonesFlotantesComponent } from "src/app/components/botones-flotantes/botones-flotantes.component";
import { MostrarReservaComponent } from 'src/app/components/mostrar-reserva/mostrar-reserva.component';

@Component({
  selector: 'app-listado-de-reservas',
  templateUrl: './listado-de-reservas.page.html',
  styleUrls: ['./listado-de-reservas.page.scss'],
  standalone: true,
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
    AltaComentarioComponent,
    BotonesFlotantesComponent
],
})
export class ListadoDeReservasPage implements OnInit {

  popUpMostrarReserva: boolean = false;
  reservaSeleccionada: Reserva | null|undefined = null;

  public cabecerasTabla: string[] = [
    'Cliente',
    'Fecha',
    'Hora',
    'Estado',
  ];
  public listaDeAtributosTabla: string[] = [
    'nombreCompleto',
    'fechaCompleta',
    'hora',
    'estado',
  ];
  public canalTabla: string | undefined = 'reserva';
  public listaTabla: any[] = [];
  private listaDeReserva: Reserva[] = [];
  

  constructor(
    private clienteService: ClienteService,
    private alertService: AlertService,
    private notificacionService: NotificacionService,
    private reservaService: ReservaService,
    private mesaService: MesaService,
    private usuarioService: UsuarioService,
    private auth: Auth,
    private cd: ChangeDetectorRef,
  ) {}

  async ngOnInit() 
  {
    try {
     
      this.listaDeReserva = await this.TraerListaReservas() as Reserva[];
      console.log("this.listaDeReserva:",this.listaDeReserva);
      this.listaTabla = await this.CrearListaTabla(this.listaDeReserva);
    
      this.cd.detectChanges();
    } catch (error: any) {
      this.alertService.MostrarError('Error', error.message);
    }
  }

  private async TraerListaReservas() 
  {
    let lista: Reserva[] = [];

    try {
      const {data,error} = await this.reservaService.FiltrarPorEstadoBD(EstadoReserva.Pendiente);
      lista = ReservaService.DeserializarLista(data as any[]);
    } catch (error: any) 
    {
      throw new Error(
        'Error al obtener la lista de solicitudes de reserva pendientes ' + error.message
      );
    }

    return lista;
  }


  onClickElemento($event: any) 
  {
    try 
    {
      this.reservaSeleccionada = ReservaService.TraerUnoPorId(this.listaDeReserva,$event.id) as Reserva;
      console.log("this.reservaSeleccionada:",this.reservaSeleccionada);
      this.popUpMostrarReserva = true;
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  onClickCerrarMostrarReserva()
  {
    this.popUpMostrarReserva = false;
  }


  async onActualizarTabla(item: any) {
    try {
      
      this.listaDeReserva = await this.TraerListaReservas() as Reserva[];
      this.listaTabla = await this.CrearListaTabla(this.listaDeReserva);
      this.cd.detectChanges();
    } catch (error: any) {
      this.alertService.MostrarError('Error', error.message);
    }
  }

  async onAgregarElemento(item: any) 
  {
    this.onActualizarTabla(item);
  }

  private async CrearListaTabla(listaDeSolicitud: Reserva[]) 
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

  private CrearUnObjetoTabla(reserva:Reserva,
    usuarioDeserializado:Usuario
  ) 
  {
    let unObjetoTabla: any;
    
    if (reserva) 
    {
      unObjetoTabla = {
        id: reserva.id,
        nombreCompleto: usuarioDeserializado.nombreCompleto,
        fotoUrl: usuarioDeserializado.fotoUrl,
        fechaCompleta: FechaService.formatearFecha(reserva.fecha),
        hora: FechaService.formatearHora(reserva.hora),
        estado: EstadoReserva[reserva.estado],
      };
    }

    return unObjetoTabla;
  }

  onClickBtnCerrarMostrarReserva()
  {
    this.popUpMostrarReserva = false;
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

  onClickBtnAccesoSolicitudes() 
  {
    throw new Error('Method not implemented.');
  }




}
