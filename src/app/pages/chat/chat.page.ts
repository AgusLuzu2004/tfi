import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnInit,
  Renderer2,
  ViewChild,
} from '@angular/core';
import { AsyncPipe, CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonFooter,
  IonItem,
  IonButton,
  IonInput,
  IonTextarea
} from '@ionic/angular/standalone';
import { ActivatedRoute, Router } from '@angular/router';
import { BotonesFlotantesComponent } from 'src/app/components/botones-flotantes/botones-flotantes.component';
import { LoaderComponent } from 'src/app/components/loader/loader.component';
import { BehaviorSubject } from 'rxjs';
import { MensajeChat } from 'src/app/interface/mensaje-chat';
import { ChatService } from 'src/app/services/chat-service';
import { AlertService } from 'src/app/services/alert';
import { ChatNamesPipe } from 'src/app/pipes/chat-names-pipe';
import { ChatRoomService } from 'src/app/services/chat-room-service';
import { OrdenService } from 'src/app/services/orden-service';
import { Orden } from 'src/app/interface/orden';
import { EstadoOrden } from 'src/app/enums/estado-orden';
import { ChatRoom } from 'src/app/interface/chat-room';
import { Usuario } from 'src/app/class/usuario';
import { Roles } from 'src/app/enums/roles';
import { environment } from 'src/environments/environment';
import { UsuarioService } from 'src/app/services/usuario';
import { Auth } from 'src/app/services/auth';
import { NotificacionService } from 'src/app/services/notificacion-service';
import { OneSignalService } from 'src/app/services/one-signal-service';
import { Mesa } from 'src/app/interface/mesa';
import { MesaService } from 'src/app/services/mesa';
import { UserOneSignal } from 'src/app/interface/user-one-signal';
import { Notificacion } from 'src/app/interface/notificacion';
import { EmpleadoService } from 'src/app/services/empleado-service';
import { TipoEmpleado } from 'src/app/interface/tipo-empleado';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.page.html',
  styleUrls: ['./chat.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    BotonesFlotantesComponent,
    LoaderComponent,
    AsyncPipe,
    IonFooter,
    IonItem,
    IonButton,
    ReactiveFormsModule,
    IonInput,
    ChatNamesPipe,
    IonTextarea
  ],
})
export class ChatPage implements OnInit {
  loader: boolean = false;
  @ViewChild('divContenedor', { static: true }) divContenedor:
    | ElementRef
    | undefined;

  mensajes: BehaviorSubject<MensajeChat[]> = new BehaviorSubject<MensajeChat[]>(
    []
  );
  mensajes$ = this.mensajes.asObservable();
  chatRoomId: number = 0;
  mesaId: number = 0;
  mensaje: string = '';
  frmMensaje!: FormGroup;
  usuarioId: number = 0;
  ordenActual:Orden|undefined;
  chatRoomActual:ChatRoom|undefined;
  userLog:Usuario|undefined;
  mesa:Mesa|undefined;
  mensajeFrmControl:FormControl = new FormControl('',[Validators.required,Validators.minLength(1),Validators.maxLength(500)]);


  constructor(
    private renderer: Renderer2,
    private router: Router,
    private fb: FormBuilder,
    private cd: ChangeDetectorRef,
    private chatService: ChatService,
    private alertService: AlertService,
    private route: ActivatedRoute,
    private chatRoomService: ChatRoomService,
    private ordenService: OrdenService,
    private auth:Auth,private usuarioService:UsuarioService,
    private notificationService:NotificacionService,
    private oneSignalService:OneSignalService,
    private mesaService:MesaService,
    private empleadoService:EmpleadoService,
    private tipoEmpleadoService:TipoEmpleadoService,
  ) {}

