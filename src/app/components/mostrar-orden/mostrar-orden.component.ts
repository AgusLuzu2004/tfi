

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

@Component({
  selector: 'app-mostrar-orden',
  templateUrl: './mostrar-orden.component.html',
  styleUrls: ['./mostrar-orden.component.scss'],
  imports: [RolePipe, DniPipe, FechaPipe,
    NgStyle, TitleCasePipe, IonButton, BtnCerrarComponent, SectorPipe,
    DecimalPipe, CarruselComponent, EstadoPedidoPipe, IonTitle, EstadoOrdenPipe,
    CurrencyPipe,
    TablaPedidosPopUpComponent
  ],

})
export class MostrarOrdenComponent  implements OnInit {








  
  btnMarcarComoEntregado: boolean = false;
  @Input() orden:Orden|null = null;
  @Output() eventoCerrarPopUp:EventEmitter<void> = new EventEmitter();
  @Output() eventoActualizar:EventEmitter<Orden> = new EventEmitter();
  
  public listaDePedidos:any[] = [];
  

  public cliente:Usuario|null = null;
  public listaDeProductos:Producto[] = [];
  public listaDePedidosView:any[] = [];
  public mesa:Mesa|null = null;
  public importeTotal:number = 0;
  public empleado:Usuario|null = null;
  private usuarioLog:Usuario|null = null;
  private listaDeDescuentos:Descuento[] = [];
  private listaDeEstadoDeSatisfaccion:IEstadoDeSatisfaccion[] = [];
  private listaDeJuegos:Juego[] = [];
  btnMarcarComoTerminada: boolean = false;
  
  btnVerPedidos: boolean = false;
  tiempoDeEsperaMayor: string|number = 0;
  popUpMostrarListaDePedidos: boolean = false;
  btnPagarOrden: boolean = false;

  btnPedirCuenta: any;
  listaDeDescuentosView: any[]|null = null;
  estadoPropina: boolean = false;
  propina:Propina|undefined|null = null;
  

  constructor(private pedidosService:PedidosService,
    private productoService:ProductoService,
    private alertService:AlertService,
    private auth:Auth,private clienteService:ClienteService,
    private router:Router,private mesaService:MesaService,
    private ordenService:OrdenService,private empleadoSer:EmpleadoService,
    private usuarioSer:UsuarioService,private descuentoService:DescuentoService,
    private juegoSer:JuegoService,private chatRoomService:ChatRoomService,
    private oneSignalService:OneSignalService,private facturaService:FacturaService,
    private propinaService:PropinaService,private estadoDeSatisfaccionService:IEstadoDeSatisfaccionService,
    private emailJsServ:EmailJsService,
  ) 
  { 

  }

