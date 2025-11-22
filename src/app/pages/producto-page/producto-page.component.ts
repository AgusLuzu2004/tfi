import { CurrencyPipe, DatePipe, DecimalPipe, TitleCasePipe } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, Renderer2, ViewChild } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, NavigationStart, Router } from '@angular/router';
import { IonButton, IonCard, IonContent, IonIcon, IonInput, IonItem, IonText, IonTitle } from '@ionic/angular/standalone';
import { filter, Subscription } from 'rxjs';
import { Usuario } from 'src/app/class/usuario';
import { EstadoOrden } from 'src/app/enums/estado-orden';
import { EstadoPedido } from 'src/app/enums/estado-pedido';
import { Orden } from 'src/app/interface/orden';
import { Pedido } from 'src/app/interface/pedido';
import { Producto } from 'src/app/interface/producto';
import { AlertService } from 'src/app/services/alert';
import { Auth } from 'src/app/services/auth';
import { FotoProductoService } from 'src/app/services/foto-producto-service';
import { FrmAuthService } from 'src/app/services/frm-auth';
import { OrdenService } from 'src/app/services/orden-service';
import { PedidosService } from 'src/app/services/pedidos-service';
import { ProductoService } from 'src/app/services/producto';
import { UsuarioService } from 'src/app/services/usuario';
import { LoaderComponent } from "src/app/components/loader/loader.component";
import { InputComponent } from 'src/app/components/input/input.component';
import { BotonesFlotantesComponent } from 'src/app/components/botones-flotantes/botones-flotantes.component';
import { CarruselComponent } from "src/app/components/carrusel/carrusel.component";
import { environment } from 'src/environments/environment';
import { Roles } from 'src/app/enums/roles';
import { ChatRoomService } from 'src/app/services/chat-room-service';
import { NotificacionService } from 'src/app/services/notificacion-service';
import { Mesa } from 'src/app/interface/mesa';
import { MesaService } from 'src/app/services/mesa';
import { OneSignalService } from 'src/app/services/one-signal-service';
import { UserOneSignal } from 'src/app/interface/user-one-signal';
import { SolicitudDePedidoDeDelivery } from 'src/app/interface/solicitud-de-pedido-de-delivery';
import { SolicitudDePedidoService } from 'src/app/services/solicitud-de-pedido.service';
import { EstadoDeSolicitudReserva } from 'src/app/enums/estado-de-solicitud-reserva';
import { EstadoDeSolicitudDelivery } from 'src/app/enums/estado-de-solicitud-delivery';
import { PedidoDeDeliveryService } from 'src/app/services/pedido-de-delivery-service';

@Component({
  selector: 'app-producto-page',
  templateUrl: './producto-page.component.html',
  styleUrls: ['./producto-page.component.scss'],
  imports: [
    TitleCasePipe, DecimalPipe, IonContent,
    IonTitle, IonButton, DatePipe,
    CurrencyPipe, IonIcon, IonCard,
    IonInput, IonText, IonItem, ReactiveFormsModule, FormsModule, InputComponent,
    LoaderComponent, BotonesFlotantesComponent,
    CarruselComponent
]
})
export class ProductoPageComponent  implements OnInit,AfterViewInit,OnDestroy {




  private idDeProducto: any;
  producto: Producto|null = null;
  listaDeImages: any;
  public previousUrl: any;
  private subscripcion:Subscription|undefined;
  private solicitudDeDelibery:SolicitudDePedidoDeDelivery|undefined;
  private subscripcionRouter:Subscription|undefined;
  private userLog:Usuario|undefined;
  private ordenDelUsuario:Orden|undefined;
  private mesa:Mesa|undefined;
  private mozo:Usuario|undefined;
  private cantidadFormControl: FormControl = new FormControl('', [Validators.required, Validators.min(1), Validators.max(20),
    Validators.pattern('^[0-9]+$')]);

  frmGroupPedido: FormGroup|undefined

