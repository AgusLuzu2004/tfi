import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

import { RolePipe } from "../../pipes/role.pipe";
import { DniPipe } from "../../pipes/dni.pipe";
import { FechaPipe } from "../../pipes/fecha.pipe";
import { CurrencyPipe, DecimalPipe, NgStyle, TitleCasePipe } from '@angular/common';


import { AlertService } from 'src/app/services/alert';
import { Auth } from 'src/app/services/auth';



import { Router } from '@angular/router';

import { IonButton, IonTitle } from "@ionic/angular/standalone";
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


import { CarruselComponent } from "../carrusel/carrusel.component";
import { EstadoPedido } from 'src/app/enums/estado-pedido';
import { EstadoPedidoPipe } from 'src/app/pipes/estado-pedido-pipe';
import { Usuario } from 'src/app/class/usuario';

import { ClienteService } from 'src/app/services/cliente-service';
import { EstadoOrden } from 'src/app/enums/estado-orden';
import { EstadoOrdenPipe } from "../../pipes/estado-orden-pipe";
import { EmpleadoService } from 'src/app/services/empleado-service';
import { UsuarioService } from 'src/app/services/usuario';
import { Roles } from 'src/app/enums/roles';
import { TablaPedidosPopUpComponent } from '../tabla-pedidos-pop-up/tabla-pedidos-pop-up.component';
import { SweetAlertResult } from 'sweetalert2';
import { EstadoMesa } from 'src/app/enums/estado-mesa';
import { environment } from 'src/environments/environment';
import { Descuento } from 'src/app/interface/descunto';
import { DescuentoService } from 'src/app/services/descuento-service';
import { Juego } from 'src/app/interface/juego';
import { JuegoService } from 'src/app/services/juego-service';
import { ChatRoomService } from 'src/app/services/chat-room-service';
import { ChatRoom } from 'src/app/interface/chat-room';
import { EstadoChatRoom } from 'src/app/enums/estado-chat-room';
import { NotificacionService } from 'src/app/services/notificacion-service';
import { UserOneSignal } from 'src/app/interface/user-one-signal';
import { OneSignalService } from 'src/app/services/one-signal-service';
import { FacturaService } from 'src/app/services/factura-service';
import { TipoFactura } from 'src/app/enums/tipo-factura';
import { Propina } from 'src/app/interface/propina';
import { IEstadoDeSatisfaccionService } from 'src/app/services/estado-de-satisfaccion-service';
import { PropinaService } from 'src/app/services/propina-service';
import { IEstadoDeSatisfaccion } from 'src/app/interface/estado-de-satisfaccion';
import { Factura } from 'src/app/interface/factura';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { EmailJsService } from 'src/app/services/email-js-service';
import { SolicitudDePedidoDeDelivery } from 'src/app/interface/solicitud-de-pedido-de-delivery';
import { PedidoDeDeliveryService } from 'src/app/services/pedido-de-delivery-service';
import { PedidoDelivery } from 'src/app/interface/pedido-delivery';
import { PedidoDeliveryEstado } from 'src/app/enums/pedido-delivery-estado';
import { SolicitudDePedidoService } from 'src/app/services/solicitud-de-pedido.service';
import { EstadoDeSolicitudDelivery } from 'src/app/enums/estado-de-solicitud-delivery';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';
import { TipoEmpleado } from 'src/app/interface/tipo-empleado';
import { OrdenDeDeliveryService } from 'src/app/services/orden-de-delivery-service';
import { OrdenDeDelivery } from 'src/app/interface/orden-de-delivery';
import { EstadoDeSolicitudDeliveryPipe } from "../../pipes/estado-de-solicitud-delivery-pipe";
import { ListadoDePedidosDeDeliberyPopUpComponent } from "../listado-de-pedidos-de-delibery-pop-up/listado-de-pedidos-de-delibery-pop-up.component";
import { AltaComentarioComponent } from "../alta-comentario/alta-comentario.component";
import { FormControl, Validators } from '@angular/forms';
import { EstadoOrdenDelivery } from 'src/app/enums/estado-orden-delivery';

