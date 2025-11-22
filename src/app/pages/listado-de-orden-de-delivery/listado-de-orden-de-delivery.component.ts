import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { TablaComponent } from "src/app/components/tabla/tabla.component";
import { MostarUsuarioComponent } from "src/app/components/mostar-usuario/mostar-usuario.component";
import { Usuario } from 'src/app/class/usuario';
import { ListadoMesasPage } from "../listado-mesas/listado-mesas.page";
import { MostarMesaComponent } from "src/app/components/mostar-mesa/mostar-mesa.component";
import { Mesa } from 'src/app/interface/mesa';
import { UsuarioService } from 'src/app/services/usuario';
import { TipoEmpleado } from 'src/app/interface/tipo-empleado';
import { AlertService } from 'src/app/services/alert';
import { MesaService } from 'src/app/services/mesa';
import { OrdenService } from 'src/app/services/orden-service';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';
import { Orden } from 'src/app/interface/orden';
import { EstadoOrden } from 'src/app/enums/estado-orden';
import { BtnCerrarComponent } from "src/app/components/btn-cerrar/btn-cerrar.component";
import { Pedido } from 'src/app/interface/pedido';
import { PedidosService } from 'src/app/services/pedidos-service';
import { Auth } from 'src/app/services/auth';
import { EstadoPedido } from 'src/app/enums/estado-pedido';
import { ProductoService } from 'src/app/services/producto';
import { Producto } from 'src/app/interface/producto';
import { TipoProductoService } from 'src/app/services/tipo-producto-service';
import { TipoProducto } from 'src/app/interface/tipo-producto';
import { MostrarPedidoComponent } from 'src/app/components/mostrar-pedido/mostrar-pedido.component';
import { environment } from 'src/environments/environment';
import { Roles } from 'src/app/enums/roles';
import { OrdenDeDelivery } from 'src/app/interface/orden-de-delivery';
import { ClienteService } from 'src/app/services/cliente-service';
import { NotificacionService } from 'src/app/services/notificacion-service';
import { SolicitudReservaService } from 'src/app/services/solicitud-de-reserva-service';
import { OrdenDeDeliveryService } from 'src/app/services/orden-de-delivery-service';
import { EstadoOrdenDelivery } from 'src/app/enums/estado-orden-delivery';
import { SolicitudDePedidoDeDelivery } from 'src/app/interface/solicitud-de-pedido-de-delivery';
import { SolicitudDePedidoService } from 'src/app/services/solicitud-de-pedido.service';
import { MapaService } from 'src/app/services/mapa-api-service';
import { FechaService } from 'src/app/services/fecha.service';
import { MostrarDeliveryComponent } from "src/app/components/mostrar-delivery/mostrar-delivery.component";
import { EstadoDeSolicitudDelivery } from 'src/app/enums/estado-de-solicitud-delivery';


@Component({
  selector: 'app-listado-de-orden-de-delivery',
  templateUrl: './listado-de-orden-de-delivery.component.html',
  styleUrls: ['./listado-de-orden-de-delivery.component.scss'],
    imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    TablaComponent,
    BtnCerrarComponent,
    MostarMesaComponent,
    MostrarDeliveryComponent
],
})
export class ListadoDeOrdenDeDeliveryComponent  implements OnInit {


    listaDeOrdenes: OrdenDeDelivery[] = [];
    ordenSeleccionada: OrdenDeDelivery | null = null;
    usuarioLogeado:Usuario|null = null;
    popUpMostrarOrden: boolean = false;
    solicitudDeDeliverySeleccionada: SolicitudDePedidoDeDelivery|null|undefined = null;
    listaDeSolicitudes: SolicitudDePedidoDeDelivery[] = [];
  
    public cabecerasTabla: string[] = [
      'Cliente','Direccion','Fecha','Foto',

    ];
    public listaDeAtributosTabla: string[] = [
      'cliente',
      'direccion',
      'fecha',
      'fotoUrl',
    ];
    public canalTabla: string | undefined = 'ordenDeDelivery';
    public listaTabla: any[] = [];
  
  

    
  
    constructor(
      private clienteService: ClienteService,
      private alertService: AlertService,
      private notificacionService: NotificacionService,
      private auth: Auth,
      private ordenDeDeliveryService: OrdenDeDeliveryService,
      private cd: ChangeDetectorRef,
      private solicitudDePedidoService: SolicitudDePedidoService,
      private mapaService:MapaService
    ) {}
  
    async ngOnInit() 
    {
      try 
      {
        this.listaDeOrdenes = await this.TraerOrdenes() as OrdenDeDelivery[];
        this.listaDeSolicitudes = await this.TraerListaDeSolicitudes() as SolicitudDePedidoDeDelivery[];
        this.listaTabla = await this.CrearListaTabla(this.listaDeOrdenes);
      } catch (error: any) {
        this.alertService.MostrarError('Error', error.message);
      }
    }
  