  async ngOnInit() 
  {
    let productoConMayorTiempo:Producto|undefined;
    try 
    {
      this.usuarioLog = await this.ObtenerUsuarioLog() as Usuario;


      if(this.usuarioLog?.perfil === Roles.Empleado)
      {
        this.listaDePedidos =  await this.TraerListaDePedidosDeEmpleado();
      }else{
        this.listaDePedidos = await this.TraerListaDePedidos();
      }
     

      this.listaDePedidos = await this.TraerListaDePedidos();
      console.log("this.listaDePedidos:",this.listaDePedidos);


      this.cliente = await this.TraerUnClientePorId(this.orden?.idDeCliente as number) as Usuario;
      this.empleado = await this.TraerUnEmpleadoPorId(this.orden?.idDeEmpleado as number) as Usuario;
      this.mesa = await this.TraerMesaPorId(this.orden?.idDeMesa as number) as Mesa;
      this.listaDeProductos = await this.TraerListaDeProductos(this.listaDePedidos);
      this.listaDeDescuentos = await this.FiltrarDescuentosPorIdDeOrden(this.orden?.id as number);
      this.propina = await this.TraerPropinaPorIdDeOrden(this.orden?.id as number);
      this.listaDeEstadoDeSatisfaccion = await this.TraerListaDeEstadoDeSatisfaccion();

      this.estadoPropina = this.propina !== undefined 
      && this.propina !== null;

      if(this.listaDeDescuentos && this.listaDeDescuentos.length > 0)
      {
        this.listaDeDescuentosView = await this.CrearListaDeDescuentosView(this.listaDeDescuentos);
      }
      
      
      productoConMayorTiempo = ProductoService.BuscarProductoConMayorTiempoDeEspera(this.listaDeProductos);
      this.tiempoDeEsperaMayor = productoConMayorTiempo?.tiempoEstimado as number;

      this.btnPedirCuenta = this.orden?.estado === EstadoOrden.Entregada 
      && (
        this.usuarioLog?.perfil === Roles.Cliente
        || this.usuarioLog?.perfil === Roles.Anonimo
      );

      const pedidosActivos = PedidosService.TraerPedidosActivos(this.listaDePedidos) as Pedido[];
      this.listaDePedidosView = await this.ObtenerListaDePedidosView(this.listaDeProductos,pedidosActivos);


      this.btnMarcarComoEntregado = this.orden?.estado === EstadoOrden.Pendiente 
      && MostrarOrdenComponent.VerificarEstadoDePedidos(this.listaDePedidos) == true;

      this.btnVerPedidos = this.listaDePedidos.length > 0;
      this.btnMarcarComoTerminada = this.orden?.estado === EstadoOrden.Pagada && this.usuarioLog?.perfil === Roles.Empleado;
      this.btnPagarOrden =  this.orden?.estado === EstadoOrden.ParaPagar;
      this.listaDeJuegos = await this.TraerListaDeJuegos();
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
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
      if(this.orden)
      {
        await this.ordenService.ActualizarEstadoBD(this.orden?.id as number,EstadoOrden.Completado);
        await this.mesaService.ActualizarEstadoBD(this.orden?.idDeMesa as number,EstadoMesa.Disponible);
        await this.chatRoomService.ActualizarEstadoBD(this.orden?.idDeChatRoom as number,EstadoChatRoom.Inactivo);
        this.orden.estado = EstadoOrden.Completado;
        await this.alertService.MostrarMensajeOk(
          'Orden Completada',
          'La orden se ha marcado como completada correctamente'
        );

       

        const notificacion = NotificacionService.CrearUnaNotificacion("Orden Completada","La orden de la mesa " + this.mesa?.numero + " se ha completado correctamente ",{router:'/listado-de-ordenes'});
        const usuarios = await this.FiltrarUsuarioPorRole(Roles.Dueño) as Usuario[];
        const supervisores = await this.FiltrarUsuarioPorRole(Roles.Supervisor) as Usuario[];
        usuarios.push(...supervisores);
        const listaDeUsuariosDeOneSignal = await this.oneSignalService.TraerLista() as UserOneSignal[];
        const listaDeOneOneSignalFiltrada = await OneSignalService.FiltrarUsuariosPorListaDeUsuarios(listaDeUsuariosDeOneSignal,usuarios) as UserOneSignal[];
        await OneSignalService.EnviarNotificacionListaDeUsuarios(listaDeOneOneSignalFiltrada,notificacion);
        
  
        this.eventoActualizar.emit(this.orden as Orden);
        this.eventoCerrarPopUp.emit();
      }
    } catch (error:any) 

    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  private async TraerListaDePedidos()
  {
    let lista:Pedido[] = [];
    try 
    {
      const {data,error} = await this.pedidosService.FiltrarIdDeOrdenBD(this.orden?.id as number);
      lista = PedidosService.DeserializarLista(data) as Pedido[];
      //lista = PedidosService.TraerPedidosActivos(lista) as Pedido[];
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de pedidos " + error.message);
    }

    return lista;
  }

  private async TraerListaDePedidosDeEmpleado()
  {
    let rta:Pedido[] = [];
    try 
    {
      const lista = await this.TraerListaDePedidos();
      rta = PedidosService.FiltrarPorEstado(lista,EstadoPedido.Pendiente) as Pedido[];

    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de pedidos " + error.message);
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

  private async TraerMesaPorId(id:number)
  {
    let mesa:Mesa|undefined;
    try 
    {
      const {data,error} = await this.mesaService.TraerUnoPorIdBD(id);
      const dataMesa = data as any[];
      mesa = await this.mesaService.DeserializarUno(dataMesa[0]) as Mesa;
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return mesa;
  }

  private async ObtenerListaDePedidosView(listaDeProductos:Producto[],listaDePedidos:Pedido[])
  {
    let lista:any[] = [];
    let cantidad:number = 0;
    let sumaDeImporte:number = 0;
    let listaFiltrada:Pedido[]|undefined = [];

    if(listaDePedidos && listaDeProductos)
    {
      for (let i = 0; i < listaDeProductos.length; i++) 
      {
        listaFiltrada = PedidosService.FiltrarPorProducto(listaDePedidos,listaDeProductos[i].id);
        console.log("listaFiltrada:",listaFiltrada);

        if(listaFiltrada && listaFiltrada.length > 0)
        {
          cantidad = PedidosService.ObtenerCantidadTotalDePedidosDeUnProducto(listaDePedidos,listaDeProductos[i].id);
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

  private async TraerListaDeProductos(listaDePedidos:Pedido[])
  {
    let lista:Producto[] = [];
    try 
    {
      const {data,error} = await this.productoService.TraerLista();
      lista = ProductoService.DeserializarLista(data);
      lista = ProductoService.ObtenerListaDeProductosFiltradaPorListaDePedidos(lista,listaDePedidos);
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
      const usuarioDeLaOrden = await this.TraerUnClientePorId(this.orden?.idDeCliente as number) as Usuario;
      const listaDeUsuariosDeOneSignal = await this.oneSignalService.TraerLista() as UserOneSignal[];

      rta = await this.alertService.MostrarQuestion(
        'Pagar Cuenta',
        '¿Está seguro de pagar la cuenta?',
        'Si',
        'No'
      );

      if(rta?.isConfirmed && this.orden)
      {

        await this.alertService.MostrarMensajeOk(
          'Pago',
          'La cuenta se ha pagado correctamente'
        );

        this.orden.estado = EstadoOrden.Pagada;
        await this.ordenService.ActualizarEstadoBD(this.orden?.id as number,EstadoOrden.Pagada);
        await this.facturaService.CrearUnoBD(this.orden?.id as number,TipoFactura.C);
        const factura = await this.TraerUltimaFactura() as Factura;
        const data = await this.GenerarFacturaPdfDeFactura(factura);

        
        if(usuarioDeLaOrden.perfil === Roles.Cliente)
        {
          await this.emailJsServ.EnviarEmailDeFactura(usuarioDeLaOrden as Usuario,factura);
        }else{
          const notificacionDeAnonimo = NotificacionService.CrearUnaNotificacion(
            "Factura generada con éxito",
            "Tu factura se ha creado correctamente. Haz clic aquí para visualizarla.",
            { url: data.url }
          );
          const usuarioAnonimoOS = await OneSignalService.TraerUnoPorExternalId(listaDeUsuariosDeOneSignal,usuarioDeLaOrden.externalId) as UserOneSignal;
          await OneSignalService.EnviarNotificacionUnUsuario(usuarioAnonimoOS,notificacionDeAnonimo);
        }

        if(this.orden)
        {
          const notificacion = NotificacionService.CrearUnaNotificacion("Orden Pagada","La orden de la mesa " + this.mesa?.numero + " pago la cuenta ",{router:'/listado-de-pedidos'});
          const mozo = await this.TraerUnEmpleadoPorId(this.orden?.idDeEmpleado as number) as Usuario;
          const usuarioDeOneSignal = await OneSignalService.TraerUnoPorExternalId(listaDeUsuariosDeOneSignal,mozo.externalId) as UserOneSignal;
          await OneSignalService.EnviarNotificacionUnUsuario(usuarioDeOneSignal,notificacion);
        }

        this.eventoActualizar.emit(this.orden as Orden);
        this.eventoCerrarPopUp.emit();
        
      }
   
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

  async onClickBtnPedirCuenta() 
  {
    try {
      if (this.orden) {
        await this.ordenService.ActualizarEstadoBD(this.orden.id as number,EstadoOrden.ParaPagar);
        this.orden.estado = EstadoOrden.ParaPagar;
        await this.alertService.MostrarMensajeOk(
          'Orden',
          'El estado de la orden se ha actualizado correctamente, en unos minutos el mozo se contactará con usted'
        );

        const notificacion = NotificacionService.CrearUnaNotificacion("Cliente Pidio Cuenta","El cliente de la mesa " + this.mesa?.numero + " pidio la cuenta ",{router:'/listado-de-pedidos'});
        const mozo = await this.TraerUnEmpleadoPorId(this.orden?.idDeEmpleado as number) as Usuario;
        const listaDeUsuariosDeOneSignal = await this.oneSignalService.TraerLista() as UserOneSignal[];
        const usuarioDeOneSignal = await OneSignalService.TraerUnoPorExternalId(listaDeUsuariosDeOneSignal,mozo.externalId) as UserOneSignal;
        await OneSignalService.EnviarNotificacionUnUsuario(usuarioDeOneSignal,notificacion);
        this.eventoActualizar.emit(this.orden as Orden);
        this.eventoCerrarPopUp.emit();
      }
    } catch (error) {

      this.alertService.MostrarError('Error','No se pudo cambiar el estado del pedido');
    }
  }

  async onActualizarTablaPedidos($event: any) 
  {
    this.listaDePedidos = await this.TraerListaDePedidos();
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
        const nivelDeSatisfaccion = await IEstadoDeSatisfaccionService.TraerUnoPorId(this.listaDeEstadoDeSatisfaccion,this.propina?.idDeSatisfaccion as number) as IEstadoDeSatisfaccion;
        const usuario = this.usuarioLog as Usuario;
        const descuentoView = DescuentoService.ObtenerListaDeDescuentosConJuego(this.listaDeDescuentos,this.listaDeJuegos) as {juego:string,porcentaje:string}[];
        const listaDePedidosView = PedidosService.ObtenerListaDeItems(this.listaDePedidos,this.listaDeProductos) as {descripcion:string,cantidad:number,precio:number,total:number}[];
        const importeSinDescuentos = PedidosService.CalcularImporteTotal(this.listaDePedidos ,this.listaDeProductos);
        const importeTotal = this.importeTotal;

        let html = FacturaService.ObtenerHtmlDeFactura(factura,
          usuario,nivelDeSatisfaccion.nombre,this.orden as Orden,descuentoView,listaDePedidosView,importeSinDescuentos,importeTotal
        );
        const div = document.createElement('div');
        div.innerHTML = html;
        div.style.width = "24cm";
        // div.style.height = "35cm";
        div.style.position = "absolute";
        div.style.left = "-9999px";
        document.body.appendChild(div);
        const canvas = await html2canvas(div,
                              {
                                allowTaint: true,
                                useCORS: true,
                  
                                scale: 1,
                              });
          console.log("canvas:",canvas);
          const dataURL = canvas.toDataURL("image/png");
          const doc = new jsPDF();
          doc.setFont('helvetica');
          doc.setFontSize(15);
          doc.addImage(dataURL, 'PNG', 5, 2, 200, 280);
          // doc.output('dataurlnewwindow');
          const pdfBlob = doc.output('blob');
          const file = new File([pdfBlob], 'factura.pdf', { type: 'application/pdf' });

          if(!factura)
          {
            throw new Error("Error al obtener la factura");
          }
          if(factura?.pdf)
          {
            pdfName = await this.facturaService.GuardarArchivo("factura",file);
            await this.facturaService.AgregarPdf(factura.id,pdfName as string);
          }else{
            pdfName = factura.pdf;
          }
          if(!pdfName)
          {
            throw new Error("Error al guardar el archivo");
          }
          const enlace = await  this.facturaService.TraerPdf(pdfName);
          if(!enlace)
          {
            throw new Error("Error al obtener el enlace");
          }
          data.url = enlace;
          data.pdf = pdfName;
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

   


    


  

}