@Component({
  selector: 'app-mostrar-delivery',
  templateUrl: './mostrar-delivery.component.html',
  styleUrls: ['./mostrar-delivery.component.scss'],
  imports: [RolePipe, DniPipe, FechaPipe,
    NgStyle, TitleCasePipe, IonButton, BtnCerrarComponent, SectorPipe,
    DecimalPipe, CarruselComponent, EstadoPedidoPipe, IonTitle, EstadoOrdenPipe,
    CurrencyPipe,
    TablaPedidosPopUpComponent,
    EstadoDeSolicitudDeliveryPipe,
    ListadoDePedidosDeDeliberyPopUpComponent, AltaComentarioComponent],
})
export class MostrarDeliveryComponent  implements OnInit {







  btnMarcarComoEntregado: boolean = false;
  @Input() orden:Orden|null = null;
  @Input() solicitudDeDelivery:SolicitudDePedidoDeDelivery|null|undefined = null;
  @Output() eventoCerrarPopUp:EventEmitter<void> = new EventEmitter();
  @Output() eventoActualizar:EventEmitter<any> = new EventEmitter();
  public listaDePedidos:PedidoDelivery[] = [];
  public cliente:Usuario|null = null;
  public listaDeProductos:Producto[] = [];
  public listaDePedidosView:any[] = [];
  public importeTotal:number = 0;
  public empleado:Usuario|null = null;
  private usuarioLog:Usuario|null = null;
  private listaDeDescuentos:Descuento[] = [];
  private listaDeEstadoDeSatisfaccion:IEstadoDeSatisfaccion[] = [];
  private listaDeJuegos:Juego[] = [];
  motivoDeRechazo: string|undefined|null = null;

  comentarioControl: FormControl<any> = new FormControl("", [Validators.required,
    Validators.minLength(5),Validators.maxLength(100),
  ]);

  btnMarcarComoTerminada: boolean = false;
  btnVerPedidos: boolean = false;
  tiempoDeEsperaMayor: string|number = 0;
  popUpMostrarListaDePedidos: boolean = false;
  btnPagarOrden: boolean = false;
  listaDeDescuentosView: any[]|null = null;
  estadoPropina: boolean = false;
  propina:Propina|undefined|null = null;
  btnEnviarSolicitud: boolean = false;
  btnAceptarSolicitud: boolean = false;
  btnRechazarSolicitud: boolean = false;
  popUpAltaComentario: boolean = false;
  btnEnviarPedido: boolean = false;
  mostrarTiempoDeEspera: boolean = false;

  

  constructor(private pedidosService:PedidosService,
    private productoService:ProductoService,
    private alertService:AlertService,
    private auth:Auth,private clienteService:ClienteService,
    private ordenService:OrdenService,private empleadoSer:EmpleadoService,
    private usuarioSer:UsuarioService,private descuentoService:DescuentoService,
    private juegoSer:JuegoService,private chatRoomService:ChatRoomService,
    private oneSignalService:OneSignalService,private facturaService:FacturaService,
    private propinaService:PropinaService,private estadoDeSatisfaccionService:IEstadoDeSatisfaccionService,
    private emailJsServ:EmailJsService,private pedidoDeDeliveryService:PedidoDeDeliveryService,
    private solicitudDePedidoService:SolicitudDePedidoService,
    private tipoEmpleadoService:TipoEmpleadoService,
    private ordenDeDeliveryService:OrdenDeDeliveryService,

  ) 
  { 

  }

  ordenDeDelivery:OrdenDeDelivery|undefined|null = null;

