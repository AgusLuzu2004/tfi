import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnInit,
  Renderer2,
  ViewChild,
} from '@angular/core';
import { AsyncPipe, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonFooter,
  IonCardTitle
} from '@ionic/angular/standalone';
import { BotonesFlotantesComponent } from 'src/app/components/botones-flotantes/botones-flotantes.component';
import { LoaderComponent } from 'src/app/components/loader/loader.component';
import { Router, RouterModule } from '@angular/router';
import { AlertService } from 'src/app/services/alert';
import { ChatRoomService } from 'src/app/services/chat-room-service';
import { OrdenService } from 'src/app/services/orden-service';
import { environment } from 'src/environments/environment';
import { Usuario } from 'src/app/class/usuario';
import { UsuarioService } from 'src/app/services/usuario';
import { MesaService } from 'src/app/services/mesa';
import { ChatRoom } from 'src/app/interface/chat-room';
import { Orden } from 'src/app/interface/orden';
import { BehaviorSubject } from 'rxjs';
import { Roles } from 'src/app/enums/roles';
import { Auth } from 'src/app/services/auth';
import { EstadoOrdenPipe } from "../../pipes/estado-orden-pipe";
import { EstadoChatRoom } from 'src/app/enums/estado-chat-room';
import { EstadoChatRoomPipe } from "../../pipes/estado-chat-room-pipe";
import { Mesa } from 'src/app/interface/mesa';

@Component({
  selector: 'app-chat-rooms',
  templateUrl: './chat-rooms.page.html',
  styleUrls: ['./chat-rooms.page.scss'],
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
    IonButton,
    IonFooter,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    RouterModule,
    AsyncPipe,
    EstadoOrdenPipe,
    EstadoChatRoomPipe
],
})
export class ChatRoomsPage implements OnInit,AfterViewInit {

  loader: boolean = false;
  esMozo = false;
  @ViewChild('divContenedor', { static: true }) divContenedor:
    | ElementRef
    | undefined;

  chatrooms: BehaviorSubject<ChatRoom[]> = new BehaviorSubject<
    ChatRoom[]
  >([]);
  chatrooms$ = this.chatrooms.asObservable();
  idDeMesa:number = 0;
  usuario:Usuario|undefined;
  idMesa: any;
  listaDeOrdenes:Orden[] = [];
  listaDeChatRooms:ChatRoom[] = [];
  ordenActual:Orden|undefined;
  btnCrear: boolean = false;
  listaDeMesas:Mesa[] = [];

  constructor(
    private renderer: Renderer2,
    private router: Router,
    private alertService: AlertService,
    private chatRoomService: ChatRoomService,
    private ordenService: OrdenService,
    private usuarioService: UsuarioService,
    private mesaService: MesaService,
    private auth:Auth,
    private cd: ChangeDetectorRef
  ) {}

  async ngOnInit() 
  {
    try 
    {
      this.usuario = await this.ObtenerUsuario() as Usuario;

      if(this.usuario.perfil === Roles.Cliente || this.usuario.perfil === Roles.Anonimo )
      {
        this.ordenActual = await this.TraerOrdenActual(this.usuario as Usuario) as Orden;
        console.log("ordenActual:",this.ordenActual);
        this.btnCrear = !this.ordenActual.idDeChatRoom;
        console.log("this.btnCrear:",this.btnCrear);
      }

      this.esMozo = this.usuario.perfil === Roles.Empleado;
      if(this.esMozo)
      {
        this.listaDeOrdenes = await this.TraerOrdenesActivasDeEmpleado();
        this.listaDeMesas = await this.TraerListaDeMesas();
      }else{
        this.listaDeOrdenes = await this.TraerOrdenesCliente();
      }

      this.listaDeChatRooms = await this.TraerListaDeChatRooms(this.listaDeOrdenes);
    } catch (error) {
      this.alertService.MostrarError('Error', "Error al encontrar las salas de chat");
      console.log(error);
    }
  }

