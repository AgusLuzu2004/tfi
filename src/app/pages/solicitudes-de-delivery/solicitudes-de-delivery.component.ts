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
import { MostrarDeliveryComponent } from "src/app/components/mostrar-delivery/mostrar-delivery.component";
import { SolicitudDePedidoDeDelivery } from 'src/app/interface/solicitud-de-pedido-de-delivery';
import { PedidoDeDeliveryService } from 'src/app/services/pedido-de-delivery-service';
import { SolicitudDePedidoService } from 'src/app/services/solicitud-de-pedido.service';
import { EstadoDeSolicitudDeliveryPipe } from 'src/app/pipes/estado-de-solicitud-delivery-pipe';
import { EstadoDeSolicitudDelivery } from 'src/app/enums/estado-de-solicitud-delivery';


@Component({
  selector: 'app-listado-de-solicitudes-de-delivery',
  templateUrl: './solicitudes-de-delivery.component.html',
  styleUrls: ['./solicitudes-de-delivery.component.scss'],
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
    BotonesFlotantesComponent,
    MostrarDeliveryComponent
],
})
export class ListadoDeSolicitudesDeDeliveryComponent  implements OnInit {


  popUpMostrarDelivery: boolean = false;
  public cabecerasTabla: string[] = [
    'Cliente',
    'Fecha',
    'Foto',
    'Estado',
  ];
  public listaDeAtributosTabla: string[] = [
    'nombreCompleto',
    'fechaCompleta',
    'fotoUrl',
    'estado',
  ];
  public canalTabla: string | undefined;
  public listaTabla: any[] = [];
  private listaDePedidos: SolicitudDePedidoDeDelivery[] = [];

  solicitudReservaSeleccionada: SolicitudDePedidoDeDelivery|null|undefined = null;

  

  constructor(
    private clienteService: ClienteService,
    private alertService: AlertService,
    private notificacionService: NotificacionService,
    private usuarioService: UsuarioService,
    private auth: Auth,
    private cd: ChangeDetectorRef,
    private pedidoDeDeliveryService: PedidoDeDeliveryService,
    private solicitudDePedidoService: SolicitudDePedidoService,
  ) 
  {
    this.canalTabla = SolicitudDePedidoService.TablaNombre;
  }

  async ngOnInit() 
  {
    try {
     
      this.listaDePedidos = await this.TraerLista() as SolicitudDePedidoDeDelivery[];
      console.log("this.listaDePedidos:",this.listaDePedidos);
    
      this.listaTabla = await this.CrearListaTabla(this.listaDePedidos);
    
      this.cd.detectChanges();
    } catch (error: any) {
      this.alertService.MostrarError('Error', error.message);
    }
  }

  private async TraerLista() 
  {
    let lista: SolicitudDePedidoDeDelivery[] = [];

    try 
    {
      const {data,error} = await this.solicitudDePedidoService.FiltrarPorEstadoBD(EstadoDeSolicitudDelivery.Pendiente);
      lista = SolicitudDePedidoService.DeserializarLista(data as any[]);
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
      this.solicitudReservaSeleccionada = SolicitudDePedidoService.TraerUnoPorId(this.listaDePedidos,$event.id) as SolicitudDePedidoDeDelivery;
      this.popUpMostrarDelivery = true;
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  onClickCerrarMostrarReserva()
  {
    this.popUpMostrarDelivery = false;
  }


  async onActualizarTabla(item: any) {
    try {
      
      this.listaDePedidos = await this.TraerLista() as SolicitudDePedidoDeDelivery[];
      this.listaTabla = await this.CrearListaTabla(this.listaDePedidos);
      this.cd.detectChanges();
    } catch (error: any) {
      this.alertService.MostrarError('Error', error.message);
    }
  }

  async onAgregarElemento(item: any) 
  {
    this.onActualizarTabla(item);
  }

  private async CrearListaTabla(listaDeSolicitud: SolicitudDePedidoDeDelivery[]) 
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

  private CrearUnObjetoTabla(solicitudDeDelibery:SolicitudDePedidoDeDelivery,
    usuarioDeserializado:Usuario
  ) 
  {
    let unObjetoTabla: any;
    
    if (solicitudDeDelibery) 
    {
      unObjetoTabla = {
        id: solicitudDeDelibery.id,
        nombreCompleto: usuarioDeserializado.nombreCompleto,
        fotoUrl: usuarioDeserializado.fotoUrl,
        fechaCompleta: FechaService.formatearFecha(solicitudDeDelibery.fecha),
        estado: EstadoDeSolicitudDelivery[solicitudDeDelibery.estado],
      };
    }

    return unObjetoTabla;
  }

  onClickBtnCerrarMostrarReserva()
  {
    this.popUpMostrarDelivery = false;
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

  }

  onClickBtnCerrarMostrarSolicitudDeDelivery() 
  {
    this.popUpMostrarDelivery = false;
  }
}