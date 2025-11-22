
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

import { RolePipe } from "../../pipes/role.pipe";
import { DniPipe } from "../../pipes/dni.pipe";
import { FechaPipe } from "../../pipes/fecha.pipe";
import { DecimalPipe, NgStyle, TitleCasePipe } from '@angular/common';


import { AlertService } from 'src/app/services/alert';
import { Auth } from 'src/app/services/auth';
import { environment } from 'src/environments/environment';
import { Roles } from 'src/app/enums/roles';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';
import { Router } from '@angular/router';
import { TipoEmpleado } from 'src/app/interface/tipo-empleado';
import { IonButton } from "@ionic/angular/standalone";
import { BtnCerrarComponent } from "../btn-cerrar/btn-cerrar.component";

import { SectorPipe } from "../../pipes/sector-pipe";
import { Pedido } from 'src/app/interface/pedido';
import { PedidosService } from 'src/app/services/pedidos-service';
import { Producto } from 'src/app/interface/producto';
import { ProductoService } from 'src/app/services/producto';
import { Mesa } from 'src/app/interface/mesa';
import { MesaService } from 'src/app/services/mesa';
import { OrdenService } from 'src/app/services/orden-service';
import { Orden } from 'src/app/interface/orden';
import { FotoProductoService } from 'src/app/services/foto-producto-service';
import { CarruselComponent } from "../carrusel/carrusel.component";
import { EstadoPedido } from 'src/app/enums/estado-pedido';
import { EstadoPedidoPipe } from 'src/app/pipes/estado-pedido-pipe';
import { Usuario } from 'src/app/class/usuario';
import { UsuarioService } from 'src/app/services/usuario';
import { AltaPedidoComponent } from '../alta-pedido/alta-pedido.component';
import { SweetAlertResult } from 'sweetalert2';
import { EstadoOrden } from 'src/app/enums/estado-orden';
import { NotificacionService } from 'src/app/services/notificacion-service';
import { UserOneSignal } from 'src/app/interface/user-one-signal';
import { OneSignalService } from 'src/app/services/one-signal-service';
import { TipoProductoService } from 'src/app/services/tipo-producto-service';
import { TipoProducto } from 'src/app/interface/tipo-producto';
import { EmpleadoService } from 'src/app/services/empleado-service';
import { PedidoDeDeliveryService } from 'src/app/services/pedido-de-delivery-service';
import { PedidoDelivery } from 'src/app/interface/pedido-delivery';
import { EstadoPedidoDeliveryPipe } from "../../pipes/estado-pedido-delivery-pipe";
import { PedidoDeliveryEstado } from 'src/app/enums/pedido-delivery-estado';
import { SolicitudDePedidoDeDelivery } from 'src/app/interface/solicitud-de-pedido-de-delivery';
import { OrdenDeDelivery } from 'src/app/interface/orden-de-delivery';
import { OrdenDeDeliveryService } from 'src/app/services/orden-de-delivery-service';

@Component({
  selector: 'app-mostrar-un-pedido-de-delivery',
  templateUrl: './mostrar-un-pedido-de-delivery.component.html',
  styleUrls: ['./mostrar-un-pedido-de-delivery.component.scss'],
  imports: [RolePipe, DniPipe, FechaPipe,
    NgStyle, TitleCasePipe, IonButton, BtnCerrarComponent, SectorPipe,
    DecimalPipe, CarruselComponent, EstadoPedidoPipe,
    AltaPedidoComponent, EstadoPedidoDeliveryPipe],
})
export class MostrarUnPedidoDeDeliveryComponent  implements OnInit {

  

  
  @Input() titulo: string = 'pedido';
  @Input() unPedido: PedidoDelivery|undefined = undefined;
  @Input() btnEditarEstado: boolean = false;
  @Input() backgroundColor: string = 'var(--black)';


  @Output() eventoDesavilitar: EventEmitter<PedidoDelivery> = new EventEmitter();
  @Output() eventoActivar: EventEmitter<PedidoDelivery> = new EventEmitter();
  @Output() descargarExcel: EventEmitter<PedidoDelivery> = new EventEmitter();
  @Output() eventoEliminar: EventEmitter<PedidoDelivery> = new EventEmitter();
  @Output() mostrarIngresos: EventEmitter<PedidoDelivery> = new EventEmitter();
  @Output() eventoCerrarPopUp: EventEmitter<void> = new EventEmitter();
  @Output() eventoAsignarMesa: EventEmitter<PedidoDelivery> = new EventEmitter();
  @Output() eventoActualizar: EventEmitter<PedidoDelivery> = new EventEmitter();


  