    private async TraerOrdenes()
    {
      let lista: OrdenDeDelivery[] = [];

      try
      {
        const {data,error} = await this.ordenDeDeliveryService.FiltrarPorEstadoBD(EstadoOrdenDelivery.EnProceso);
        lista = OrdenDeDeliveryService.DeserializarLista(data);
      }catch (error:any)
      {
        throw new Error("Error al obtener la lista de ordenes " + error.message); 
      }

      return lista;
    }

    private async TraerListaDeSolicitudes() 
    {
      let lista: SolicitudDePedidoDeDelivery[] = [];

      try 
      {
        const {data,error} = await this.solicitudDePedidoService.FiltrarPorEstadoBD(EstadoDeSolicitudDelivery.Aceptada);
        const dataSolicitud = data as any[];
        lista = SolicitudDePedidoService.DeserializarLista(dataSolicitud);
      } catch (error:any) 
      {
        throw new Error("Error al obtener la lista de solicitudes " + error.message); 
      }

      return lista;
    }
  
  
    async onClickElemento($event: any) 
    {
      try 
      {
        this.ordenSeleccionada = OrdenDeDeliveryService.TraerUnoPorId(this.listaDeOrdenes,$event.id) as OrdenDeDelivery;
        this.solicitudDeDeliverySeleccionada = SolicitudDePedidoService.TraerUnoPorId(this.listaDeSolicitudes, this.ordenSeleccionada.idDeSolicitudDePedidoDeDelivery) as SolicitudDePedidoDeDelivery;
        this.popUpMostrarOrden = true;
      } catch (error:any) 
      {
        this.alertService.MostrarError("Error",error.message);
      }
    }
  
    onClickCerrarMostrar()
    {
      this.popUpMostrarOrden = false;
    }
  
  
    async onActualizarTabla(item: any) {
      try {
        
        this.listaDeOrdenes = await this.TraerOrdenes() as OrdenDeDelivery[];
        this.listaTabla = await this.CrearListaTabla(this.listaDeOrdenes);
      } catch (error: any) {
        this.alertService.MostrarError('Error', error.message);
      }
    }
  
    async onAgregarElemento(item: any) 
    {
      this.onActualizarTabla(item);
    }
  
    private async CrearListaTabla(listaDeSolicitud: OrdenDeDelivery[]) 
    {
      let listaStr: any[] = [];
      let usuarioDeserializado: Usuario;
      let solicitud_de_pedido_de_delivery:SolicitudDePedidoDeDelivery|undefined;
      let direccion:string|undefined;
  
      if (listaDeSolicitud) 
      {
        for (let i = 0; i < listaDeSolicitud.length; i++) 
        {
          solicitud_de_pedido_de_delivery = await this.TraerUnaSolicitudDeDeliveryPorId(listaDeSolicitud[i].idDeSolicitudDePedidoDeDelivery) as SolicitudDePedidoDeDelivery;
          direccion = await this.mapaService.obtenerDireccion(solicitud_de_pedido_de_delivery.latitud,solicitud_de_pedido_de_delivery.longitud);
          
          listaStr.push(await this.CrearUnObjetoTabla(listaDeSolicitud[i],solicitud_de_pedido_de_delivery,
            direccion as string
          ));
        }
      }
  
      return listaStr;
    }

    private async TraerUnaSolicitudDeDeliveryPorId(id:number)
    {
      let solicitud:SolicitudDePedidoDeDelivery|undefined;

      if(id)
      {
        try 
        {
          const {data,error} = await this.solicitudDePedidoService.TraerUnoPorIdBD(id);
          const dataSolicitud = data as any[];
          solicitud = SolicitudDePedidoService.DeserializarUno(dataSolicitud[0]) as SolicitudDePedidoDeDelivery;
        } catch (error:any) 
        {
          throw new Error("Error al obtener el usuario " + error.message);
        }
      }

      return solicitud;
    }
  
    private async CrearUnObjetoTabla(orden_de_delivery:OrdenDeDelivery,solicitud_de_pedido_de_delivery:SolicitudDePedidoDeDelivery,
      direccion:string)
    {
      let unObjetoTabla: any;

      const cliente = await this.TraerUnUsuarioPorId(solicitud_de_pedido_de_delivery.idDeCliente) as Usuario;

      if (orden_de_delivery) 
      {
        unObjetoTabla = {
          id: orden_de_delivery.id,
          direccion:direccion,
          fecha: FechaService.formatearFecha(solicitud_de_pedido_de_delivery.fecha),
          cliente: cliente.nombreCompleto,
          fotoUrl: cliente.fotoUrl,
        };
      }
  
      return unObjetoTabla;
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

    onClickBtnCerrarMostrarOrden() 
    {
      this.popUpMostrarOrden = false;
    }


}