  async ngOnInit() 
  {
    let productoConMayorTiempo:Producto|undefined;
    try 
    {
      console.log("this.solicitudDeDelivery:",this.solicitudDeDelivery);
      this.usuarioLog = await this.ObtenerUsuarioLog() as Usuario;
      this.listaDePedidos = await this.TraerListaDePedidosFiltradaPorSolicitud(this.solicitudDeDelivery?.id as number);
      
      this.cliente = await this.TraerUnClientePorId(this.solicitudDeDelivery?.idDeCliente as number);
      this.btnEnviarSolicitud = this.solicitudDeDelivery?.estado === EstadoDeSolicitudDelivery.Solicitud 
      && this.usuarioLog?.perfil === Roles.Cliente;

      if(this.listaDePedidos && this.listaDePedidos.length > 0)
      {
        this.listaDeProductos = await this.TraerListaDeProductos(this.listaDePedidos);
        this.listaDePedidosView = await this.ObtenerListaDePedidosView(this.listaDeProductos,this.listaDePedidos);
      }


      if(this.solicitudDeDelivery?.estado === EstadoDeSolicitudDelivery.Aceptada)
      {
        this.ordenDeDelivery = await this.TraerOrdenDeDelivery(this.solicitudDeDelivery?.id as number)  as OrdenDeDelivery;
        this.empleado = await this.TraerUnEmpleadoPorId( this.ordenDeDelivery.idDeEmpleado as number) as Usuario;
       
        this.btnEnviarPedido = this.usuarioLog?.perfil === Roles.Empleado 
        && this.solicitudDeDelivery?.estado === EstadoDeSolicitudDelivery.Aceptada 
        && this.usuarioLog?.id === this.empleado?.id;

        this.mostrarTiempoDeEspera = this.solicitudDeDelivery.estado === EstadoDeSolicitudDelivery.Aceptada 
        && this.usuarioLog?.perfil === Roles.Cliente 
        && this.ordenDeDelivery.estado === EstadoOrdenDelivery.EnProceso;
      }

      

      this.btnVerPedidos = this.listaDePedidos.length > 0;

      this.btnAceptarSolicitud = this.solicitudDeDelivery?.estado === EstadoDeSolicitudDelivery.Pendiente 
      && (this.usuarioLog?.perfil === Roles.Dueño || this.usuarioLog?.perfil === Roles.Supervisor);
      
      this.btnRechazarSolicitud = this.solicitudDeDelivery?.estado === EstadoDeSolicitudDelivery.Pendiente 
      && (this.usuarioLog?.perfil === Roles.Dueño || this.usuarioLog?.perfil === Roles.Supervisor);

    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  async TraerOrdenDeDelivery(idDeSolicitud: number): Promise<OrdenDeDelivery|undefined> 
  {
    let rta:OrdenDeDelivery|undefined;
    try 
    {
      const {data,error} = await this.ordenDeDeliveryService.TraerOrdenDeDeliveryPorIdDeSolicitudBD(idDeSolicitud);
      rta = OrdenDeDeliveryService.DeserializarUno(data[0]);
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return rta;
  
  }

  private async TraerTipoEmpleadoPorNombre(nombre:string)
  {
    let tipo:TipoEmpleado|undefined;
    try 
    {
      const {data,error} = await this.tipoEmpleadoService.TraerUnoPorNombreBD(nombre);
      const dataArr = data as any[];
      tipo = TipoEmpleadoService.DeserializarUno(dataArr[0]);
    } catch (error:any) 
    {
      throw new Error("Error al obtener el delivery " + error.message);
    }
    return tipo;
  }

  private async TraerListaDePedidosFiltradaPorSolicitud(id:number)
  {
    let lista:PedidoDelivery[] = [];
    
    try 
    {
      const {data,error} = await this.pedidoDeDeliveryService.FiltrarPorIdDeSolicitudBD(id);
      lista = PedidoDeDeliveryService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de pedidos " + error.message);
    }

    return lista;
  }


  onClickCerrar() 
  {
    this.eventoCerrarPopUp.emit(); 
  }

  onClickBtnVerPedidos() 
  {
    this.popUpMostrarListaDePedidos = true;
  }

  async onClickBtnMarcarComoCompletada()
  {
    try 
    {
      // if(this.orden)
      // {
      //   await this.ordenService.ActualizarEstadoBD(this.orden?.id as number,EstadoOrden.Completado);
      
      //   await this.chatRoomService.ActualizarEstadoBD(this.orden?.idDeChatRoom as number,EstadoChatRoom.Inactivo);
      //   this.orden.estado = EstadoOrden.Completado;
      //   await this.alertService.MostrarMensajeOk(
      //     'Orden Completada',
      //     'La orden se ha marcado como completada correctamente'
      //   );

       

        const notificacion = NotificacionService.CrearUnaNotificacion("Pedido Entregado","El pedido se ha entregado correctamente ",{router:'/listado-de-pedidos'});
        const usuarios = await this.FiltrarUsuarioPorRole(Roles.Dueño) as Usuario[];
        const supervisores = await this.FiltrarUsuarioPorRole(Roles.Supervisor) as Usuario[];
        usuarios.push(...supervisores);
        const listaDeUsuariosDeOneSignal = await this.oneSignalService.TraerLista() as UserOneSignal[];
        const listaDeOneOneSignalFiltrada = await OneSignalService.FiltrarUsuariosPorListaDeUsuarios(listaDeUsuariosDeOneSignal,usuarios) as UserOneSignal[];
        await OneSignalService.EnviarNotificacionListaDeUsuarios(listaDeOneOneSignalFiltrada,notificacion);
        
  
      //   this.eventoActualizar.emit(this.orden as Orden);
      //   this.eventoCerrarPopUp.emit();
      // }
    } catch (error:any) 

    {
      this.alertService.MostrarError("Error",error.message);
    }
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

  private async TraerUnClientePorId(id:number)
  {
    let usuario:Usuario|null = null;
    try 
    {
      const {data,error} = await this.clienteService.TraerUnoPorIdBD(id);
      const dataUsuario = data as any[];
      usuario = await this.clienteService.DeserializarUno(dataUsuario[0]) as Usuario;
    } catch (error)
    {
      throw new Error("Error al obtener los datos del usuario");
    }

    return usuario;
  }

  private async TraerUnEmpleadoPorId(id:number)
  {
    let usuario:Usuario|null = null;
    try 
    {
      const {data,error} = await this.empleadoSer.TraerUnoPorIdBD(id);
      const lista = data as any[]; 
      usuario = await this.empleadoSer.DeserializarUno(lista[0]) as Usuario;
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }

    return usuario;
  }

  private async ObtenerListaDePedidosView(listaDeProductos:Producto[],listaDePedidos:PedidoDelivery[])
  {
    let lista:any[] = [];
    let cantidad:number = 0;
    let sumaDeImporte:number = 0;
    let listaFiltrada:PedidoDelivery[]|undefined = [];

    if(listaDePedidos && listaDeProductos)
    {
      for (let i = 0; i < listaDeProductos.length; i++) 
      {
        listaFiltrada = PedidoDeDeliveryService.FiltrarPorProducto(listaDePedidos,listaDeProductos[i].id);
        console.log("listaFiltrada:",listaFiltrada);

        if(listaFiltrada && listaFiltrada.length > 0)
        {
          cantidad = PedidoDeDeliveryService.ObtenerCantidadTotalDePedidosDeUnProducto(listaDePedidos,listaDeProductos[i].id);
          sumaDeImporte = listaDeProductos[i].precio * cantidad;
          this.importeTotal += sumaDeImporte;
          lista.push(this.CrearUnObjetoView(listaDeProductos[i],cantidad,this.importeTotal));
        }
      }
    }

    return lista;
  }

  private CrearUnObjetoView(producto:Producto|undefined,cantidad:number,sumaDeImporte:number)
  {
    let unObjeto:any;
    if(producto && cantidad)
    {
      unObjeto = 
      {
        id: producto.id,
        productoNombre: producto.nombre,
        cantidad: cantidad,
        tiempoDeEspera: producto.tiempoEstimado,
        precio: producto.precio,
      }
    }

    return unObjeto;
  }

  private async CrearListaDeDescuentosView(listaDeDescuentos:Descuento[])
  {
    let lista:any[] = [];
    let juego:Juego|undefined;

    if(listaDeDescuentos)
    {
      for (let i = 0; i < listaDeDescuentos.length; i++) 
      {
        juego = await this.TraerUnJuegoPorId(listaDeDescuentos[i].idDeJuego);
        this.importeTotal = (1 - listaDeDescuentos[i].porcentaje) * this.importeTotal;
      
        
        lista.push(this.CrearUnObjetoDescuentoView(listaDeDescuentos[i],juego as Juego));
      }
    }

    return lista;
  }

  private async TraerUnJuegoPorId(id:number)
  {
    let juego:Juego|undefined;
    try 
    {
      const {data,error} = await this.juegoSer.TraerUnoPorIdBD(id);
      juego = JuegoService.DeserializarUno(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return juego;
  }

  private CrearUnObjetoDescuentoView(descuento:Descuento,juego:Juego)
  {
    let unObjeto:any;
    if(descuento)
    {
      unObjeto = 
      {
        id: descuento.id,
        juego: juego.nombre,
        cantidad: 1,
        porcentaje: descuento.porcentaje,
      }
    }

    return unObjeto;
  }

  private async FiltrarDescuentosPorIdDeOrden(id:number)
  {
    let lista:Descuento[] = [];
    try 
    {
      const {data,error} = await this.descuentoService.FiltrarIdDeOrdenBD(id);
      lista = DescuentoService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de descuentos " + error.message);
    }

    return lista;
  }

  private static VerificarEstadoDePedidos(listaDePedidos:Pedido[]):boolean
  { 
    let listaDePedidosFiltradas:Pedido[]|undefined = [];
    let listaDePedidosActivos:Pedido[]|undefined = [];
    let resultado:boolean = false;
    
    if(listaDePedidos)
    {
      listaDePedidosActivos = PedidosService.TraerPedidosActivos(listaDePedidos) as Pedido[];
      listaDePedidosFiltradas = PedidosService.FiltrarPorEstado(listaDePedidos,EstadoPedido.Completado);
      console.log("listaDePedidosAceptados:",listaDePedidosActivos);

      if(listaDePedidosFiltradas && listaDePedidosFiltradas.length > 0 
        && listaDePedidosActivos.length > 0)
      {
        resultado = listaDePedidosFiltradas.length === listaDePedidosActivos.length;
        console.log("resultado:",resultado);
      }
    }

    return resultado;
  }

  private async TraerListaDeProductos(listaDePedidos:PedidoDelivery[])
  {
    let lista:Producto[] = [];
    try 
    {
      const {data,error} = await this.productoService.TraerLista();
      lista = ProductoService.DeserializarLista(data);
      lista = ProductoService.ObtenerListaDeProductosFiltradaPorListaDePedidosDeDelivery(lista,listaDePedidos);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de productos " + error.message);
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

  onClickBtnCerrarMostrarListaDePedidos() 
  {
    this.popUpMostrarListaDePedidos = false;
  }

 

  async onClickBtnPagarOrden() 
  {
    let rta:SweetAlertResult|undefined;
    
    try 
    {
     
   
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  private async TraerUltimaFactura()
  {
    let factura:Factura|undefined;
    try 
    {
      const data = await this.facturaService.TraerUltimaFacturaBD();
      factura = FacturaService.DeserializarUno(data[0]);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la ultima factura " + error.message);
    }
    return factura;
  }

  private async FiltrarEmpleadoPorIdDeTipo(idDeTipo:number)
  {
    let listaDeEmpleado:Usuario[] = [];
    try 
    {
      const {data,error} = await this.empleadoSer.FiltrarUsuariosPorIdDeTipoBD(idDeTipo);
      const dataArr = data as any[];
      const empleado =  await this.empleadoSer.DeserializarUno(dataArr[0]) as Usuario;
      listaDeEmpleado =  [empleado];  
    } catch (error:any) 
    {
      throw new Error("Error al obtener el delivery " + error.message);
    }
    return listaDeEmpleado;
  }

  

 

  private async TraerUnChatRoomPorId(id:number)
  {
    let chatRoom:ChatRoom|undefined;
    try 
    {
      const data = await this.chatRoomService.TraerUnoPorIdBD(id);
      chatRoom = ChatRoomService.DeserializarUno(data[0]);
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return chatRoom;
  }

  async onActualizarTablaPedidos($event: any) 
  {
    this.listaDePedidos = await this.TraerListaDePedidosFiltradaPorSolicitud(this.solicitudDeDelivery?.id as number);
  }

  async onClickBtnMarcarComoEntregado() 
  {
    try 
    {

      if(this.orden)
      {
        await this.ordenService.ActualizarEstadoBD(this.orden?.id as number,EstadoOrden.Entregada);
        this.orden.estado = EstadoOrden.Entregada;
        await this.alertService.MostrarMensajeOk(
          'Orden Entregada',
          'La orden se ha marcado como entregada correctamente'
        );
        this.eventoActualizar.emit(this.orden as Orden);
        this.eventoCerrarPopUp.emit();
      }

    } catch (error) 
    {
      this.alertService.MostrarError('Error','No se pudo cambiar el estado del pedido');
    }
  }

  ObtenerPorcentajeStr(unDescuento:Descuento) 
  {
    return DescuentoService.ObtenerPorcentajeStr(unDescuento)
  }

  async onClickBtnEnviarSolicitud() 
  {
    try 
    {
      await this.solicitudDePedidoService.ActualizarEstadoBD(
        this.solicitudDeDelivery?.id as number,
        EstadoDeSolicitudDelivery.Pendiente
      );
      const solicitud =  this.solicitudDeDelivery as SolicitudDePedidoDeDelivery;
      solicitud.estado = EstadoDeSolicitudDelivery.Pendiente;

      const notificacion = NotificacionService.CrearUnaNotificacion("Nueva Solicitud De Delibery","un cliente a enviado una nueva solicitud de pedido de delivery",{router:'/listado-de-pedidos'});
      const usuarios = await this.FiltrarUsuarioPorRole(Roles.Dueño) as Usuario[];
      const supervisores = await this.FiltrarUsuarioPorRole(Roles.Supervisor) as Usuario[];
      usuarios.push(...supervisores);
      const listaDeUsuariosDeOneSignal = await this.oneSignalService.TraerLista() as UserOneSignal[];
      const listaDeOneOneSignalFiltrada = await OneSignalService.FiltrarUsuariosPorListaDeUsuarios(listaDeUsuariosDeOneSignal,usuarios) as UserOneSignal[];
      await OneSignalService.EnviarNotificacionListaDeUsuarios(listaDeOneOneSignalFiltrada,notificacion);

      await this.alertService.MostrarMensajeOk(
        'Solicitud Enviada',
        'La solicitud de pedido se ha enviado correctamente,cuando se acepte o rechace se le notificara'
      );

    } catch (error:any) 
    {
      this.alertService.MostrarError('Error','No se pudo enviar la solicitud de pedido ' + error.message);
    }
  }

  async onClickBtnRechazarSolicitud() 
  {
    try 
    {
      this.popUpAltaComentario = true;

    } catch (error:any) 
    {
      this.alertService.MostrarError('Error','No se pudo enviar la solicitud de pedido ' + error.message);
    }
  }

  async onClickBtnAceptarSolicitud()
  {
    try 
    {
      const tipo = await this.TraerTipoEmpleadoPorNombre('Repartidor');
      console.log("tipo:",tipo);
      const listaDeEmpleado = await this.FiltrarEmpleadoPorIdDeTipo(tipo?.id as number);
      console.log("listaDeEmpleado:",listaDeEmpleado);
      this.empleado = listaDeEmpleado[0];

      if(!this.empleado)
      {
        throw new Error("Error al obtener el empleado");
      }

      await this.solicitudDePedidoService.ActualizarEstadoBD(
        this.solicitudDeDelivery?.id as number,
        EstadoDeSolicitudDelivery.Aceptada
      );
      const solicitud =  this.solicitudDeDelivery as SolicitudDePedidoDeDelivery;
      solicitud.estado = EstadoDeSolicitudDelivery.Aceptada;

      const notificacion = NotificacionService.CrearUnaNotificacion(" Solicitud Aceptada","se ha aceptado su solicitud de pedido de delivery",{router:'/listado-de-pedidos'});
      const usuarios = await this.FiltrarUsuarioPorRole(Roles.Cliente) as Usuario[];
      const listaDeUsuariosDeOneSignal = await this.oneSignalService.TraerLista() as UserOneSignal[];
      const listaDeOneOneSignalFiltrada = await OneSignalService.FiltrarUsuariosPorListaDeUsuarios(listaDeUsuariosDeOneSignal,usuarios) as UserOneSignal[];
      await OneSignalService.EnviarNotificacionListaDeUsuarios(listaDeOneOneSignalFiltrada,notificacion);

      
     

      await this.pedidoDeDeliveryService.ActualizarEstadoDeListaDePedidos(this.listaDePedidos,
        PedidoDeliveryEstado.ParaServir
      );

      await this.chatRoomService.CrearUno();
      const chatRooms = await this.TraerListaDeChatRooms();
      const ultimoChatRoom = ChatRoomService.TraerElDeMayorId(chatRooms) as ChatRoom;

      await this.ordenDeDeliveryService.CrearUno(
        this.solicitudDeDelivery?.id as number,
        this.empleado.id as number,
        ultimoChatRoom.id as number
      );



      await this.alertService.MostrarMensajeOk(
        'Solicitud Aceptada',
        'La solicitud se ha aceptado correctamente'
      );



      this.eventoActualizar.emit();
      this.eventoCerrarPopUp.emit();

    } catch (error:any) 
    {
      this.alertService.MostrarError('Error','No se pudo enviar la solicitud de pedido ' + error.message);
    }
  }

  private async TraerListaDeChatRooms()
  {
    let lista:ChatRoom[] = [];

    try
    {
      const data = await this.chatRoomService.TraerTodos();
      lista = ChatRoomService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de chat rooms " + error.message);
    }

    return lista;
  }

  ObtenerEstadoDeSatisfaccion() {
    throw new Error('Method not implemented.');
    }

    private async TraerPropinaPorIdDeOrden(id:number)
    {
      let propina:Propina|undefined;
      try 
      {
        const {data,error} = await this.propinaService.FiltrarIdDeOrdenBD(id);
        const listaDeserializada = PropinaService.DeserializarLista(data);
        propina = listaDeserializada[0];
      } catch (error:any) 
      {
        // throw new Error("Error al obtener la propina " + error.message);
      }
      return propina;
    }

    private async TraerListaDeEstadoDeSatisfaccion()
    {
      let lista:IEstadoDeSatisfaccion[] = [];

      try 
      {
        const {data,error} = await this.estadoDeSatisfaccionService.TraerLista();
        lista = IEstadoDeSatisfaccionService.DeserializarLista(data);
      } catch (error:any) 
      {
        throw new Error("Error al obtener la lista de estado de satisfaccion " + error.message);
      }
      return lista;
    }

    private async GenerarFacturaPdfDeFactura(factura:Factura)
    {
      let pdfName:string|undefined|null = undefined;
      const data = {
        numero: factura.id,
        url: '',
        pdf: ''
      }
      try 
      {
        // const nivelDeSatisfaccion = await IEstadoDeSatisfaccionService.TraerUnoPorId(this.listaDeEstadoDeSatisfaccion,this.propina?.idDeSatisfaccion as number) as IEstadoDeSatisfaccion;
        // const usuario = this.usuarioLog as Usuario;
        // const descuentoView = DescuentoService.ObtenerListaDeDescuentosConJuego(this.listaDeDescuentos,this.listaDeJuegos) as {juego:string,porcentaje:string}[];
        // const listaDePedidosView = PedidosService.ObtenerListaDeItems(this.listaDePedidos,this.listaDeProductos) as {descripcion:string,cantidad:number,precio:number,total:number}[];
        // const importeSinDescuentos = PedidosService.CalcularImporteTotal(this.listaDePedidos ,this.listaDeProductos);
        // const importeTotal = this.importeTotal;

        // let html = FacturaService.ObtenerHtmlDeFactura(factura,
        //   usuario,nivelDeSatisfaccion.nombre,this.orden as Orden,descuentoView,listaDePedidosView,importeSinDescuentos,importeTotal
        // );
        // const div = document.createElement('div');
        // div.innerHTML = html;
        // div.style.width = "24cm";
        // // div.style.height = "35cm";
        // div.style.position = "absolute";
        // div.style.left = "-9999px";
        // document.body.appendChild(div);
        // const canvas = await html2canvas(div,
        //                       {
        //                         allowTaint: true,
        //                         useCORS: true,
                  
        //                         scale: 1,
        //                       });
        //   console.log("canvas:",canvas);
        //   const dataURL = canvas.toDataURL("image/png");
        //   const doc = new jsPDF();
        //   doc.setFont('helvetica');
        //   doc.setFontSize(15);
        //   doc.addImage(dataURL, 'PNG', 5, 2, 200, 280);
        //   // doc.output('dataurlnewwindow');
        //   const pdfBlob = doc.output('blob');
        //   const file = new File([pdfBlob], 'factura.pdf', { type: 'application/pdf' });

        //   if(!factura)
        //   {
        //     throw new Error("Error al obtener la factura");
        //   }
        //   if(factura?.pdf)
        //   {
        //     pdfName = await this.facturaService.GuardarArchivo("factura",file);
        //     await this.facturaService.AgregarPdf(factura.id,pdfName as string);
        //   }else{
        //     pdfName = factura.pdf;
        //   }
        //   if(!pdfName)
        //   {
        //     throw new Error("Error al guardar el archivo");
        //   }
        //   const enlace = await  this.facturaService.TraerPdf(pdfName);
        //   if(!enlace)
        //   {
        //     throw new Error("Error al obtener el enlace");
        //   }
        //   data.url = enlace;
        //   data.pdf = pdfName;
      } catch (error:any) 
      {
        console.log("error:",error);
        this.alertService.MostrarError('Error','No se pudo generar la factura' + error.message);
      }

      return data;
    }

    private async TraerListaDeJuegos()
    {
      let lista:Juego[] = [];
      try 
      {
        const {data,error} = await this.juegoSer.TraerLista();
        lista = JuegoService.DeserializarLista(data);
      } catch (error:any) 
      {
        throw new Error("Error al obtener la lista de juegos " + error.message);
      }
      return lista;
    }

  
    onClickBtnCerrarAltaComentario() 
    {
      this.popUpAltaComentario = false;
    }
      
    async onClickEnviarComentario($event: string) 
    {
      try 
      {
        this.motivoDeRechazo = $event;

        await this.solicitudDePedidoService.ActualizarEstadoBD(
          this.solicitudDeDelivery?.id as number,
          EstadoDeSolicitudDelivery.Rechazada
        );
        const solicitud =  this.solicitudDeDelivery as SolicitudDePedidoDeDelivery;
        solicitud.estado = EstadoDeSolicitudDelivery.Rechazada;
  
        const notificacion = NotificacionService.CrearUnaNotificacion("Actualizacion de Solicitud De Delibery","solicitud de pedido de delivery rechazada , motivo: " + this.motivoDeRechazo,{router:'/listado-de-pedidos'});
        const usuarios = await this.FiltrarUsuarioPorRole(Roles.Cliente) as Usuario[];
        const listaDeUsuariosDeOneSignal = await this.oneSignalService.TraerLista() as UserOneSignal[];
        const listaDeOneOneSignalFiltrada = await OneSignalService.FiltrarUsuariosPorListaDeUsuarios(listaDeUsuariosDeOneSignal,usuarios) as UserOneSignal[];
        await OneSignalService.EnviarNotificacionListaDeUsuarios(listaDeOneOneSignalFiltrada,notificacion);
  
        await this.pedidoDeDeliveryService.ActualizarEstadoDeListaDePedidos(this.listaDePedidos,
          PedidoDeliveryEstado.Cancelado
        );

        await this.alertService.MostrarMensajeOk(
          'Solicitud Rechazada',
          'La solicitud de pedido se ha rechazada correctamente'
        );

      


        this.eventoActualizar.emit();
        this.eventoCerrarPopUp.emit();

        
      } catch (error) 
      {
        
      }
    }

  onComentarioInvalidoEvent($event: any) 
  {

    try 
    {
      console.log("evento:",$event.value);
      console.log("this.comentarioControl:",this.comentarioControl.value);

      const rta = this.mensajeDeErrorComentario;
      if(rta)
      {
        throw new Error(rta);
      }
    } catch (error:any) 
    {
      this.alertService.MostrarError('Error',error.message);
    }
   
  }

  async onClickBtnEnviarOrden() 
  {
    try 
    {
      if(!this.ordenDeDelivery)
      {
        throw new Error("Error al obtener el orden de delivery");
      }

      await this.ordenDeDeliveryService.ActualizarEstadoBD(
        this.solicitudDeDelivery?.id as number,
        EstadoOrdenDelivery.EnViaje
      ); 
      this.ordenDeDelivery.estado = EstadoOrdenDelivery.EnViaje;
      await this.alertService.MostrarMensajeOk(
        'Orden En Viaje',
        'Se cambió el estado de la orden de delivery a En Viaje'
      );
    } catch (error) 
    {
      this.alertService.MostrarError('Error','No se pudo cambiar el estado del pedido');
    }
  }

  get mensajeDeErrorComentario(): string | undefined {
    if (this.comentarioControl.errors) {
      return this.comentarioControl.errors['required']
        ? 'El comentario es obligatorio'
        : this.comentarioControl.errors['minlength']
        ? 'El comentario debe tener al menos 10 caracteres'
        : this.comentarioControl.errors['maxlength']
        ? 'El comentario no puede tener más de 100 caracteres'
        : '';
    }
    return undefined;
  }

}





  

   


    


  


