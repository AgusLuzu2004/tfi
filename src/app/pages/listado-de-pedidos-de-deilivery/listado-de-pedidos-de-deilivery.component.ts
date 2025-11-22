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
import { PedidoDelivery } from 'src/app/interface/pedido-delivery';
import { Producto } from 'src/app/interface/producto';
import { ProductoService } from 'src/app/services/producto';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';
import { TipoEmpleado } from 'src/app/interface/tipo-empleado';
import { PedidoDeliveryEstado } from 'src/app/enums/pedido-delivery-estado';
import { TipoProductoService } from 'src/app/services/tipo-producto-service';
import { TipoProducto } from 'src/app/interface/tipo-producto';
import { MostrarUnPedidoDeDeliveryComponent } from "src/app/components/mostrar-un-pedido-de-delivery/mostrar-un-pedido-de-delivery.component";


@Component({
  selector: 'app-listado-de-pedidos-de-deilivery',
  templateUrl: './listado-de-pedidos-de-deilivery.component.html',
  styleUrls: ['./listado-de-pedidos-de-deilivery.component.scss'],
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
    MostrarDeliveryComponent,
    MostrarUnPedidoDeDeliveryComponent
],
})
export class ListadoDePedidosDeDeiliveryComponent  implements OnInit {



  popUpMostrarDelivery: boolean = false;
  public cabecerasTabla: string[] = [
    'Producto',
    'Cantidad',
    'Estado',
  ];
  public listaDeAtributosTabla: string[] = [
    'nombre',
    'cantidad',
    'estado',
  ];
  public canalTabla: string | undefined;
  public listaTabla: any[] = [];
  private listaDePedidos: PedidoDelivery[] = [];

  solicitudReservaSeleccionada: PedidoDelivery|null|undefined = null;
  private usuarioLog:Usuario|null = null;
  private listaDeProductos:Producto[] = [];
  pedidoSeleccionado: PedidoDelivery|undefined;

  

  constructor(
    private clienteService: ClienteService,
    private alertService: AlertService,
    private notificacionService: NotificacionService,
    private usuarioService: UsuarioService,
    private auth: Auth,
    private cd: ChangeDetectorRef,
    private pedidoDeDeliveryService: PedidoDeDeliveryService,
    private productoService : ProductoService,
    private usuarioSer:UsuarioService,
    private tipoDeEmpleadoService:TipoEmpleadoService,
    private solicitudDePedidoService:SolicitudDePedidoService,
    private tipoDeProductoService:TipoProductoService,
  ) 
  {
    this.canalTabla = SolicitudDePedidoService.TablaNombre;
  }

  async ngOnInit() 
  {

    try 
    {

      this.listaDePedidos = await this.TraerLista() as PedidoDelivery[];
      this.usuarioLog = await this.ObtenerUsuarioLog() as Usuario;

      if(this.usuarioLog.perfil === Roles.Empleado && this.listaDePedidos.length > 0)
      {
        const tipoEmpleado = await this.TraerTipoDeEmpleadoPorId(this.usuarioLog.idDeTipo as number) as TipoEmpleado;
        const sector = tipoEmpleado.sector
        const listaDeTipoProductos = await this.TraerListaDeTipoProductosFiltradaPorSector(sector);
        this.listaDeProductos = await this.ObtenerListaDeProductosFiltradaPorListaDeTipos(listaDeTipoProductos);
        this.listaDePedidos = PedidoDeDeliveryService.FiltrarPedidosPorListaDeProductos(this.listaDePedidos,this.listaDeProductos);
      }

      this.listaTabla = await this.CrearListaTabla(this.listaDePedidos);
      this.cd.detectChanges();
    } catch (error: any) {
      this.alertService.MostrarError('Error', error.message);
    }
  }

  async TraerListaDeTipoProductosFiltradaPorSector(sector:number)
  {
    let lista:TipoProducto[] = [];

    try 
    {
      const {data,error} = await this.tipoDeProductoService.FiltrarTipoProductosPorSector(sector);
      lista = TipoProductoService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de productos " + error.message);
    }

    return lista;
  }



  async TraerTipoDeEmpleadoPorId(arg0: number)
  {
    let rta:TipoEmpleado|undefined;
    try 
    {
      const {data,error} = await this.tipoDeEmpleadoService.TraerUnoPorIdBD(arg0);
      const dataArr = data as any[];
      rta = TipoEmpleadoService.DeserializarUno(dataArr[0]);
    } catch (error:any) 
    {
      throw new Error("Error al obtener el tipo de empleado " + error.message);
    }
    return rta;
  
  }