  ngAfterViewInit() 
  {
    try 
    {
      // this.MostrarLoader(async () => {
      //   await new Promise(resolve => setTimeout(resolve, 3000)); // Esperar al menos `duracion`
      // });
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

 


  onClickBtnBack() {
    this.router.navigateByUrl('/inicio');
  }

  async onClickBtnCrear() {
    try 
    {
     
      if(this.ordenActual?.idDeChatRoom)
      {
        throw new Error("Ya tienes un chat room activo");
      }

      const data = await this.chatRoomService.CrearUno();
      this.listaDeChatRooms = await this.TraerListaDeChatRooms(this.listaDeOrdenes);
      const chatRoom = ChatRoomService.TraerElDeMayorId(this.listaDeChatRooms as ChatRoom[]) as ChatRoom;

      console.log("chatRoom:",chatRoom);

      if(!chatRoom)
      {
        throw new Error("Error al crear el chat room");
      }
      if(this.ordenActual)
      {
        this.ordenService.ActualizarUno(this.ordenActual?.id as number,
          this.ordenActual?.idDeMesa,this.ordenActual?.idDeCliente,this.ordenActual?.idDeEmpleado,
          chatRoom?.id,this.ordenActual.fecha,this.ordenActual.estado);
      }
     
      this.alertService.MostrarMensajeOk('Sala de chat creada', 'Sala de chat creada con exito');
      this.btnCrear = false;
    } catch (error: any) {
      this.alertService.MostrarError('Error', error.message);
      console.log(error);
    }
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


  private async TraerOrdenesActivasDeEmpleado()
  {
    let rta:Orden[] = [];
    try
    {
      const {data,error} = await this.ordenService.TraerLista();
      const dataOrden = data as any[];
      const listaDeserializada = await OrdenService.DeserializarLista(dataOrden) as Orden[];
      rta = listaDeserializada;
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }

    return rta;
  }

  private async TraerOrdenesCliente()
  {
    let rta:Orden[] = [];
    try
    {
      const {data,error} = await this.ordenService.FiltrarIdDelClienteBD(this.usuario?.id as number);
      const dataOrden = data as any[];
      rta = await OrdenService.DeserializarLista(dataOrden) as Orden[];
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }

    return rta;
  }

  private async TraerListaDeChatRooms(listaDeOrdenes:Orden[])
  {
    let lista:ChatRoom[] = [];

    try 
    {
      const data = await this.chatRoomService.TraerTodos();
      const dataChatRoom = data as any[];
      const listaDeserializada = await ChatRoomService.DeserializarLista(dataChatRoom) as ChatRoom[];

      lista = ChatRoomService.FiltrarPorEstado(listaDeserializada,EstadoChatRoom.Activo) as ChatRoom[];
      lista = ChatRoomService.FiltrarPorListaDeOrdenes(lista,this.listaDeOrdenes) as ChatRoom[];
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de registro de espera " + error.message);
    }

    return lista;
  }

  private async MostrarLoader(callback: () => void,duracion:number = 2000)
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
      this.renderer.setStyle(this.divContenedor?.nativeElement,'display','flex');
    } catch (error) 
    {
      throw new Error('Error al intentar mostrar el loading');
    }
  }

  private async TraerOrdenActual(usuario:Usuario)
  {
    let rta:Orden|undefined;
    try 
    {
      const {data,error} = await this.ordenService.FiltrarIdDelClienteBD(usuario.id as number);
      const dataOrden = data as any[];
      const listaDeserializada = await OrdenService.DeserializarLista(dataOrden);
      rta = OrdenService.TraerOrdenActiva(listaDeserializada);
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return rta;
  }

  private async TraerUnaOrdenPorIdDeChatRoom(idDeChatRoom:number)
  {
    let rta:Orden|undefined;
    try 
    {
      const {data,error} = await this.ordenService.FiltrarIdDelDeChatRoomBD(idDeChatRoom);
      const dataOrden = data as any[];
      const listaDeserializada = OrdenService.DeserializarLista(dataOrden);
      rta = listaDeserializada[0];
      console.log("rta:",rta);
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return rta;
  }

  private async TraerListaDeMesas()
  {
    let lista:Mesa[] = [];
    try 
    {
      const {data,error} = await this.mesaService.TraerLista();
      const dataMesa = data as any[];
      const listaDeserializada = await this.mesaService.DeserializarLista(dataMesa) as Mesa[];
      lista = listaDeserializada;
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de registro de espera " + error.message);
    }
    return lista;
  }



  ObtenerIdDeMesa(unChatRoom: ChatRoom) 
  {
    let orden:Orden|undefined;
    let mesa:Mesa|undefined;

    try 
    {
      orden = OrdenService.TraerUnoPorIdDeChatRoom(this.listaDeOrdenes,unChatRoom.id);
      mesa =  MesaService.TraerUnoPorId(this.listaDeMesas,orden?.idDeMesa as number);
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }

    return mesa?.numero;
  }




}