  estadounPedido: string|undefined;
  listaTablaIngresos: any[]  = [];
  listaDeAtributosIngresos: string[]  = [];
  listaDeColumnasIngresos: string[] = [];
  rolunPedidoStr: string = '';
  listaDeTiposDeEmpleados: TipoEmpleado[] = [];
  tipoDeEmpleadounPedido: TipoEmpleado|null = null;
  tipoDeEmpleadoStr: string = '';
  usuarioLog:Usuario|null = null;

  public producto:Producto|null = null;
  public fotoProducto:any[] = [];
  public solicitudDeDelivery:SolicitudDePedidoDeDelivery|null|undefined = null;

  idCarrusel: string = 'carrusel';


  btnAceptarPedido: boolean = false;
  btnPrepararPedido: boolean = false;
  btnRechazarPedido: boolean = false;
  btnMarcarComoEntregado: boolean = false;
  btnMarcarParaServir: boolean = false;
  btnCancelarPedido: boolean = false;
  btnModificarPedido: boolean = false;
  popUpModificarPedido: boolean = false;


  constructor(private pedidoDeDeliveryService:PedidoDeDeliveryService,
    private alertSer:AlertService,private auth:Auth,
    private router:Router,
    private tipoEmpleadoService:TipoEmpleadoService,private productoService:ProductoService,
    private mesaService:MesaService,private ordenService:OrdenService,
    private fotoDeProductoService:FotoProductoService,private usuarioSer:UsuarioService,
    private oneSignalService:OneSignalService,
    private notificacionService:NotificacionService,private tipoProductoService:TipoProductoService,
    private empleadoService:EmpleadoService,private ordenDeDeliveryService:OrdenDeDeliveryService
  ) 
  { 

  }

  async ngOnInit() 
  {
    try
    {
      this.usuarioLog = await this.ObtenerUsuarioLog() as Usuario;
      this.producto = await this.TraerUnProductoPorId(this.unPedido?.idDeProducto as number) as Producto;
      this.fotoProducto = await this.TraerListaDeFotosDeProducto(this.producto?.id as number);
     
      this.btnCancelarPedido = this.unPedido?.estado !== PedidoDeliveryEstado.Cancelado 
      && this.usuarioLog?.perfil === Roles.Cliente;

      this.btnMarcarParaServir = this.unPedido?.estado === PedidoDeliveryEstado.EnProceso
      && this.usuarioLog?.perfil === Roles.Empleado;

      this.btnPrepararPedido = this.unPedido?.estado === PedidoDeliveryEstado.ParaPreparar 
      && this.usuarioLog?.perfil === Roles.Empleado;



    
    } catch (error:any)
    {
      this.alertSer.MostrarError("Error",error.message);
    }
  }

  private async ObtenerUsuarioLog()
  {
    let email:string|undefined;
    let usuario:Usuario|undefined;
    try 
    {
      const {data,error} = await this.auth.getSesion();
      email = data?.session?.user?.email;
      const respuesta = await this.usuarioSer.TraerUnoPorEmailBD(email as string);
      const dataUsuario = respuesta.data as any[];
      usuario = await this.usuarioSer.DeserializarUno(dataUsuario[0]) as Usuario;
    } catch (error)
    {
      throw new Error("Error al obtener los datos del usuario");
    }

    return usuario;
  }

  private async ObtenerTipoDeEmpleadoPorId(id:number)
  {
    let tipo:TipoEmpleado|undefined = undefined;

    if(id)
    {
      try 
      {
        const {data,error} = await this.tipoEmpleadoService.TraerUnoPorIdBD(id);
        const dataTipo = data as any[];
        tipo = TipoEmpleadoService.DeserializarUno(dataTipo[0]);
      } catch (error:any) 
      {
        throw new Error("Error al obtener el usuario " + error.message);
      }
    }

    return tipo;
  }