  popUpAltaPedido: boolean = false;
  loader: boolean = false;
  @ViewChild('divContenedor',{static:true}) divContenedor: ElementRef|undefined;
  btnAgregar: boolean = false;
frmCantidad: any;

  
  constructor(private alertService:AlertService,private renderer:Renderer2,private authService:Auth,
    private usuarioServ:UsuarioService,private route:ActivatedRoute,private router:Router,
    private productoServ:ProductoService,private ordenServ:OrdenService,
    private pedidoServ:PedidosService,private fotoProductoServ:FotoProductoService,
    private chatRoomService:ChatRoomService,private mesaService:MesaService,
    private notificationService:NotificacionService,private oneSignalService:OneSignalService,
    private solicitudServ:SolicitudDePedidoService,private pedidoDeDeliveryServ:PedidoDeDeliveryService,

  ) { 
    
  }

  async ngOnInit() 
  {
    try 
    {
        this.subscripcionRouter = this.router.events
        .pipe(filter(event => event instanceof NavigationStart))
        .subscribe((event: any) => {
          this.previousUrl = this.router.url;
      
        });

        this.subscripcion = await this.route.paramMap.subscribe(async (params) => {
          this.idDeProducto = params.get('id');
          this.producto = await this.TraerUnProductoPorId(this.idDeProducto as number);
          this.listaDeImages = await this.TraeListaDeImagenesDelProducto(this.producto?.id as number);
       
        });

      this.userLog = await this.ObtenerUsuario() as Usuario;
      this.btnAgregar = this.userLog.perfil === Roles.Cliente || this.userLog.perfil === Roles.Anonimo;
      this.frmCantidad = this.btnAgregar;

      if(this.frmCantidad)
      {
        this.frmGroupPedido = new FormGroup({
          cantidad: this.cantidadFormControl
          ,});
      }

      
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  async ngAfterViewInit() 
  {
    try 
    {
      // await this.MostarLoading(async () => {
      //   await new Promise(resolve => setTimeout(resolve, 3000)); // Esperar al menos `duracion`
      // },1000);
    
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  async ngOnDestroy() 
  {
    this.subscripcion?.unsubscribe();
    this.subscripcionRouter?.unsubscribe();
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
      }else
      {
        const dataUser = await this.authService.getSesion();
        if(!dataUser?.data?.session?.user)
        {
          throw new Error("Error al obtener la session del usuario");
        }
        const {data, error} = await this.usuarioServ.TraerUnoPorEmailBD(dataUser.data.session.user.email as string);
        const dataUsuario = data as any[];
        usuario = await this.usuarioServ.DeserializarUno(dataUsuario[0]) as Usuario;
      }

    } catch (error)
    {
      throw error;
    }

    return usuario;
  }


  private async TraerUnProductoPorId(id:number)
  {
    let producto:Producto|undefined;
    try 
    {
      const {data,error} = await this.productoServ.TraerUnoPorIdBD(id);
      const dataProducto = data as any[];
      producto = await ProductoService.DeserializarUno(dataProducto[0]) as Producto;
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return producto;
  }

  

  private async TraeListaDeImagenesDelProducto(idDeProducto:number)
  {
    let lista:any[] = [];

    try 
    {
      const {data,error} = await this.fotoProductoServ.FiltrarPorIdProductoBD(idDeProducto);
      lista = await this.fotoProductoServ.DeserializarLista(data) as any[];

    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de productos " + error.message);
    }

    return lista;
  }

  onClickBtnCerrar() 
  {
    this.popUpAltaPedido = false;
  }

   private async MostarLoading(callback: () => void,duracion:number)
  {
    try {
      this.renderer.setStyle(this.divContenedor?.nativeElement,'display','none');
      this.loader = true;
    

      await Promise.all([
        Promise.resolve(callback()), // Acción que querés ejecutar
        new Promise(resolve => setTimeout(resolve, duracion)) // Esperar al menos `duracion`
      ]);
  
      // Ocultar el loading
      this.loader = false;
      this.renderer.setStyle(this.divContenedor?.nativeElement,'display','block');
    } catch (error) 
    {
      throw new Error('Error al intentar mostrar el loading');
    }
  }

  private async TraerOrdenDelUsuario(usuario:Usuario)
  {
    let rta:Orden|undefined;

    try 
    {
      const {data,error} = await this.ordenServ.FiltrarIdDelClienteBD(usuario.id as number);
      const dataOrden = data as any[];
      const listaDeserializada = await OrdenService.DeserializarLista(dataOrden) as Orden[];
      rta = OrdenService.FiltrarPorEstado(listaDeserializada,EstadoOrden.Pendiente)?.[0] as Orden;
    } catch (error:any) 
    {
      console.log("error:",error);
      throw new Error("Error al obtener el usuario " + error.message);
    }

    return rta;
  }


  async onClickBtnAgregar() 
  {
    let pedido:Pedido|undefined;
    let mensajeError:string|undefined;
    let cantidad:number = 1;
    try 
    {
      if(!this.frmGroupPedido?.valid)
      {
        mensajeError = this.mensajeDeErrorCantidad;
        throw new Error(mensajeError);
      }

      cantidad = parseInt(this.cantidadFormControl.value);
    

      this.ordenDelUsuario = await this.TraerOrdenDelUsuario(this.userLog as Usuario);
     
      if(this.ordenDelUsuario)
      {
        this.mesa = await this.TraerMesaPorId(this.ordenDelUsuario?.idDeMesa as number);
        this.mozo = await this.TraerUsuarioPorId(this.ordenDelUsuario.idDeEmpleado as number);

        
        
        if(!this.ordenDelUsuario )
        {
          throw new Error("Error al obtener la orden del usuario");
        }

        await this.pedidoServ.CrearUno(this.ordenDelUsuario?.id as number,
          this.producto?.id as number,cantidad,new Date(),EstadoPedido.Pendiente);

        const notificacion = NotificacionService.CrearUnaNotificacion("Nuevo Pedido","la mesa " + this.mesa?.numero + " ha enviado un nuevo pedido",{router:'/listado-de-ordenes'});
        const usuariosDeOneSignal = await this.oneSignalService.TraerLista() as UserOneSignal[];
        const mozoDeUsuario = OneSignalService.TraerUnoPorExternalId(usuariosDeOneSignal,this.mozo?.externalId) as UserOneSignal;
        await OneSignalService.EnviarNotificacionUnUsuario(mozoDeUsuario,notificacion);

        await this.alertService.MostrarMensajeOk(
          'Pedido creado',
          'El pedido se ha creado correctamente'
        );
      }else{
        this.solicitudDeDelibery = await this.TraerSolicitudDeDeliberyPorIdDeUsuario
        (this.userLog?.id as number);

        if(!this.solicitudDeDelibery )
        {
          throw new Error("Error al obtener la solicitud de pedido de delivery");
        }

        await this.pedidoDeDeliveryServ.CrearUno
        (this.solicitudDeDelibery?.id as number,
          this.producto?.id as number,cantidad);

        await this.alertService.MostrarMensajeOk(
          'Pedido Agregado',
          'El pedido se ha agregado correctamente al carrito'
        );


      }
      

    
     
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  
  private get mensajeDeErrorCantidad(): string | undefined {
    
    if (this.cantidadFormControl.errors) {
      return this.cantidadFormControl.errors['required']
        ? 'Debes ingresar la cantidad'
        : this.cantidadFormControl.errors['min']
        ? 'La cantidad debe ser mayor o igual a 1'
        : this.cantidadFormControl.errors['max']
        ? 'La cantidad no puede ser mayor a 20'
        : this.cantidadFormControl.errors['pattern']
        ? 'La cantidad solo puede contener números'
        : '';
    }

    return undefined;
  }

   onClickBtnBack() 
  {
    this.router.navigate(['/listado-de-productos']);
  }

  private async TraerSolicitudDeDeliberyPorIdDeUsuario(id:number)
  {
    let solicitudDeDelibery:SolicitudDePedidoDeDelivery|undefined;
    try 
    {
      const {data,error} = await this.solicitudServ.FiltrarIdDeUsuarioBD(id);
      const dataSolicitudDeDelibery = data as any[];
      const listaDeserializada = await SolicitudDePedidoService.DeserializarLista(dataSolicitudDeDelibery) as SolicitudDePedidoDeDelivery[];
      solicitudDeDelibery = SolicitudDePedidoService.FiltrarPorEstado(listaDeserializada,EstadoDeSolicitudDelivery.Solicitud)?.[0] as SolicitudDePedidoDeDelivery;
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return solicitudDeDelibery;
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

  private async TraerUsuarioPorId(id:number)
  {
    let usuario:Usuario|undefined;
    try 
    {
      const {data,error} = await this.usuarioServ.TraerUnoPorIdBD(id);
      const dataUsuario = data as any[];
      usuario = await this.usuarioServ.DeserializarUno(dataUsuario[0]) as Usuario;
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return usuario;
  }


  

}
