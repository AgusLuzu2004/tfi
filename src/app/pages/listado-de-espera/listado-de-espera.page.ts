import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { TablaComponent } from "src/app/components/tabla/tabla.component";
import { RegistroDeEspera } from 'src/app/interface/registro-de-espera';
import { RegistroDeEsperaService } from 'src/app/services/registro-de-espera.service';
import { EstadoEspera } from 'src/app/enums/estado-espera';
import { MostarUsuarioComponent } from "src/app/components/mostar-usuario/mostar-usuario.component";
import { Usuario } from 'src/app/class/usuario';
import { ListadoMesasPage } from "../listado-mesas/listado-mesas.page";
import { MostarMesaComponent } from "src/app/components/mostar-mesa/mostar-mesa.component";
import { Mesa } from 'src/app/interface/mesa';
import { UsuarioService } from 'src/app/services/usuario';
import { TipoEmpleado } from 'src/app/interface/tipo-empleado';
import { AlertService } from 'src/app/services/alert';
import { MesaService } from 'src/app/services/mesa';
import { EstadoMesa } from 'src/app/enums/estado-mesa';
import { TipoMesa } from 'src/app/enums/tipo-mesa';
import { OrdenService } from 'src/app/services/orden-service';
import { EmpleadoService } from 'src/app/services/empleado-service';
import { EstadoUsuario } from 'src/app/enums/estado-usuario';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';
import { Orden } from 'src/app/interface/orden';
import { EstadoOrden } from 'src/app/enums/estado-orden';
import { BtnCerrarComponent } from "src/app/components/btn-cerrar/btn-cerrar.component";
import { BotonesFlotantesComponent } from "src/app/components/botones-flotantes/botones-flotantes.component";
import { Roles } from 'src/app/enums/roles';
import { environment } from 'src/environments/environment';
import { Auth } from 'src/app/services/auth';
import { ChatRoomService } from 'src/app/services/chat-room-service';
import { ChatRoom } from 'src/app/interface/chat-room';
import { NotificacionService } from 'src/app/services/notificacion-service';
import { OneSignalService } from 'src/app/services/one-signal-service';
import { UserOneSignal } from 'src/app/interface/user-one-signal';
import { TipoDeUsoMesa } from 'src/app/enums/tipo-de-uso-mesa';