  async ngOnInit() {
    this.frmMensaje = this.fb.group({
      mensaje: this.mensajeFrmControl,
    });

    try 
    {
      await this.cargarDatos();
      this.ordenActual = await this.TraerOrdenActual(this.chatRoomId);
      await this.cargarMensajes();  
      this.userLog = await this.ObtenerUsuario() as Usuario;
      this.mesa = await this.TraerMesaPorId(this.ordenActual?.idDeMesa as number);

    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  onClickBtnBack() 
  {
    if(this.userLog?.perfil === Roles.Empleado)
    {
      this.router.navigateByUrl('/chat-rooms');
    }else{
      this.router.navigateByUrl('/inicio');
    }

  }

  async cargarDatos() {
    try {
    this.chatRoomId = Number(this.route.snapshot.paramMap.get('id'));
    const usuario = localStorage.getItem('usuario');
    if (usuario) {
      const usuarioJson = JSON.parse(usuario);
      this.usuarioId = Number(usuarioJson.id);
      }

    const chatRoom = await this.chatRoomService.TraerUnoPorIdBD(this.chatRoomId);
    const chatRoomDeserializado = ChatRoomService.DeserializarUno(chatRoom[0]);
    this.chatRoomActual = chatRoomDeserializado;

    } catch (error) {
    if (error) {
      this.alertService.MostrarError('Error', 'Error al cargar los datos');
    }
    }
  }

  async cargarMensajes() {
    try {
      const mensajes = await this.chatService.TraerTodosPorIdDeChatroom(this.chatRoomId)
      const mensajesDeserializados = ChatService.DeserializarLista(mensajes);
      this.mensajes.next(mensajesDeserializados);
      this.mesaId = this.ordenActual?.idDeMesa as number;
    } catch (error) {
      this.alertService.MostrarError('Error', 'Error al cargar los mensajes');
    }
  }

async enviarMensaje() {
  let usuariosDeOneSignal:UserOneSignal[];
  let notificacion:Notificacion;
  let usuarioOneSignal:UserOneSignal;
  let usuario:Usuario;
  let mensajeError:string = '';
    try 
    {

      if(this.mensajeFrmControl.errors)
      {
        mensajeError = this.mensajeDeErrorDeMensaje as string;
        throw new Error(mensajeError);
      }

      if (this.frmMensaje.valid) {
        await this.chatService.CrearUno(this.usuarioId, this.chatRoomId,this.frmMensaje.value.mensaje);
      
        usuariosDeOneSignal = await this.oneSignalService.TraerLista() as UserOneSignal[];

       
          if(this.userLog && this.userLog.perfil === Roles.Empleado)
            {
              notificacion = NotificacionService.CrearUnaNotificacion("Nuevo Mensaje","has recibido un nuevo mensaje",{router:'/chat-rooms'});;
              usuario = await this.TraerUsuarioPorId(this.ordenActual?.idDeCliente as number) as Usuario;
              let usuarioExId;
              usuarioExId = usuario.externalId;
              usuarioOneSignal = OneSignalService.TraerUnoPorExternalId(usuariosDeOneSignal,usuarioExId) as UserOneSignal;
              await OneSignalService.EnviarNotificacionUnUsuario(usuarioOneSignal,notificacion);
            }else{
              notificacion = NotificacionService.CrearUnaNotificacion("Nuevo Mensaje","la mesa " + this.mesa?.numero + " ha enviado un nuevo mensaje",{router:'/chat-rooms'});
              const tipoDeEmpleado = await this.TraerUnTipoDeEmpleadoPorNombre("mozo") as TipoEmpleado;
              const listaDeUsuarios = await this.FiltrarUsuariosPorIdDeTipo(tipoDeEmpleado?.id as number);
              const listaFiltrada = OneSignalService.FiltrarUsuariosPorListaDeUsuarios(usuariosDeOneSignal,listaDeUsuarios) as UserOneSignal[];
              await OneSignalService.EnviarNotificacionListaDeUsuarios(listaFiltrada,notificacion);
            }
        
      
        this.frmMensaje.reset();
        await this.cargarMensajes();
        
      }
    } catch (error:any) 
    {
      this.alertService.MostrarError('Error', error.message);
    }
  }

  private async TraerUsuarioPorRoles(roles:Roles)
  {
    let usuario:Usuario|undefined;
    try 
    {
      const {data,error} = await this.usuarioService.FiltrarUsuariosPorRol(roles);
      const dataUsuario = data as any[];
      usuario = await this.usuarioService.DeserializarUno(dataUsuario[0]) as Usuario;
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return usuario;
  }

  private async TraerUnTipoDeEmpleadoPorNombre(nombre:string)
  {
    let tipo:TipoEmpleado|undefined;
    try 
    {
      const {data,error} = await this.tipoEmpleadoService.TraerLista();
      const dataTipo = data as any[];
      tipo = TipoEmpleadoService.TraerUnoPorNombre(dataTipo,nombre);
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return tipo;
  }

  private async FiltrarUsuariosPorIdDeTipo(id:number)
  {
    let listaDeUsuarios:Usuario[] = [];
    try 
    {
      const data = await this.empleadoService.FiltrarPorTipoBD(id);
      const dataUsuario = data as any[];
      listaDeUsuarios = await this.usuarioService.DeserializarLista(dataUsuario) as Usuario[];
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return listaDeUsuarios;
  }

  private async TraerUnaOrdenPorId(id:number)
  {
    let orden:Orden|undefined;
    try 
    {
      const {data,error} = await this.ordenService.TraerUnoPorIdBD(id);
      const dataOrden = data as any[];
      orden = OrdenService.DeserializarUno(dataOrden[0]) as Orden;
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return orden;
  }

  private async TraerUsuarioPorId(id:number)
  {
    let usuario:Usuario|undefined;
    try 
    {
      const {data,error} = await this.usuarioService.TraerUnoPorIdBD(id);
      const dataUsuario = data as any[];
      usuario = await this.usuarioService.DeserializarUno(dataUsuario[0]) as Usuario;
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return usuario;
  }

  private async TraerOrdenActual(idDeChatRoom:number)
  {
    let orden:Orden|undefined;
    let listaDeOrdenes:Orden[] = [];
    try 
    {
      const {data,error} = await this.ordenService.FiltrarIdDelDeChatRoomBD(idDeChatRoom);
      const dataOrden = data as any[];
      listaDeOrdenes = OrdenService.DeserializarLista(dataOrden) as Orden[];
      orden = listaDeOrdenes[0];
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return orden;
  }

  private async TraerChatRoomActual(idDeChatRoom:number)
  {
    let chatRoom:ChatRoom|undefined;
    try 
    {
      const data = await this.chatRoomService.TraerUnoPorIdBD(idDeChatRoom);
      const dataChatRoom = data as any[];
      chatRoom = ChatRoomService.DeserializarUno(dataChatRoom[0]) as ChatRoom;
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return chatRoom;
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
        const dataUser = await this.auth.getSesion();
        if(!dataUser?.data?.session?.user)
        {
          throw new Error("Error al obtener la session del usuario");
        }
        const {data, error} = await this.usuarioService.TraerUnoPorEmailBD(dataUser.data.session.user.email as string);
        const dataUsuario = data as any[];
        usuario = await this.usuarioService.DeserializarUno(dataUsuario[0]) as Usuario;
      }

    } catch (error)
    {
      throw error;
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

  get mensajeDeErrorDeMensaje():string|undefined
  {
    let mensaje:string|undefined;
    
    if(this.mensajeFrmControl.errors)
    {
      
       mensaje = this.mensajeFrmControl.errors['required']? 'Necesitamos que ingreses un mensaje' : 
       this.mensajeFrmControl.errors['minlength'] ? 'Su mensaje debe tener al menos 1 caracteres' : 
       this.mensajeFrmControl.errors['maxlength'] ? 'Su mensaje no puede superar los 500 caracteres' : '';
    }


    return mensaje;
  }
 

  
}