  private async TraerListaDeFotosDeProducto(idDeProducto:number)
  {
    let lista:any[] = [];

    try 
    {
      const {data,error} = await this.fotoDeProductoService.FiltrarPorIdProductoBD(idDeProducto);
      lista = await this.fotoDeProductoService.DeserializarLista(data) as any[];

    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de productos " + error.message);
    }

    return lista;
  }

  private async TraerListaDeTiposDeEmpleados()
  {
    let lista:TipoEmpleado[] = [];

    try 
    {
      const {data,error} = await this.tipoEmpleadoService.TraerLista();
      lista = TipoEmpleadoService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de tipo de empleados " + error.message);
    }

    return lista;
  }

  private async TraerUnProductoPorId(id:number)
  {
    let producto:Producto|undefined;

    if(id)
    {
      try 
      {
        const {data,error} = await this.productoService.TraerUnoPorIdBD(id);
        const dataProducto = data as any[];
        producto = await ProductoService.DeserializarUno(dataProducto[0]);
      } catch (error:any) 
      {
        throw new Error("Error al obtener el usuario " + error.message);
      }
    }

    return producto;
  }

  private async TraerMesaPorId(id:number)
  {
    let mesa:Mesa|undefined;

    if(id)
    {
      try 
      {
        const {data,error} = await this.mesaService.TraerUnoPorIdBD(id);
        const dataMesa = data as any[];
        mesa = await this.mesaService.DeserializarUno(dataMesa[0]);
      } catch (error:any) 
      {
        throw new Error("Error al obtener el usuario " + error.message);
      }
    }

    return mesa;
  }


  async onClickBtnDesavilitar() 
  {
  
  }





  onClickCerrar() 
  {
    this.eventoCerrarPopUp.emit();
  }

  //#region  Eventos Botones

  async onClickBtnCancelarPedido() 
  {
    let rta:SweetAlertResult|undefined = undefined;
    try 
    {
      rta = await this.alertSer.MostrarQuestion(
        'Cancelar Pedido',
        '¿Está seguro que desea cancelar el pedido?',
        'Confirmar',
        'Cancelar',

      );

      if(rta?.isConfirmed)
      {
        await this.pedidoDeDeliveryService.ActualizarEstadoDePedido(this.unPedido?.id as number,PedidoDeliveryEstado.Cancelado);
        await this.alertSer.MostrarMensajeOk(
          'Pedido cancelado',
          'El pedido se ha cancelado correctamente'
        );
        this.eventoActualizar.emit(this.unPedido);
      }
      
    } catch (error:any) 
    {
      this.alertSer.MostrarError("Error",error.message);
    }
  }


  async onClickBtnMarcarParaServir() 
  {
    try 
    {
      await this.pedidoDeDeliveryService.ActualizarEstadoDePedido(this.unPedido?.id as number,
        PedidoDeliveryEstado.ParaServir);

     

      if(this.solicitudDeDelivery && (await this.VerificarEstadoOrden(this.solicitudDeDelivery)) == true)
      {
        const ordenDeDelivery = await this.TraerOrdenPorIdDeSolicitud(this.solicitudDeDelivery?.id as number) as OrdenDeDelivery;
        const notificacion = NotificacionService.CrearUnaNotificacion("Pedido Para Enviar","el pedido ya ha sido marcado como para entregar ",{router:'/listado-de-pedidos'});
        const mozo = await this.TraerUsuarioPorId(ordenDeDelivery?.idDeEmpleado as number) as Usuario;
        const listaDeUsuariosDeOneSignal = await this.oneSignalService.TraerLista() as UserOneSignal[];
        const usuarioDeOneSignal = await OneSignalService.TraerUnoPorExternalId(listaDeUsuariosDeOneSignal,mozo.externalId) as UserOneSignal;
        await OneSignalService.EnviarNotificacionUnUsuario(usuarioDeOneSignal,notificacion);
      }

      await this.alertSer.MostrarMensajeOk(
        'Pedido Marcado Como Completado',
        'El pedido se ha marcado como completado correctamente'
      );

      this.eventoActualizar.emit(this.unPedido);
      this.eventoCerrarPopUp.emit();
    } catch (error:any) 
    {
      this.alertSer.MostrarError("Error",error.message);
    }
  }