@Component({
  selector: 'app-listado-de-espera',
  templateUrl: './listado-de-espera.page.html',
  styleUrls: ['./listado-de-espera.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, TablaComponent, MostarUsuarioComponent, ListadoMesasPage, MostarMesaComponent, BtnCerrarComponent, BotonesFlotantesComponent]
})
export class ListadoDeEsperaPage implements OnInit {







  popUpMostrarMesa: any;
  cabeceraMesas: string[] = ['Numero','Foto','Tipo','Capacidad'];
  listaDeAtributosTablaMesa: string[] = ['numero','fotoUrl','tipo','cantidadDeComensales'];
  canalTablaMesa: string|undefined;
  popUpMostrarUsuario: boolean = false;
  popUpListaDeMesas: boolean = false;
  usuarioSeleccionado: Usuario|null = null;
  public listaDeEspera:RegistroDeEspera[] = [];
  public cabecerasTabla: string[] = ['Nombre Completo','Foto','Fecha','Estado'];
  public listaDeAtributosTabla: string[] = ['nombreCompleto','fotoUrl','fecha','estado'];
  public canalTabla: string|undefined;
  public listaDeEsperaTabla:any[] = [];
  public listaDeMesasTabla:any[] = [];
  public listaDeMesas:Mesa[] = [];
  public mesaSeleccionada: Mesa|null = null;
  private listaDeEmpleados:Usuario[] = [];
  private listaDeOrdenes:Orden[] = [];
  private listaDeUsuariosDeOneSignal:UserOneSignal[] = [];
  private registroDeEsperaSeleccionado: RegistroDeEspera|null = null;
  public mostrarBotonAsignarMesa: boolean = false;

  public btnCrear: boolean = false;


  private usuarioLogeado:Usuario|null = null;


  


  constructor(private registroDeEsperaService:RegistroDeEsperaService,
    private usuarioService:UsuarioService,private alertService:AlertService,
    private mesaService:MesaService,private ordenService:OrdenService,
    private empleadoService:EmpleadoService,private tipoService:TipoEmpleadoService,
    private auth:Auth,private userService:UsuarioService,
    private chatRoomService:ChatRoomService,
    private notificationService:NotificacionService,
    private oneSignalService:OneSignalService,private cd:ChangeDetectorRef,
  ) { 

  }

  async ngOnInit() 
  {
    let tipoDeEmpleado:TipoEmpleado|undefined;
    try 
    {
      this.usuarioLogeado = await this.ObtenerUsuario() as Usuario;

      this.btnCrear = this.usuarioLogeado?.perfil === Roles.Cliente 
      || this.usuarioLogeado?.perfil === Roles.Anonimo;
      this.mostrarBotonAsignarMesa = this.usuarioLogeado?.perfil === Roles.Empleado;


      this.listaDeEspera = await this.TraerListaDeEspera();
      this.listaDeEsperaTabla = await this.CrearListaTabla(this.listaDeEspera);
      this.listaDeMesas = await this.TraerListaDeMesas();
      this.listaDeMesasTabla = await this.CrearListaTablaMesas(this.listaDeMesas);
      this.listaDeEmpleados = await this.TraerListaDeEmpleados();
      this.listaDeOrdenes = await this.TraerListaDeOrdenes();
      tipoDeEmpleado = await this.TraerTipoDeEmpleado("Mozo");
      this.listaDeEmpleados = EmpleadoService.FiltrarPorTipo(this.listaDeEmpleados,tipoDeEmpleado?.id);
      this.listaDeUsuariosDeOneSignal = await this.oneSignalService.TraerLista();
      this.cd.detectChanges();
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  /// ok
  private async TraerListaDeEspera()
  {
    let lista:RegistroDeEspera[] = [];

    try 
    {
      const {data,error} = await this.registroDeEsperaService.TraerLista();
      console.log("data:",data);
      const listaDeserializada = RegistroDeEsperaService.DeserializarLista(data);
      console.log("listaDeserializada:",listaDeserializada);
   
      lista = RegistroDeEsperaService.FiltrarPorFecha(listaDeserializada,new Date());
      console.log("lista:",lista);

      lista = RegistroDeEsperaService.FiltrarPorEstado(lista,EstadoEspera.EnEspera);
      console.log("lista:",lista);

    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de registro de espera " + error.message);
    }

    return lista;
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
        const {data, error} = await this.userService.TraerUnoPorEmailBD(dataUser.data.session.user.email as string);
        const dataUsuario = data as any[];
        usuario = await this.userService.DeserializarUno(dataUsuario[0]) as Usuario;
      }
      
    } catch (error)
    {
      throw error;
    }

    return usuario;
  }

  

  private async TraerListaDeMesas()
  {
    let lista:Mesa[] = [];

    try 
    {
      const {data,error} = await this.mesaService.TraerLista();
      const listaDeserializada = await this.mesaService.DeserializarLista(data);
      const mesasDisponibles = MesaService.FiltrarPorEstado(listaDeserializada,EstadoMesa.Disponible);
      lista = MesaService.FiltrarPorTipoDeUso(mesasDisponibles,TipoDeUsoMesa.Normal);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de registro de espera " + error.message);
    }

    return lista;
  }

  private async TraerListaDeOrdenes()
  {
    let lista:Orden[] = [];

    try 
    {
      const {data,error} = await this.ordenService.TraerLista();
      const listaDeserializada =  OrdenService.DeserializarLista(data) as Orden[];
      lista = OrdenService.FiltrarPorEstado(listaDeserializada,EstadoOrden.Pendiente) as Orden[];
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de registro de espera " + error.message);
    }

    return lista;
  }

  private async TraerListaDeEmpleados()
  {
    let lista:Usuario[] = [];

    try 
    {
      const {data,error} = await this.empleadoService.TraerLista();
      const listaDeserializada = await this.empleadoService.DeserializarLista(data) as Usuario[];
      lista = EmpleadoService.FiltrarPorEstado(listaDeserializada,EstadoUsuario.Activo);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de registro de espera " + error.message);
    }

    return lista;
  }

  private async TraerUnUsuarioPorId(id:number)
  {
    let usuario:Usuario|null = null;
    try 
    {
      const {data,error} = await this.usuarioService.TraerUnoPorIdBD(id);
      const lista = data as any[]; 
      usuario = await this.usuarioService.DeserializarUno(lista[0]) as Usuario;
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }

    return usuario;
  }

  private async TraerTipoDeEmpleado(nombre:string)
  {
    let tipo:TipoEmpleado|undefined;
    try 
    {
      const {data,error} = await this.tipoService.TraerLista();
      const listaDeserializada = TipoEmpleadoService.DeserializarLista(data);
      tipo = TipoEmpleadoService.TraerUnoPorNombre(listaDeserializada,nombre);
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }

    return tipo;
  }



  async onClickElemento($event: any) 
  {
    this.usuarioSeleccionado = await this.TraerUnUsuarioPorId($event.idDeUsuario);
    this.registroDeEsperaSeleccionado = RegistroDeEsperaService.TraerUnoPorId(this.listaDeEspera,$event.idDeRegistro) as RegistroDeEspera;
    this.popUpMostrarUsuario = true;
  }



  onClickBtnAsignarMesa($event: Usuario) 
  {
    this.popUpListaDeMesas = true;
  }

  onClickCerrarUsuario() 
  {

    this.popUpMostrarUsuario = false;
  }

  onClickBtnCerrarMesa() 
  {
    this.popUpListaDeMesas = false;
  }

  onClickElementoMesa($event: any) 
  {
    this.mesaSeleccionada = MesaService.TraerUnoPorId(this.listaDeMesas,$event.id) as Mesa;
    this.popUpMostrarMesa = true;
  }

  onClickBtnCerrarMostrarMesa() 
  {
    this.popUpMostrarMesa = false;
  }

  onClickBtnCerrarListaDeMesa() 
  {
    this.popUpListaDeMesas = false;
  }

  async onActualizarTablaMesa($event: any) 
  {
    this.listaDeMesas = await this.TraerListaDeMesas();
    this.listaDeMesasTabla = await this.CrearListaTablaMesas(this.listaDeMesas);
  }

  async onActualizarTablaDeEspera($event: any) 
  {
    this.listaDeEspera = await this.TraerListaDeEspera();
    this.listaDeEsperaTabla = await this.CrearListaTabla(this.listaDeEspera);
  }

  async OnClickConfirmarAsignarcionDeMesa($event: Mesa) 
  {
    // creo la orden y la guardo en la base de datos
    try 
    {
      const listaDeCantidad = EmpleadoService.CantidadDeEmpleadoAtiendenOrden(this.listaDeEmpleados,this.listaDeOrdenes);

      const empleadoMenor = EmpleadoService.BuscarLaElUsuarioConCantidadDeEmpleadoAtiendenOrde(listaDeCantidad);
  

      const data = await this.chatRoomService.CrearUno(new Date());
      

      const listaDeChatRooms = await this.TraerListaDeChatRooms();
      const chatRoom = ChatRoomService.TraerElDeMayorId(listaDeChatRooms as ChatRoom[]);
    
      if(!chatRoom)
      {
        console.log("chatRoom:",chatRoom);
        throw new Error("Error al crear el chat room");
      }

      const orden = await this.ordenService.CrearUno(this.mesaSeleccionada?.id as number,
        this.usuarioSeleccionado?.id as number,empleadoMenor?.key?.id as number,chatRoom.id);
      


      if(!this.registroDeEsperaSeleccionado)
      {
        throw new Error("Error al asignar la mesa");
      }

      this.registroDeEsperaSeleccionado.estado = EstadoEspera.Atendido;
      await this.registroDeEsperaService.
      ActualizarUno(
        this.registroDeEsperaSeleccionado?.id,
        this.registroDeEsperaSeleccionado?.idDelCliente,
        this.registroDeEsperaSeleccionado?.fecha,
        this.registroDeEsperaSeleccionado?.estado
      );

      if(!this.mesaSeleccionada)
      {
        throw new Error("Error al asignar la mesa");
      }

      this.mesaSeleccionada.estado = EstadoMesa.Ocupada;
      await this.mesaService.ActualizarEstadoBD(this.mesaSeleccionada.id,this.mesaSeleccionada.estado);

      await this.alertService.MostrarMensajeOk(
        'Asignación de Mesa',
        'La mesa se ha asignado correctamente'
      );

      this.popUpMostrarMesa = false;
      this.popUpListaDeMesas = false;
      this.popUpMostrarUsuario = false;
      await this.onActualizarTablaDeEspera(null);

      const notificacion = NotificacionService.CrearUnaNotificacion("Mesa Asignada","Se te ha asignado la mesa " + 
        this.mesaSeleccionada?.numero 
        ,{router:'/listado-de-espera'});
      
        let usuarioExId;
      if (this.usuarioSeleccionado?.mail) {
        usuarioExId = this.usuarioSeleccionado.mail
      } else {
        usuarioExId = String(this.usuarioSeleccionado?.id)
      }
      const usuarioDeOneSignal = OneSignalService.TraerUnoPorExternalId(this.listaDeUsuariosDeOneSignal,usuarioExId) as UserOneSignal;
      await OneSignalService.EnviarNotificacionUnUsuario(usuarioDeOneSignal,notificacion);



    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }



  private async CrearListaTabla(listaDeRegistroDeEspera:RegistroDeEspera[])
  {
    let listaStr:any[] = [];
    let usuario:Usuario;
    if(listaDeRegistroDeEspera)
    {
      for (let i = 0; i < listaDeRegistroDeEspera.length; i++) 
      {
        usuario = await this.TraerUnUsuarioPorId(listaDeRegistroDeEspera[i].idDelCliente as number) as Usuario;
        console.log("usuario:",usuario);
        listaStr.push(this.CrearUnObjetoTabla(listaDeRegistroDeEspera[i],usuario));
      }
    }

    return listaStr;
  }

  private async CrearListaTablaMesas(listaDeMesas:Mesa[])
  {
    let listaStr:any[] = [];
    let usuario:Usuario;
    if(listaDeMesas)
    {
      for (let i = 0; i < listaDeMesas.length; i++) 
      {
        listaStr.push(this.CrearUnObjetoTablaMesa(listaDeMesas[i]));
      }
    }

    return listaStr;
  }

  private CrearUnObjetoTablaMesa(unaMesa:Mesa)
  {
    let unObjetoTabla:any;

    if(unaMesa)
    {
      unObjetoTabla = 
      {
        id: unaMesa.id,
        numero: unaMesa.numero,
        tipo: TipoMesa[unaMesa.tipo],
        cantidadDeComensales: unaMesa.cantidadDeComensales,
        fotoUrl: unaMesa.fotoUrl,
        estado: EstadoMesa[unaMesa.estado],
      }
    }

    return unObjetoTabla;
  }

  private CrearUnObjetoTabla(registoDeUsuario:RegistroDeEspera,unUsuario:Usuario)
  {
    let unObjetoTabla:any;

    if(unUsuario)
    {
      unObjetoTabla = 
      {
        idDeUsuario: unUsuario.id,
        idDeRegistro: registoDeUsuario.id,
        nombreCompleto: unUsuario.nombreCompleto,
        fotoUrl: unUsuario.fotoUrl,
        fecha: registoDeUsuario.fecha,
        estado: EstadoEspera[registoDeUsuario.estado],
      }

      console.log("unObjetoTabla:",unObjetoTabla);
    }

    return unObjetoTabla;
  }

  async onClickBtnCrear() 
  {
    let tieneOrden;
    let usuario:Usuario|undefined;
    try 
    {
      usuario = this.usuarioLogeado as Usuario;

      const listaDeOrdenes = await this.TraerOrdenesDelUsuario(usuario);
      tieneOrden = listaDeOrdenes.length > 0;

      if(RegistroDeEsperaService.BuscarUnClientePorId(this.listaDeEspera,usuario.id) !== undefined)
      {
        throw new Error("Error ya estas en la lista de espera");
      }

      if(tieneOrden)
      {
        throw new Error("Error ya tienes una mesa asignada");
      }

      await this.GuardarUnRegistroDeEspera(usuario);
      
      await this.alertService.MostrarMensajeOk(
        'Usuario agregado',
        'El usuario se ha agregado correctamente'
        );
      
      const notificacion = NotificacionService.CrearUnaNotificacion("Cliente Nuevo","Se ha agregado un nuevo cliente a la lista de espera",{router:'/listado-de-espera'});
      const tipoMaitre = await this.TraerTipoDeEmpleado("maitre") as TipoEmpleado;
      this.listaDeEmpleados = EmpleadoService.FiltrarPorTipo(this.listaDeEmpleados,tipoMaitre.id);
      const listaFiltrada = OneSignalService.FiltrarUsuariosPorListaDeUsuarios(this.listaDeUsuariosDeOneSignal,this.listaDeEmpleados);
      await OneSignalService.EnviarNotificacionListaDeUsuarios(listaFiltrada,notificacion);

    } catch (error:any) 
    {
      
      this.alertService.MostrarError("Error",error.message);
    }
  }
  
  private async GuardarUnRegistroDeEspera(usuario:Usuario)
  {
    let rta = undefined;

    if(usuario)
    {
      try 
      {
        rta = await this.registroDeEsperaService.CrearUno(usuario.id,new Date(),EstadoEspera.EnEspera); 
        console.log("rta:",rta);
      } catch (error:any) 
      {
        throw new Error("Error al guardar el registro de espera " + error.message);
      }
    }
  }

  private async TraerOrdenesDelUsuario(usuario:Usuario)
  {
    let rta:Orden[] = [];

    try 
    {
      const {data,error} = await this.ordenService.FiltrarIdDelClienteBD(usuario.id as number);
      const listaDeserializada = OrdenService.DeserializarLista(data);
      rta = OrdenService.FiltrarPorEstado(listaDeserializada,EstadoOrden.Pendiente) as Orden[];
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de registro de espera " + error.message);
    }

    return rta;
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
      throw new Error("Error al obtener la lista de registro de espera " + error.message);
    }

    return lista;
  }

  private async TraerListaDeUsuariosPorRol(rol:Roles)
  {
    let lista:Usuario[] = [];

    try 
    {
      const {data,error} = await this.usuarioService.FiltrarUsuariosPorRol(rol);
      const listaDeserializada = await this.usuarioService.DeserializarLista(data) as Usuario[];
      lista = UsuarioService.FiltrarPorRol(listaDeserializada,rol);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de usuarios " + error.message);
    }

    return lista;
  }



 



}
