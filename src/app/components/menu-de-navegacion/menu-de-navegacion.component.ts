import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { IonContent, IonHeader, IonIcon, IonTab, IonTabBar, IonTabButton, IonTabs, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { Usuario } from 'src/app/class/usuario';
import { Roles } from 'src/app/enums/roles';
import { Auth } from 'src/app/services/auth';
import { UsuarioService } from 'src/app/services/usuario';

import { addIcons } from 'ionicons';
import { TipoEmpleado } from 'src/app/interface/tipo-empleado';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';
import { BotonesFlotantesComponent } from '../botones-flotantes/botones-flotantes.component';
import { QrService } from 'src/app/services/qr-service';
import { Qr } from 'src/app/interface/qr';
import { AndroidService } from 'src/app/services/android-service';
import { TipoQr } from 'src/app/enums/tipo-qr';
import { RegistroDeEsperaService } from 'src/app/services/registro-de-espera.service';
import { AlertService } from 'src/app/services/alert';
import { RegistroDeEspera } from 'src/app/interface/registro-de-espera';
import { EstadoEspera } from 'src/app/enums/estado-espera';
import { MostarMesaComponent } from "../mostar-mesa/mostar-mesa.component";
import { Mesa } from 'src/app/interface/mesa';
import { MesaService } from 'src/app/services/mesa';
import { environment } from 'src/environments/environment';
import { Subscription, SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from 'src/app/services/supabase.service';

@Component({
  selector: 'app-menu-de-navegacion',
  templateUrl: './menu-de-navegacion.component.html',
  styleUrls: ['./menu-de-navegacion.component.scss'],
  imports: [
    IonTabButton,
    IonTabBar, IonContent,
    IonTab, IonToolbar, IonHeader,
    IonContent, IonTitle, IonTabs,
    IonIcon, RouterLinkActive,
    RouterLink, BotonesFlotantesComponent,
    MostarMesaComponent
]
})
export class MenuDeNavegacionComponent  implements OnInit , OnDestroy {



  rolStr:string = 'cliente';
  rol:Roles = Roles.Cliente;
  tipoDeEmpleadoStr: string = '';
  tipoDeEmpleadoUsuario: TipoEmpleado|null = null;
  private listaDeTiposDeEmpleados:TipoEmpleado[] = [];
  private listaDeQr: Qr[] = [];
  btnQr: boolean = true;
  btnChat:  boolean = true;
  private usuario: Usuario|null = null;
  public popUpMostrarMesa: boolean = false;
  mesaEscaneada: Mesa|null = null;
  supabaseInstance:SupabaseClient;
  subscripcion:Subscription|undefined;

  constructor(
    private usuarioService:UsuarioService,
    private authService:Auth,
    private router:Router,
    private tipoEmpleadoService:TipoEmpleadoService,
    private qrService:QrService,
    private registroDeEsperaService:RegistroDeEsperaService,
    private alertService:AlertService,
    private mesaService:MesaService
  )
  { 
    this.supabaseInstance = SupabaseService.supabaseClient;
  }
  

  async ngOnInit() 
  {
    try 
    {

      const { data } = await this.supabaseInstance.auth.onAuthStateChange(async (event, session) => 
        {
          if(event === 'SIGNED_OUT')
          {
  
          }
  
          if(event === 'SIGNED_IN')
          {
            this.usuario = await this.ObtenerUsuario() as Usuario;
            this.rolStr = Roles[this.usuario?.perfil].toLowerCase();
            this.rol = this.usuario.perfil as Roles;
          }
        });
        
      this.subscripcion = data.subscription;

      this.usuario = await this.ObtenerUsuario() as Usuario;
      this.rolStr = Roles[this.usuario?.perfil].toLowerCase();

      if(this.usuario.perfil === Roles.Empleado)
      {
        this.listaDeTiposDeEmpleados = await this.TraerListaDeTipoEmpleados();
        this.tipoDeEmpleadoUsuario = TipoEmpleadoService.TraerUnoPorId(this.listaDeTiposDeEmpleados,this.usuario.idDeTipo as number) as TipoEmpleado;
        this.tipoDeEmpleadoStr = this.tipoDeEmpleadoUsuario?.nombre.toLowerCase();
      }
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  ngOnDestroy(): void 
  {
    this.subscripcion?.unsubscribe();
  }
    
  private async ObtenerUsuario()
  {
    let usuario;
    let usuarioLog:any;
    try
    {
      usuarioLog = JSON.parse(localStorage.getItem(environment.usuarioLocalStorageKey) as string);

      if(usuarioLog && usuarioLog.perfil === Roles.Anonimo)
      {
        usuario = usuarioLog;
      }else
      {
        usuarioLog = await this.authService.getSesion();
        if(!usuarioLog?.data?.session?.user)
        {
          throw new Error("Error al obtener la session del usuario");
        }
        const {data, error} = await this.usuarioService.TraerUnoPorEmailBD(usuarioLog.data.session.user.email as string);
        const dataUsuario = data as any[];
        usuario = await this.usuarioService.DeserializarUno(dataUsuario[0])  as Usuario;
      }
     
    } catch (error)
    {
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

  onClickTabHome() 
  {
    this.router.navigateByUrl('/inicio');
  }

  onClickTabClientes() 
  {
    if(this.rolStr === Roles[Roles.Empleado].toLowerCase() )
    {
      this.router.navigateByUrl('/listado-de-registro-de-espera');
    
    }else{
      this.router.navigateByUrl('/listado-clientes-pendientes');
    }
  }
  
  onClickTabEmpleados() 
  {
    this.router.navigateByUrl('/listado-de-empleados');
  }
  
  onClickTabMesas() 
  {
    this.router.navigateByUrl('/listado-de-mesas');
  }

  onClickTabReservas() 
  {
    let router = '/listado-de-reservas';
    this.rol = this.usuario?.perfil as Roles;
    if(this.rol === Roles.Dueño || this.rol === Roles.Supervisor)
    {
      router = '/listado-de-solicitudes-de-reserva';
    }

    this.router.navigateByUrl(router);
  }
  
  onClickTabPedidos() 
  {
    this.router.navigateByUrl('/listado-de-pedidos');
  }
  
  onClickTabProductos() 
  {
    this.router.navigateByUrl('/listado-de-productos');
  }
  
  onClickTabOrden() 
  {
    this.router.navigateByUrl('/orden');
  }
  
  onClickTabOrdenes() 
  {
    this.router.navigateByUrl('/listado-de-ordenes');
  }
  
  onClickTabPerfil() 
  {
    this.router.navigateByUrl('/perfil');
  }

  onClickTabClientesEnEspera() 
  {
    this.router.navigateByUrl('/listado-de-espera');
  }

  onClickTabClientesPendientes()
  {
    this.router.navigateByUrl('/listado-clientes-pendientes');
  }

  onClickBtnChat() 
  {
    
  }

  onClickTabDelivery() 
  {
    
    }
}