  private async ObtenerUsuarioLog()
  {
    let email:string|undefined;
    let usuario:Usuario|undefined;
    try 
    {
      const user = JSON.parse(localStorage.getItem(environment.usuarioLocalStorageKey) as string);

      if(user && user.perfil === Roles.Anonimo)
      {
        usuario = user;
      }else{
        const {data,error} = await this.auth.getSesion();
        email = data?.session?.user?.email;
        const respuesta = await this.usuarioSer.TraerUnoPorEmailBD(email as string);
        const dataUsuario = respuesta.data as any[];
        usuario = await this.usuarioSer.DeserializarUno(dataUsuario[0]) as Usuario;
      }

    } catch (error) 
    {
      throw new Error("Error al obtener los datos del usuario");
    }

    return usuario;
  }

  private async TraerLista() 
  {
    let lista: PedidoDelivery[] = [];

    try 
    {
      const {data,error} = await this.pedidoDeDeliveryService.FiltrarEstadoBD(PedidoDeliveryEstado.ParaPreparar);
      lista = PedidoDeDeliveryService.DeserializarLista(data as any[]);
    } catch (error: any) 
    {
      throw new Error(
        'Error al obtener la lista de solicitudes de reserva pendientes ' + error.message
      );
    }

    return lista;
  }

  private async ObtenerListaDeProductosFiltradaPorListaDeTipos(listaDeTipoProductos:TipoProducto[])
  {
    let lista:Producto[] = [];

    listaDeTipoProductos.forEach(async (element) =>
    {
      const listaDeProductosFiltrada = await this.TraerListaDeProductosDePorTipo(element.id) as Producto[];
      lista.push(...listaDeProductosFiltrada);
    });

    return lista;
  }

  private async TraerListaDeProductosDePorTipo(tipo:number)
  {
    let lista:Producto[] = [];
    try 
    {
      const {data,error} = await this.productoService.FiltrarTipoBD(tipo);
      lista = ProductoService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de productos " + error.message);
    } 

    return lista;
  }


  onClickElemento($event: any) 
  {
    try 
    {
     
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
      
     
      this.cd.detectChanges();
    } catch (error: any) {
      this.alertService.MostrarError('Error', error.message);
    }
  }

  async onAgregarElemento(item: any) 
  {
    this.onActualizarTabla(item);
  }

  private async CrearListaTabla(listaDeSolicitud: PedidoDelivery[]) 
  {
    let listaStr: any[] = [];
    let usuarioDeserializado: Usuario;
    let solicitudDeDelibery:SolicitudDePedidoDeDelivery;
    let productoDeserializado:Producto;

    if (listaDeSolicitud) 
    {
      for (let i = 0; i < listaDeSolicitud.length; i++) 
      {
        productoDeserializado = await this.TraerUnProductoPorId(listaDeSolicitud[i].idDeProducto) as Producto;
        listaStr.push(this.CrearUnObjetoTabla(listaDeSolicitud[i],productoDeserializado));
      }
    }

    return listaStr;
  }

  private async TraerUnProductoPorId(id:number)
  {
    let producto:Producto|undefined;

    if(id)
    {
      try 
      {
        const {data,error} = await this.productoService.TraerUnoPorIdBD(id);
        const dataArr = data as any[];
        console.log("dataArr:",dataArr);
        producto = ProductoService.DeserializarUno(dataArr[0]);
      } catch (error:any) 
      {
        throw new Error("Error al obtener el usuario " + error.message);
      }
    }

    return producto;
  }

  private async TraerUnaSolicitudDeDeliveryPorId(id:number)
  {
    let solicitud:SolicitudDePedidoDeDelivery|undefined;

    if(id)
    {
      try 
      {
        const {data,error} = await this.solicitudDePedidoService.TraerUnoPorIdBD(id);
        const dataArr = data as any[];
        console.log("dataArr:",dataArr);
        solicitud = SolicitudDePedidoService.DeserializarUno(dataArr[0]);
      } catch (error:any) 
      {
        throw new Error("Error al obtener el usuario " + error.message);
      }
    }

    return solicitud;
  }

  private CrearUnObjetoTabla(pedido_delivery:PedidoDelivery,producto:Producto
  ) 
  {
    let unObjetoTabla: any;
    
    if (pedido_delivery) 
    {
      unObjetoTabla = 
      {
        id: pedido_delivery.id,
        nombre: producto.nombre,
        cantidad: pedido_delivery.cantidad,
        estado: pedido_delivery.estado,
      }
    }

    return unObjetoTabla;
  }



  onClickBtnCerrarMostrarDelivery() {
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