  async TraerOrdenPorIdDeSolicitud(idDeSolicitud: number)
  {
    let rta:OrdenDeDelivery|undefined;

    try 
    {
      const {data,error} = await this.ordenDeDeliveryService.TraerOrdenDeDeliveryPorIdDeSolicitudBD(idDeSolicitud);
      const dataOrden = data as any[];
      rta = OrdenDeDeliveryService.DeserializarUno(dataOrden[0]);

    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }

    return rta;
  }

  // async onClickBtnRechazarPedido() 
  // {
  //   try 
  //   {
  //     await this.pedidoDeDeliveryService.ActualizarEstadoDePedido(this.unPedido?.id,PedidoDeliveryEstado.Rechazado);
  //     this.alertSer.MostrarMensajeOk(
  //       'Pedido Rechazado',
  //       'El pedido se ha rechazado correctamente'
  //     );
  //     const cliente = await this.TraerUsuarioPorId(this.orden?.idDeCliente as number) as Usuario;
  //     const notificacion = NotificacionService.CrearUnaNotificacion("Rechazo de Pedido","Su pedido a sido rechazado ",{router:'/listado-de-pedidos'});


  //     this.eventoActualizar.emit(this.unPedido);
      
  //     const usuariosDeOneSignal = await this.oneSignalService.TraerLista() as UserOneSignal[];
  //     let clienteExId;
  //     clienteExId = cliente.externalId;
  //     const usuarioOneSignal = OneSignalService.TraerUnoPorExternalId(usuariosDeOneSignal,clienteExId) as UserOneSignal;
  //     await OneSignalService.EnviarNotificacionUnUsuario(usuarioOneSignal,notificacion);

  //     this.eventoCerrarPopUp.emit();
  //   } catch (error:any) 
  //   {
  //     this.alertSer.MostrarError("Error",error.message);
  //   }
  // }

