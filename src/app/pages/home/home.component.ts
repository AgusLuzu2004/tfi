import { Component, OnInit } from '@angular/core';
import { Auth } from 'src/app/services/auth';
import {
  IonButton,
  IonContent,
  IonText,
  IonItem,
  IonLabel,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonList,
  IonTitle,
  IonImg,
} from '@ionic/angular/standalone';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/services/alert';
import { UsuarioService } from 'src/app/services/usuario';
import { Usuario } from 'src/app/class/usuario';
import { Roles } from 'src/app/enums/roles';
import { BotonesFlotantesComponent } from 'src/app/components/botones-flotantes/botones-flotantes.component';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';
import { TipoEmpleado } from 'src/app/interface/tipo-empleado';
import { AndroidService } from 'src/app/services/android-service';
import { Qr } from 'src/app/interface/qr';
import { QrService } from 'src/app/services/qr-service';
import { MenuDeNavegacionComponent } from 'src/app/components/menu-de-navegacion/menu-de-navegacion.component';
import { TipoQr } from 'src/app/enums/tipo-qr';
import { RegistroDeEsperaService } from 'src/app/services/registro-de-espera.service';
import { RegistroDeEspera } from 'src/app/interface/registro-de-espera';
import { environment } from 'src/environments/environment';
import { EstadoEspera } from 'src/app/enums/estado-espera';
import { MenuFlotanteComponent } from 'src/app/components/menu-flotante-component/menu-flotante-component.component';
import { NotificacionService } from 'src/app/services/notificacion-service';
import { OneSignalService } from 'src/app/services/one-signal-service';
import OneSignal from 'onesignal-cordova-plugin';
import { UserOneSignal } from 'src/app/interface/user-one-signal';
import { IEstadoDeSatisfaccionService } from 'src/app/services/estado-de-satisfaccion-service';
// import OneSignal from 'onesignal-cordova-plugin';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonText,
    IonButton,
    IonItem,
    IonLabel,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonImg,
    IonList,
    BotonesFlotantesComponent,
    MenuDeNavegacionComponent,
    TitleCasePipe,
    MenuFlotanteComponent,
  ],
})
export class HomeComponent implements OnInit {
  userName: string | null = null;
  usuario: Usuario | null = null;
  rolUsuario: string | null = null;
  private listaDeTiposDeEmpleados: TipoEmpleado[] = [];
  public tipoDeEmpleadoStr: string = '';
  private tipoDeEmpleadoUsuario: TipoEmpleado | null = null;

  constructor(
    private auth: Auth,
    public router: Router,
    private alertService: AlertService,
    private userService: UsuarioService,
    private tipoEmpleadoService: TipoEmpleadoService,
    private qrService: QrService,
    private registroDeEsperaService: RegistroDeEsperaService,
    private oneSignalService: OneSignalService,
    private estadoDeSatisfaccionService: IEstadoDeSatisfaccionService
  ) {}

  async ngOnInit() {
    try {
      const user = JSON.parse(
        localStorage.getItem(environment.usuarioLocalStorageKey) as string
      );

      if (user && user.perfil === Roles.Anonimo) {
        this.usuario = user;
      } else {
        this.usuario = (await this.ObtenerUsuario()) as Usuario;
      }

      if (this.usuario) {
        this.rolUsuario = Roles[this.usuario?.perfil].toLowerCase();
        this.userName = this.usuario.nombreCompleto;
      }

      if (this.usuario?.perfil === Roles.Empleado) {
        this.listaDeTiposDeEmpleados =
          await this.TraerListaDeTiposDeEmpleados();
        this.tipoDeEmpleadoUsuario = TipoEmpleadoService.TraerUnoPorId(
          this.listaDeTiposDeEmpleados,
          this.usuario.idDeTipo as number
        ) as TipoEmpleado;
        this.tipoDeEmpleadoStr = this.tipoDeEmpleadoUsuario?.nombre;
      }
    } catch (error: any) {
      this.alertService.MostrarError('Error', error.message);
    }
  }

  private async TraerListaDeTiposDeEmpleados() {
    let lista: TipoEmpleado[] = [];

    try {
      const { data, error } = await this.tipoEmpleadoService.TraerLista();
      lista = TipoEmpleadoService.DeserializarLista(data);
    } catch (error: any) {
      throw new Error(
        'Error al obtener la lista de tipo de empleados ' + error.message
      );
    }

    return lista;
  }

  private async ObtenerUsuario() {
    let usuario;
    try {
      const user = await this.auth.getSesion();
      if (!user?.data?.session?.user) {
        throw new Error('Error al obtener la session del usuario');
      }
      const { data, error } = await this.userService.TraerUnoPorEmailBD(
        user.data.session.user.email as string
      );
      const dataUsuario = data as any[];
      usuario = (await this.userService.DeserializarUno(
        dataUsuario[0]
      )) as Usuario;
    } catch (error) {
      throw error;
    }

    return usuario;
  }

  async onClick() 
  {
    
  
  }

  private async TraerUnQrPorCodigo(codigo:string)
  {
    let rta:Qr|undefined;
    try 
    {
      const {data,error} = await this.qrService.TraerUnoPorCodigoBD(codigo);
      const dataQr = data as any[];
      rta = await QrService.DeserializarUno(dataQr[0]) as Qr;
    } catch (error:any) 
    {
      throw new Error("Error al obtener el qr");
    }

    return rta;
  }

  private async TraerListaDeUsuarios() {
    let lista: Usuario[] = [];

    try {
      const { data, error } = await this.userService.TraerLista();
      lista = (await this.userService.DeserializarLista(data)) as Usuario[];
    } catch (error: any) {
      throw new Error('Error al obtener la lista de usuarios ' + error.message);
    }

    return lista;
  }
}
