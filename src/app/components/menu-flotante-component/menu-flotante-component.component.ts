import { Component, OnDestroy, OnInit } from '@angular/core';
import { BotonesFlotantesComponent } from "../botones-flotantes/botones-flotantes.component";
import { MostarMesaComponent } from '../mostar-mesa/mostar-mesa.component';
import { AndroidService } from 'src/app/services/android-service';
import { QrService } from 'src/app/services/qr-service';
import { Mesa } from 'src/app/interface/mesa';
import { Qr } from 'src/app/interface/qr';
import { Usuario } from 'src/app/class/usuario';
import { TipoEmpleado } from 'src/app/interface/tipo-empleado';
import { TipoQr } from 'src/app/enums/tipo-qr';
import { Roles } from 'src/app/enums/roles';
import { Router } from '@angular/router';
import { RegistroDeEsperaService } from 'src/app/services/registro-de-espera.service';
import { AlertService } from 'src/app/services/alert';
import { Auth } from 'src/app/services/auth';
import { MesaService } from 'src/app/services/mesa';
import { RegistroDeEspera } from 'src/app/interface/registro-de-espera';
import { EstadoEspera } from 'src/app/enums/estado-espera';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';
import { UsuarioService } from 'src/app/services/usuario';
import { OrdenService } from 'src/app/services/orden-service';
import { Orden } from 'src/app/interface/orden';
import { EstadoOrden } from 'src/app/enums/estado-orden';
import { RealtimeChannel, Subscription, SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from 'src/app/services/supabase.service';
import { PedidosService } from 'src/app/services/pedidos-service';
import { Pedido } from 'src/app/interface/pedido';
import { environment } from 'src/environments/environment';
import { TablaPedidosPopUpComponent } from "../tabla-pedidos-pop-up/tabla-pedidos-pop-up.component";
import { MostrarOrdenComponent } from '../mostrar-orden/mostrar-orden.component';
import { DescuentoService } from 'src/app/services/descuento-service';
import { PropinaService } from 'src/app/services/propina-service';
import { MenuJuegosComponent } from '../menu-juegos/menu-juegos.component';
import { AltaEncuestaComponent } from "../../pages/alta-encuesta/alta-encuesta.component";
import { RegistroDeEncuesta } from 'src/app/interface/registro-de-encuesta';
import { RegistroDeEncuestaService } from 'src/app/services/registro-de-encuesta-service';
import { EncuestaService } from 'src/app/services/encuesta-service';
import { Encuesta } from 'src/app/interface/encuesta';
import { ChatRoomService } from 'src/app/services/chat-room-service';
import { ChatRoom } from 'src/app/interface/chat-room';
import { FacturaService } from 'src/app/services/factura-service';
import { PdfService } from 'src/app/services/pdf.service';
import { UserOptions } from 'jspdf-autotable';
import { Factura } from 'src/app/interface/factura';
import { TipoFactura } from 'src/app/enums/tipo-factura';
import { Producto } from 'src/app/interface/producto';
import { Juego } from 'src/app/interface/juego';
import { Descuento } from 'src/app/interface/descunto';
import { ProductoService } from 'src/app/services/producto';
import { JuegoService } from 'src/app/services/juego-service';
import { Propina } from 'src/app/interface/propina';
import { ReservaService } from 'src/app/services/reserva';
import { TipoDeUsoMesa } from 'src/app/enums/tipo-de-uso-mesa';
import { EstadoReserva } from 'src/app/enums/estado-reserva';
import { AltaReservaComponent } from '../alta-reserva/alta-reserva.component';
import { MapaComponentComponent } from '../mapa-component/mapa-component.component';
import { SolicitudDePedidoService } from 'src/app/services/solicitud-de-pedido.service';
import { SolicitudDePedidoDeDelivery } from 'src/app/interface/solicitud-de-pedido-de-delivery';
import { OrdenDeDeliveryService } from 'src/app/services/orden-de-delivery-service';
import { OrdenDeDelivery } from 'src/app/interface/orden-de-delivery';
import { EstadoDeSolicitudDelivery } from 'src/app/enums/estado-de-solicitud-delivery';
import { MostrarDeliveryComponent } from '../mostrar-delivery/mostrar-delivery.component';
import { EstadoOrdenDelivery } from 'src/app/enums/estado-orden-delivery';

@Component({
  selector: 'app-menu-flotante-component',
  templateUrl: './menu-flotante-component.component.html',
  styleUrls: ['./menu-flotante-component.component.scss'],
  imports: [BotonesFlotantesComponent, MostarMesaComponent, TablaPedidosPopUpComponent,
    MostrarOrdenComponent, MenuJuegosComponent, AltaEncuestaComponent, AltaReservaComponent,
  MapaComponentComponent,MostrarDeliveryComponent],
})
export class MenuFlotanteComponent  implements OnInit,OnDestroy {



popUpAltaDelivery: boolean = false;




  listaDeQr: Qr[] = [];
  listaDeOrdenes: Orden[] = [];
  listaDeTiposDeEmpleados:TipoEmpleado[] = [];
  tipoDeEmpleadoStr: string = '';
  popUpMostrarMesa: boolean = false;
  mesaEscaneada: Mesa|null = null;
  usuario: Usuario|null = null;
  tipoDeEmpleadoUsuario: TipoEmpleado|null = null;
  btnChat:  boolean = false;
  btnQr: boolean = true;
  rolStr: string = 'cliente';
  tieneOrden: boolean = false;
  ordenActual : Orden|null = null;
  hizoLaEncuesta: boolean = false;
  canalNombreOrden: string = 'orden';
  canalNombreEncuesta: string = 'registroDeEncuesta';
  canal:RealtimeChannel|null = null;
  canalEncuesta:RealtimeChannel|null = null;
  supabaseInstance:SupabaseClient;
  btnOrden: boolean = false;
  popUpMostrarListaDePedidos: boolean = false;
  cambioDeEstadoPedido: any;
  popUpMostrarOrden: boolean = false;
  botonesFlotantesDeCliente: boolean = false;
  btnAccesoJuegos: boolean = false;
  btnEncuesta: boolean = false;
  btnCrearCliente: boolean = false;
  btnEstadisticas: boolean = false;
  btnListaDeEspera: boolean = false;
  btnAccesoMenu: boolean = false;
  popUpMostrarNivelDeSatisfaccion: boolean = false;
  popUpMostrarMenuDeJuegos: boolean = false;
  popUpAltaEncuesta: boolean = false;
  rol:Roles = Roles.Cliente;
  subscripcion:Subscription|undefined;
  btnReserva: boolean = false;
  btnDelivery: boolean = false;
  popUpAltaReserva: boolean = false;


  ordenDeDeliveryActual:OrdenDeDelivery|undefined;
  canalDeOrdenDeDelivery:RealtimeChannel|null = null;
  subscriptionOrdenDeDelivery:Subscription|null = null;
  solicitudDePedidoDeDelivery:SolicitudDePedidoDeDelivery|null|undefined = null;
  btnMostrarPedidoDelivery: boolean = false;
  popUpMostrarPedidoDelivery: boolean = false;


  constructor(private router:Router,private registroDeEsperaService:RegistroDeEsperaService,
    private alertService:AlertService,private qrService:QrService,
    private mesaService:MesaService,private authService:Auth,
    private usuarioService:UsuarioService,private tipoEmpleadoService:TipoEmpleadoService,
    private ordenService:OrdenService,private pedidosService:PedidosService,
    private descuentoService:DescuentoService,private registroDeEncuestaService:RegistroDeEncuestaService,
    private propinaService:PropinaService,private chatRoomService:ChatRoomService,
    private facturaService:FacturaService,private juegoService:JuegoService,
    private productoService:ProductoService, private reservaService:ReservaService,
    private solicitudDePedidoService:SolicitudDePedidoService,private ordenDeDeliveryService:OrdenDeDeliveryService,
  )
  {
    this.supabaseInstance = SupabaseService.supabaseClient;
    
  }

  async ngOnDestroy()
  {
    this.subscripcion?.unsubscribe();
    this.canal?.unsubscribe();
    this.canalEncuesta?.unsubscribe();
    this.canalDeOrdenDeDelivery?.unsubscribe();
  }

  async ngOnInit() {
    try
    {
      const { data } = this.supabaseInstance.auth.onAuthStateChange(async (event, session) => 
      {
        if(event === 'SIGNED_OUT')
        {

        }

        if(event === 'SIGNED_IN')
        {
          this.usuario = await this.ObtenerUsuario() as Usuario;
          this.rol = this.usuario.perfil as Roles;
          this.rolStr = Roles[this.usuario?.perfil].toLowerCase();
        }
      });

      this.subscripcion = data.subscription;
     
      this.usuario = await this.ObtenerUsuario() as Usuario;
      this.rol = this.usuario.perfil as Roles;
      this.rolStr = Roles[this.usuario?.perfil].toLowerCase();
      this.listaDeQr = await this.TraerListaDeQr();

      this.botonesFlotantesDeCliente = this.usuario.perfil === Roles.Cliente 
      || this.usuario.perfil === Roles.Anonimo;

      if(this.usuario.perfil === Roles.Empleado)
      {
        this.listaDeTiposDeEmpleados = await this.TraerListaDeTipoEmpleados();
        this.tipoDeEmpleadoUsuario = TipoEmpleadoService.TraerUnoPorId(this.listaDeTiposDeEmpleados,this.usuario.idDeTipo as number) as TipoEmpleado;
        this.tipoDeEmpleadoStr = this.tipoDeEmpleadoUsuario?.nombre;
        this.btnChat = this.tipoDeEmpleadoStr.toLocaleLowerCase() === 'mozo'.toLocaleLowerCase();
        this.btnCrearCliente = this.tipoDeEmpleadoStr.toLocaleLowerCase() === 'maitre'.toLocaleLowerCase();
      }


      this.btnReserva = this.usuario.perfil === Roles.Cliente;
      // && !this.ordenActual;

      this.btnDelivery = this.usuario.perfil === Roles.Cliente;
     

      // this.btnAccesoJuegos = true;

      // this.btnAccesoMenu = true;

      // this.btnEncuesta = true;

      // this.btnEstadisticas = true; 



      if(this.usuario.perfil === Roles.Cliente || this.usuario.perfil === Roles.Anonimo)
      {
        this.listaDeOrdenes = await this.TraerListaDeOrdenes();
      
        if(this.listaDeOrdenes.length > 0)
        {
          const ordenActiva = OrdenService.TraerOrdenActiva(this.listaDeOrdenes) as Orden;
          this.ordenActual = ordenActiva;
          this.btnChat = true;
          this.btnOrden = true;
        

         



          //escribir luego
          // this.btnAccesoJuegos = true;
          // this.btnEncuesta = true;
          // this.btnAccesoMenu = true;
          // console.log("this.ordenActual?:",this.ordenActual);
        }

      }

      if(this.usuario.perfil === Roles.Cliente)
      {
        this.solicitudDePedidoDeDelivery = await this.TraerSolicitudDePedidoDeDeliveryPorId(
          this.usuario.id as number);
        
          if(this.solicitudDePedidoDeDelivery)
          {
            this.btnDelivery = !this.solicitudDePedidoDeDelivery; 
            this.btnMostrarPedidoDelivery = this.solicitudDePedidoDeDelivery.estado !== EstadoDeSolicitudDelivery.Rechazada 
            && this.solicitudDePedidoDeDelivery.estado !== EstadoDeSolicitudDelivery.Cancelada;

            this.btnAccesoMenu = this.solicitudDePedidoDeDelivery.estado === EstadoDeSolicitudDelivery.Solicitud;
            
            if(this.solicitudDePedidoDeDelivery.estado === EstadoDeSolicitudDelivery.Aceptada)
            {
              this.ordenDeDeliveryActual = await this.TraerOrdenDeDeliveryPorIdDeSolicitud(this.solicitudDePedidoDeDelivery.id as number) as OrdenDeDelivery;

              this.btnChat =  this.ordenDeDeliveryActual?.estado === EstadoOrdenDelivery.EnViaje || 
              this.ordenDeDeliveryActual?.estado === EstadoOrdenDelivery.EnProceso;
              this.btnAccesoJuegos =  this.ordenDeDeliveryActual?.estado === EstadoOrdenDelivery.EnViaje || 
              this.ordenDeDeliveryActual?.estado === EstadoOrdenDelivery.EnProceso;;
              this.btnEncuesta = this.ordenDeDeliveryActual.estado === EstadoOrdenDelivery.Entregada;
              
            }else{
              if(this.solicitudDePedidoDeDelivery.estado === EstadoDeSolicitudDelivery.Rechazada)
              {
                this.btnAccesoJuegos = false;
                this.btnMostrarPedidoDelivery = false;
                this.btnDelivery = true;
              }
            }
              
          }
          
      }

      if(this.usuario.perfil === Roles.Cliente || this.usuario.perfil === Roles.Anonimo)
      {
        if(this.canalNombreOrden)
          {
            this.canal =  this.supabaseInstance.channel('schema-db-changes');
            this.canal.on('postgres_changes',
              {
                event: '*',
                schema: 'public',
                table: this.canalNombreOrden
              },
              async (payload: any) =>
              {
                if(payload.eventType === 'INSERT')
                {
                  this.CreacionDeOrden(payload);
                }else{
  
                  if(payload.eventType === 'UPDATE')
                  {
                    this.ActualizarOrden(payload);
                  }
  
                }
              }
            );
            this.canal.subscribe();
          }
      }
      

        if(this.usuario.perfil === Roles.Cliente || this.usuario.perfil === Roles.Anonimo)
        {
          if(this.canalNombreEncuesta)
            {
              this.canalEncuesta =  this.supabaseInstance.channel('schema-db-changes');
              this.canalEncuesta.on('postgres_changes',
                {
                  event: '*',
                  schema: 'public',
                  table: this.canalNombreEncuesta
                },
                async (payload: any) =>
                {
                  if(payload.eventType === 'INSERT')
                  {
                    this.CreacionDeEncuesta(payload);
                  }else{
    
                    if(payload.eventType === 'UPDATE')
                    {
                      // this.ActualizarEncuesta(payload);
                    }
    
                  }
                }
              );
              this.canalEncuesta.subscribe();
            }
        }

        if(this.usuario.perfil === Roles.Cliente || this.usuario.perfil === Roles.Anonimo)
        {
          if(this.canalDeOrdenDeDelivery)
            {
              this.canalDeOrdenDeDelivery =  this.supabaseInstance.channel('schema-db-changes');
              this.canalDeOrdenDeDelivery.on('postgres_changes',
                {
                  event: '*',
                  schema: 'public',
                  table: this.ordenDeDeliveryService.tablaNombre
                },
                async (payload: any) =>
                {
                  if(payload.eventType === 'INSERT')
                  {
                    this.CreacionDeOrdenDeDelivery(payload);
                  }else{
  
                    if(payload.eventType === 'UPDATE')
                    {
                      // this.ActualizarOrdenDeDelivery(payload);
                    }
  
                  }
                }
              );
             this.canalDeOrdenDeDelivery.subscribe();
            }
        }
    } catch (error:any)
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  async TraerOrdenDeDeliveryPorIdDeSolicitud(arg0: number):Promise<OrdenDeDelivery|undefined> 
  {
    let rta:OrdenDeDelivery|undefined = undefined;

    try 
    {
      const {data,error} = await this.ordenDeDeliveryService.TraerOrdenDeDeliveryPorIdDeSolicitudBD(arg0);
      const lista = OrdenDeDeliveryService.DeserializarLista(data) as OrdenDeDelivery[];
      rta = lista[0];
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }

    return rta;
  }

  CreacionDeOrdenDeDelivery(payload: any) 
  {
    if(payload.new.id_del_cliente === this.usuario?.id)
      {
        this.ordenDeDeliveryActual = OrdenDeDeliveryService.DeserializarUno(payload.new) as OrdenDeDelivery;
        this.btnChat = true;
        this.btnOrden = true;
        this.btnAccesoJuegos = true;
        this.btnAccesoMenu = false;
        this.btnReserva = false;
      }
  }


  CreacionDeEncuesta(payload: any) 
  {
    const registroDeEncuesta = RegistroDeEncuestaService.DeserializarUno(payload.new) as RegistroDeEncuesta;
    if(registroDeEncuesta)
    {
      this.btnEncuesta = registroDeEncuesta.idDeOrden !== this.ordenActual?.id;
    }
  }

  private async CreacionDeOrden(payload:any)
  {
    if(payload.new.iddecliente === this.usuario?.id)
    {
      this.ordenActual = OrdenService.DeserializarUno(payload.new) as Orden;
      this.btnChat = true;
      this.btnOrden = true;
    }
  }

  private async ActualizarOrden(payload:any)
  {
    if(payload.new.id === this.ordenActual?.id)
    {
      this.ordenActual = OrdenService.DeserializarUno(payload.new) as Orden;
      this.cambioDeEstadoPedido = true;

      if(this.ordenActual.estado === EstadoOrden.Entregada)
      {
        this.btnAccesoMenu = false;
      }
    }
  }

  private async TraerListaDeOrdenes()
  {
    let lista:Orden[] = [];

    try
    {
      if(this.usuario)
      {
        const {data,error} = await this.ordenService.FiltrarIdDelClienteBD(this.usuario.id as number);
        const listaDeserializada =  OrdenService.DeserializarLista(data) as Orden[];
        lista = OrdenService.TraerOrdenesActiva(listaDeserializada) as Orden[];

        this.tieneOrden = lista.length > 0;

        if(this.tieneOrden)
        {
          this.ordenActual = lista[0];
          this.btnOrden = true;
          this.btnChat = true;

        }
      }
    } catch (error:any)
    {
      throw new Error("Error al obtener la lista de ordenes " + error.message);
    }

    return lista;
  }

  private async TraerListaDePedidosDeUnaOrden(id:number)
  {
    let lista:Pedido[] = [];

    try
    {
      const {data,error} = await this.pedidosService.FiltrarIdDeOrdenBD(id);
      lista = await PedidosService.DeserializarLista(data) as Pedido[];
    } catch (error:any)
    {
      throw new Error("Error al obtener la lista de pedidos de una orden " + error.message);
    }

    return lista;
  }

  // private async TraerOrdenDeDeliveryPorId(id:number)
  // {
  //   let orden:OrdenDeDelivery|undefined;

  //   if(id)
  //   {
  //     try 
  //     {
  //       const {data,error} = await this.ordenDeDeliveryService.FiltrarPorIdDeSolicitudBD(id);
  //       const dataOrden = data as any[];
  //       orden = OrdenDeDeliveryService.DeserializarUno(dataOrden[0]);
  //     } catch (error:any) 
  //     {
  //       throw new Error("Error al obtener el usuario " + error.message);
  //     }
  //   }

  //   return orden;
  // }

  private async TraerSolicitudDePedidoDeDeliveryPorId(id:number)
  {
    let solicitud:SolicitudDePedidoDeDelivery|undefined;

    if(id)
    {
      try 
      {
        const {data,error} = await this.solicitudDePedidoService.FiltrarIdDeUsuarioBD(id);
        const dataSolicitud = data as any[];
        const listaDeserializada = SolicitudDePedidoService.DeserializarLista(dataSolicitud) as SolicitudDePedidoDeDelivery[];
        const lista = SolicitudDePedidoService.OrdenarPorFecha(listaDeserializada,'desc') as SolicitudDePedidoDeDelivery[];
        solicitud = lista[0];
      } catch (error:any) 
      {

      }
    }

    return solicitud;
  }

  private async ObtenerUsuario()
  {
    let usuario;
    try
    {


      const user = JSON.parse(localStorage.getItem(environment.usuarioLocalStorageKey) as string);

      if(user && user.perfil === Roles.Anonimo)
      {
        usuario = user;
      }else{

        const user = await this.authService.getSesion();
        if(!user?.data?.session?.user)
        {
          throw new Error("Error al obtener la session del usuario");
        }
        const {data, error} = await this.usuarioService.TraerUnoPorEmailBD(user.data.session.user.email as string);
        const dataUsuario = data as any[];
        usuario = await this.usuarioService.DeserializarUno(dataUsuario[0])  as Usuario;
      }

    } catch (error)
    {
      console.log("error:",error);
      throw error;
    }

    return usuario;
  }

  private async TraerListaDeTipoEmpleados()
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

  async btnQrClick()
  {
    const rta = await AndroidService.LeerQr();

    if(rta)
    {
     
      const qr = QrService.TraerUnoPorCodigo(this.listaDeQr,rta.ScanResult);
      
      if(qr)
      {
        if(qr.tipo === TipoQr.Ingreso)
        {
          if(this.usuario?.perfil === Roles.Cliente || this.usuario?.perfil === Roles.Anonimo)
          {
            this.btnListaDeEspera = true;
            this.btnEstadisticas = true;  
            
            if(!this.ordenActual)
            {
              this.btnEstadisticas = true;  
            }
          }
        }else{

          if(qr.tipo === TipoQr.Mesa)
          {
            if(this.usuario?.perfil === Roles.Empleado
            && this.tipoDeEmpleadoUsuario?.nombre.toLocaleLowerCase() === 'maitre'.toLowerCase())
            {
              this.mesaEscaneada = await this.TraerMesaPorQrCode(qr.id);
              this.popUpMostrarMesa = true;
            }


            if(this.usuario?.perfil === Roles.Cliente || this.usuario?.perfil === Roles.Anonimo)
            {
              this.EscanearMesaUsuario(qr);
            }
          }
        }
      }
    }
  }

  private async EscanearMesaUsuario(qr:Qr)
  {
    let mesa:Mesa|undefined;
   
    try
    {
      await this.reservaService.ActualizarReservasMesas();

      const {data,error} = await this.mesaService.TraerUnoPorQrCodeBD(qr.id);
      const dataMesa = data as any[];
      mesa = await this.mesaService.DeserializarUno(dataMesa[0]) as Mesa;

      if(!this.usuario)
      {
        throw new Error("Error al obtener el usuario");
      }

      if(mesa.tipoDeUso === TipoDeUsoMesa.Reserva) {
        const reservasMesa = await this.reservaService.BuscarPorMesa(mesa.id);
        const reservasActivas = ReservaService.FiltrarPorEstado(reservasMesa,EstadoReserva.Pendiente);
        const reservaDeserializada = await ReservaService.DeserializarUno(reservasActivas[0]);

        if(this.usuario.id !== reservaDeserializada?.idDeCliente)
        {
          throw new Error("Error esta mesa está reservada para otra persona");
        }

        if(this.usuario.id === reservaDeserializada?.idDeCliente)
        {
          await this.reservaService.CompletarReserva(this.usuario.id,mesa.id,reservaDeserializada.id)
          this.listaDeOrdenes = await this.TraerListaDeOrdenes();
      
          if(this.listaDeOrdenes.length > 0)
          {
            const ordenActiva = OrdenService.TraerOrdenActiva(this.listaDeOrdenes) as Orden;
            this.ordenActual = ordenActiva;
          }
        }
      }

      if(!this.ordenActual)
      {
        throw new Error("Error usted todavia no tiene una mesa asignada");
      }

      if(this.ordenActual?.idDeMesa !== mesa?.id)
      {
        throw new Error("Error esta mesa no es la mesa que le asignaron a usted");
      }

      const estadoEncuesta = await this.verificarEstadoDeEncuesta(this.ordenActual);

      this.btnAccesoJuegos = this.ordenActual.estado === EstadoOrden.Entregada && 
      (this.usuario.perfil === Roles.Cliente || this.usuario.perfil === Roles.Anonimo);

      this.btnAccesoMenu = this.ordenActual.estado === EstadoOrden.Pendiente;

      


      this.btnEncuesta = this.ordenActual.estado === EstadoOrden.Entregada && 
      estadoEncuesta == false;

      this.btnEstadisticas = (this.ordenActual.estado === EstadoOrden.Entregada || 
        this.ordenActual.estado === EstadoOrden.EnProceso ) ;

      this.btnReserva = false;
      this.btnDelivery = false;


     

      // if(this.ordenActual?.estado === EstadoOrden.EnProceso)
      // {
      //   if(this.cambioDeEstadoPedido)
      //   {
      //     this.popUpMostrarListaDePedidos = true;
      //     this.cambioDeEstadoPedido = false;
      //   }else{
      //   // this.router.navigate(['/estadisticas']);
      //   }

      //   if(this.usuario?.perfil === Roles.Cliente)
      //   {
      //     this.btnAccesoJuegos = true;
      //   }
      // }

     

      if(this.ordenActual?.estado === EstadoOrden.Entregada)
      {

        if(this.cambioDeEstadoPedido)
        {
          this.popUpMostrarListaDePedidos = true;
          this.cambioDeEstadoPedido = false;
        }
      }

      //   if(this.usuario?.perfil === Roles.Cliente)
      //     {
      //       this.btnAccesoJuegos = true;
      //     }
      // }


      // /// Veificar si el cliente ha completado la encuesta

      // if(this.ordenActual?.estado === EstadoOrden.Entregada &&
      //   this.hizoLaEncuesta == true
      // )
      // {
      //   // this.router.navigate(['/estadisticas']);
      // }

      // // Confirma el pago

      // if(this.ordenActual?.estado === EstadoOrden.Completado)
      // {
      //   this.btnChat = false;
      //   this.btnOrden = false;
      // }


    } catch (error:any)
    {
      this.alertService.MostrarError("Error",error.message);
    }

    return mesa;
  }



  private async TraerMesaPorQrCode(idDeQrCode:number)
  {
    let mesa:Mesa|undefined;

    try
    {
      const {data,error} = await this.mesaService.TraerUnoPorQrCodeBD(idDeQrCode);
      mesa = await this.mesaService.DeserializarUno(data) as Mesa;
    } catch (error:any)
    {
      throw new Error("Error al obtener la lista de mesas " + error.message);
    }

    return mesa;
  }

  private async TraerListaDeQr()
  {
    let lista:Qr[] = [];

    try
    {
      const data = await this.qrService.TraerLista();
      lista = QrService.DeserializarLista(data as any[]);
    } catch (error:any)
    {
      throw new Error("Error al obtener la lista de qr " + error.message);
    }

    return lista;
  }

 async onClickBtnOrden()
  {

    let listaDePedidos:Pedido[] = [];
    try
    {
      listaDePedidos = await this.TraerListaDePedidosDeUnaOrden(this.ordenActual?.id as number);

      if(listaDePedidos.length <= 0)
      {
        throw new Error("Todavía no realizaste ningún pedido");
      }

      this.popUpMostrarOrden = true;
    } catch (error:any)
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  public onClickBtnCerrarMesa()
  {
    this.popUpMostrarMesa = false;
  }

  onClickCerrarMostrarOrden()
  {
    this.popUpMostrarOrden = false;
  }

  async onClickBtnChat()
  {
    if(this.rol == Roles.Empleado)
    {
      this.router.navigateByUrl('/chat-rooms');
    }else{
      try 
      {
        const chatRoom = await this.TraerUnChatRoomPorId(this.ordenActual?.idDeChatRoom as number);
        console.log("chatRoom:",chatRoom);
        if(!chatRoom)
        {
          throw new Error("No se pudo obtener el chat room");
        }
        this.router.navigateByUrl('chat/'+ chatRoom?.id);  
      } catch (error:any) 
      {
        this.alertService.MostrarError("Error",error.message);
      }
    }
  
  }

  onClickBtnCerrarMapa() 
  {
    this.popUpAltaDelivery = false;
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

  onClickBtnCrearCliente() 
  {
    this.router.navigateByUrl('/alta-cliente');
  }


  onClickBtnCerrarMostrarListaDePedidos()
  {
    this.popUpMostrarListaDePedidos = false;
  }

  onClickBtnAccesoJuegos()
  {
    this.popUpMostrarMenuDeJuegos = true;
  }

  async onClickBtnEncuesta() 
  {
    try 
    {
      if(!this.ordenActual)
      {
        throw new Error("Error al obtener el orden actual");
      }

      const estadoEncuesta = await this.verificarEstadoDeEncuesta(this.ordenActual);

      console.log("estadoEncuesta:",estadoEncuesta);

      if(estadoEncuesta)
      {
        this.btnEncuesta = false;
        throw new Error("Ya realizaste la encuesta");
      }
      this.router.navigateByUrl('/encuesta');
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
 
  }

  onClickBtnListaDeEspera() 
  {
    this.router.navigateByUrl('/listado-de-registro-de-espera');
  }
    
  onClickBtnEstadisticas() 
  {
    this.router.navigateByUrl('/estadisticas');
  }

  onClickBtnAccesoMenu()
  {
    this.router.navigateByUrl('/listado-de-productos');
  }

  async onClickBtnNivelDeSatisfaccion($event: any) 
  {
    try 
    {
      this.propinaService.CrearUno(this.ordenActual?.id as number,$event.value);
      await this.alertService.MostrarMensajeOk(
        'Nivel de Satisfaccion',
        'El nivel de satisfaccion se ha guardado correctamente'
      );
    } catch (error) 
    {
      this.alertService.MostrarError('Error','No se pudo guardar el nivel de satisfaccion');
    }
  }


  onClickBtnCerrarNivelDeSatisfaccion() 
  {
    this.popUpMostrarNivelDeSatisfaccion = false;
  }

  onActualizarOrden($event: Orden) 
  {
    this.ordenActual = $event;
  }

  onClickBtnCerrarMenuDeJuegos() 
  {
    this.popUpMostrarMenuDeJuegos = false;
  }

  onClickBtnCerrarAltaEncuesta() 
  {
    this.popUpAltaEncuesta = false;
  }

  private async TraerListaDeRegistroDeEncuesta()
  {
    let lista:RegistroDeEncuesta[] = [];

    try 
    {
      const {data,error} = await this.registroDeEncuestaService.TraerLista();
      lista = await RegistroDeEncuestaService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de registro de encuesta " + error.message);
    }

    return lista;
  }

  private async verificarEstadoDeEncuesta(orden:Orden)
  {
    let rta:boolean = false;
    let listaDeRegistroDeEncuesta:RegistroDeEncuesta[] = [];

    if(orden)
    {
      listaDeRegistroDeEncuesta = await this.TraerListaDeRegistroDeEncuesta();
      const listaDeRegistroFiltrada = RegistroDeEncuestaService.FiltrarPorOrden(listaDeRegistroDeEncuesta,orden.id as number);
      rta = listaDeRegistroFiltrada !== undefined  && listaDeRegistroFiltrada.length > 0;
    }

    return rta;
  }



  onClickBtnCerrarSesion() 
  {
   
  }

  onClickBtnAltaDelivery() 
  {
    this.popUpAltaDelivery = true;
  }

  onClickBtnAltaReserva() 
  {
    this.popUpAltaReserva = true;
  }

  onClickBtnCerrarAltaReserva() 
  {
    this.popUpAltaReserva = false;
  }

  async onClickBtnCamara() 
  {
    this.router.navigateByUrl('/factura/'+1);
  }

  async onClickBtnMarcarUbicacion(direccion: any) 
  {
    try 
    {
      console.log("direccion:",direccion);
      const ubicacion = direccion as {lat: number, lng: number};
      console.log("ubicacion:",ubicacion);

      if(!ubicacion)
      {
        throw new Error("Error al obtener la ubicacion");
      }
      await this.solicitudDePedidoService.CrearUno
      (this.usuario?.id as number,
        ubicacion.lat,
        ubicacion.lng,
        new Date()
      );
      this.btnAccesoMenu = true;
      this.btnMostrarPedidoDelivery = true;
      this.popUpAltaDelivery = false;
      await this.router.navigateByUrl('/listado-de-productos');
  
      // await this.alertService.MostrarMensajeOk(
      //   'Delivery',
      //   'El Delivery se ha dado de alta correctamente'
      // );
    
    } catch (error) 
    {
      console.log("error:",error);
      this.alertService.MostrarError('Error','No se pudo dar de alta el delivery');
    }
  }

  onClickBtnMostrarPedidoDelivery() 
  {
    this.popUpMostrarPedidoDelivery = true;
  }

  onClickBtnCerrarMostrarPedidoDelivery() 
  {
    this.popUpMostrarPedidoDelivery = false;
  }

  

  
    
}