  private async TraerUsuarioPorId(id:number)
  {
    let usuario:Usuario|undefined;
    try 
    {
      const {data,error} = await this.usuarioSer.TraerUnoPorIdBD(id);
      const dataUsuario = data as any[];
      usuario = await this.usuarioSer.DeserializarUno(dataUsuario[0]) as Usuario;
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return usuario;
  }


  async onClickBtnPrepararPedido() 
  {
    let orden:Orden|undefined;
    try 
    {
      await this.pedidoDeDeliveryService.ActualizarEstadoDePedido(
        this.unPedido?.id as number ,PedidoDeliveryEstado.EnProceso);
      
      await this.alertSer.MostrarMensajeOk(
        'Pedido Marcado Como En Preparacion',
        'El pedido se ha marcado como en preparacion correctamente'
      );
      this.eventoActualizar.emit(this.unPedido);
      this.eventoCerrarPopUp.emit();
    } catch (error:any) 
    {
      this.alertSer.MostrarError("Error",error.message);
    }
  }

  async onClickBtnAceptarPedido() 
  {
    let orden:Orden|undefined;
    let rta:boolean = false;
    try 
    {
       
    } catch (error:any) 
    {
      this.alertSer.MostrarError("Error",error.message);
    }
  }

  private async TraerListaDeEmpleados()
  {
    let lista:Usuario[] = [];

    try 
    {
      const {data,error} = await this.empleadoService.TraerLista();
      const dataEmpleado = data as any[];
      const listaDeserializada = await this.empleadoService.DeserializarLista(dataEmpleado) as Usuario[];
      lista = listaDeserializada;
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de registro de espera " + error.message);
    }

    return lista;
  }

  private async FiltrarUsuarioPorRole(roles:Roles)
  {
    let rta:Usuario[] = [];
    try 
    {
      const {data,error} = await this.usuarioSer.FiltrarUsuariosPorRol(roles);
      rta = await this.usuarioSer.DeserializarLista(data) as Usuario[];
    
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de productos " + error.message);
    }
    return rta;
  }

  private async FiltrarListaDeTiposDeEmpleadosPorSector(sector:number)
  {
    let rta:TipoEmpleado[] = [];
    try 
    {
      const {data,error} = await this.tipoEmpleadoService.FiltrarTipoDeEmpleadoPorSector(sector);
      rta = TipoEmpleadoService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de productos " + error.message);
    }
    return rta;
  }

  private async FiltrarUsuariosPorIdDeTipo(id:number)
  {
    let listaDeUsuarios:Usuario[] = [];
    try 
    {
      const data = await this.empleadoService.FiltrarPorTipoBD(id);
      const dataUsuario = data as any[];
      listaDeUsuarios = await this.empleadoService.DeserializarLista(dataUsuario) as Usuario[];
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return listaDeUsuarios;
  }

  

  private async TraerUnTipoDeProductoPorId(id:number)
  {
    let tipo:TipoProducto|undefined;

    if(id)
    {
      try 
      {
        const {data,error} = await this.tipoProductoService.TraerUnoPorIdBD(id);
        const dataTipo = data as any[];
        tipo = TipoProductoService.DeserializarUno(dataTipo[0]);
      } catch (error:any) 
      {
        throw new Error("Error al obtener el usuario " + error.message);
      }
    }

    return tipo;
  }

  onClickBtnModificarPedido() 
  {
    this.popUpModificarPedido = true;
  }

  // async onModificarPedido($event: any) 
  // {
  //   try 
  //   {
  //     if(!$event || !this.unPedido)
  //     {
  //       throw new Error("Error al actualizar el pedido");
  //     }

  //     console.log("this.unPedido:",this.unPedido);
  //     console.log("$event:",$event);

  //     await this.unPedidoSer.ActualizarUno
  //     (
  //       this.unPedido?.id as number,
  //       this.unPedido?.idDeOrden as number,
  //       this.unPedido?.idDeProducto as number,
  //       $event.cantidad,
  //       new Date(),
  //       EstadoPedido.Pendiente
  //     )
      
  //     await this.alertSer.MostrarMensajeOk(
  //       'Pedido actualizado',
  //       'El pedido se ha actualizado correctamente'
  //     );

  //     const notificacion = NotificacionService.CrearUnaNotificacion("Pedido Actualizado","la mesa " + this.mesa?.numero + " ha modificado el pedido",{router:'/listado-de-pedidos'});
  //     const mozo = await this.TraerUsuarioPorId(this.orden?.idDeEmpleado as number) as Usuario;
  //     const listaDeUsuariosDeOneSignal = await this.oneSignalService.TraerLista() as UserOneSignal[];
  //     const usuarioDeOneSignal = await OneSignalService.TraerUnoPorExternalId(listaDeUsuariosDeOneSignal,mozo.externalId) as UserOneSignal;
  //     await OneSignalService.EnviarNotificacionUnUsuario(usuarioDeOneSignal,notificacion);

  //     this.popUpModificarPedido = false;

  //     this.eventoActualizar.emit(this.unPedido as Pedido);
  //     this.eventoCerrarPopUp.emit();

  //   } catch (error:any) 
  //   {
  //     this.alertSer.MostrarError("Error",error.message);
  //   }
   
  // }

  onClickBtnCerrarMostrarPedido() 
  {
    this.popUpModificarPedido = false;
  }

 
  //#endregion

  private async VerificarEstadoOrden(solicitudDeDelivery:SolicitudDePedidoDeDelivery)
  {
    let rta:boolean = false;
    try 
    {
      const listaDePedidos = await this.TraerPedidosDeUnaSolicitudDeDelivery(solicitudDeDelivery.id as number);
      const listaDePedidosActivos = PedidoDeDeliveryService.
      TraerActivos(listaDePedidos) as PedidoDelivery[];
      const listaDePedidosAceptados = PedidoDeDeliveryService.FiltrarPorEstado(
        listaDePedidos,PedidoDeliveryEstado.ParaServir) as PedidoDelivery[];
      rta = listaDePedidosActivos.length === listaDePedidosAceptados.length;
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }

    return rta;
  }

  private async TraerPedidosDeUnaSolicitudDeDelivery(id:number)
  {
    let rta:PedidoDelivery[] = [];
    try 
    {
      const {data,error} = await this.pedidoDeDeliveryService.FiltrarPorIdDeSolicitudBD(id);
      const dataPedidos = data as any[];
      rta = PedidoDeDeliveryService.DeserializarLista(dataPedidos) as PedidoDelivery[];
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return rta;
  }


  
 


}
