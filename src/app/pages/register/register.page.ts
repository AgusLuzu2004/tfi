import { Component, ElementRef, OnInit, Renderer2, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormsModule } from '@angular/forms';
import { IonButton, IonContent, IonHeader, IonText, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { InputComponent } from "src/app/components/input/input.component";
import { FrmAuthService } from 'src/app/services/frm-auth';
import { RegistroComponent } from 'src/app/components/registro/registro.component';
import { AlertService } from 'src/app/services/alert';
import { UsuarioService } from 'src/app/services/usuario';;
import { Auth } from 'src/app/services/auth';
import { Router } from '@angular/router';
import { EstadoUsuario } from 'src/app/enums/estado-usuario';
import { Roles } from 'src/app/enums/roles';
import { LoaderComponent } from 'src/app/components/loader/loader.component';
import { Usuario } from 'src/app/class/usuario';
import { AltaAnonimoComponent } from 'src/app/components/alta-anonimo/alta-anonimo.component';
import { AnonimoService } from 'src/app/services/anonimo-service';
import { environment } from 'src/environments/environment';
import OneSignal from 'onesignal-cordova-plugin';
import { NotificacionService } from 'src/app/services/notificacion-service';
import { OneSignalService } from 'src/app/services/one-signal-service';
import { UserOneSignal } from 'src/app/interface/user-one-signal';
import { Capacitor } from '@capacitor/core';
import { BotonesFlotantesComponent } from "src/app/components/botones-flotantes/botones-flotantes.component";

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [IonContent,
    IonTitle,
    CommonModule, IonButton, RegistroComponent,
    FormsModule, InputComponent,
    LoaderComponent, IonText, IonToolbar,
    AltaAnonimoComponent, BotonesFlotantesComponent]
})
export class RegisterPage implements OnInit {

  rol: Roles = Roles.Cliente;
  perfil: string = '';
  frmRegistro: any;
  loader: boolean = false;
  @ViewChild('divContenedor', { static: false }) divContenedor: ElementRef | undefined;
  popUpAltaAnonimo: any;
  seAgregoFoto: boolean = false;


  constructor( private alertService:AlertService,
    private usuarioService:UsuarioService,
    private authService:Auth,
    private router:Router,
    private renderer:Renderer2,
    private anonimoService:AnonimoService,
    private oneSignalService:OneSignalService,
    private notificationService:NotificacionService,
  )
  {

  }

  ngOnInit() {

  }

  onBtnEntrarComoAnonimo()
  {
    this.popUpAltaAnonimo = true;
  }

  async onClickBtnRegistro(frmGroup: FormGroup)
  {
    let usuario:Usuario|undefined;
    this.rol = Roles.Cliente;
    try
    {
      await this.MostarLoading(async () =>
      {
        console.log("this.rol:",this.rol);
          usuario =
          {
            id: 0,
            nombreCompleto: frmGroup.value.nombre + ' ' + frmGroup.value.apellido,
            mail: frmGroup.value.email,
            perfil: this.rol,
            cuil: frmGroup.value.cuil,
            dni: frmGroup.value.dni,
            fotoUrl: frmGroup.value.foto,
            estado: EstadoUsuario.Pendiente,
            idDeTipo: frmGroup.value.idDeTipo,
            externalId: ''
          }

          const resultImg = await this.usuarioService.GuardarImagen(usuario as Usuario,frmGroup.value.foto);
            usuario.fotoUrl = resultImg;

            if(!resultImg)
            {
              throw new Error("Error al guardar la imagen");
            }


            // lo guardamos en la tabla de usuarios
            const data = await this.usuarioService.CrearUno(
              frmGroup.value.nombre + ' ' + frmGroup.value.apellido,
              frmGroup.value.email,
              this.rol,
              frmGroup.value.dni,
              frmGroup.value.cuil,
              EstadoUsuario.Pendiente,
              resultImg,
              frmGroup.value.idDeTipo
            );

            // lo creamos en la base de datos
            const rta = await this.authService.CreateUser(frmGroup.value.email,frmGroup.value.clave);;
            
            

        await this.alertService.MostrarMensajeOk(
          'Registro exitoso',
          '¡Bienvenido! Tu cuenta se ha creado correctamente y está pendiente de aprobación por un administrador. Te notificaremos cuando esté activa.'
        );
      },3000);

        const notificacion = NotificacionService.CrearUnaNotificacion("Nuevo Usuario","Se ha registrado un nuevo usuario",{router:'/listado-de-clientes-pendientes'});
        const usuarios = await this.TraerUsuariosPorRoles(Roles.Dueño) as Usuario[];
        const supervisores = await this.TraerUsuariosPorRoles(Roles.Supervisor) as Usuario[];
        usuarios.push(...supervisores);
        console.log("usuarios:",usuarios);
        let usuarioDeOneSignal = await this.oneSignalService.TraerLista() as UserOneSignal[];
        console.log("usuarioDeOneSignal:",usuarioDeOneSignal);
        usuarioDeOneSignal = OneSignalService.FiltrarUsuariosPorListaDeUsuarios(usuarioDeOneSignal,usuarios) as UserOneSignal[];
        console.log("usuarioDeOneSignal:",usuarioDeOneSignal);
        const rta = await OneSignalService.EnviarNotificacionListaDeUsuarios(usuarioDeOneSignal,notificacion);
        console.log("rta:",rta);

    } catch (error:any)
    {
      this.alertService.MostrarError('Error',error.message);
    }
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
      this.renderer.setStyle(this.divContenedor?.nativeElement,'display','flex');
    } catch (error)
    {
      throw new Error('Error al intentar mostrar el loading');
    }
  }

  private async CerrarSesion()
  {
    
  }

  onClickBtnIniciarSesion()
  {
    this.router.navigateByUrl('/iniciar-secion');

    if(this.seAgregoFoto)
    {
      setTimeout(() => {
        location.reload(); // última opción, pero asegura reconexión
      }, 2000);
    }
  }

  onClickCerrarAltaAnonimo()
  {
    this.popUpAltaAnonimo = false;

  }

  private async TraerUsuariosPorRoles(roles:Roles)
  {
    let lista:Usuario[] = [];

    try 
    {
      const {data,error} = await this.usuarioService.FiltrarUsuariosPorRol(roles);
      const listaDeserializada = await this.usuarioService.DeserializarLista(data) as Usuario[];
      //lista = UsuarioService.FiltrarPorEstado(listaDeserializada,EstadoUsuario.Pendiente);
      lista = listaDeserializada
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de usuarios " + error.message);
    }

    return lista;
  }

  async onAltaAnonimo(frmGroup: FormGroup<any>)
  {
    let usuario:Usuario|undefined;
    let usuarioAnonimo:Usuario|undefined;
    this.rol = Roles.Anonimo;
    try
    {
      this.onClickCerrarAltaAnonimo();
      await this.MostarLoading(async () =>
      {
        usuario =
        {
          id: 0,
          nombreCompleto: frmGroup.value.nombre + ' ' + frmGroup.value.apellido,
          mail: undefined,
          perfil: this.rol,
          cuil: undefined,
          dni: undefined,
          fotoUrl: frmGroup.value.foto,
          estado: EstadoUsuario.Pendiente,
          idDeTipo: undefined,
          externalId: ''
        }
        const resultImg = await this.usuarioService.GuardarImagen(usuario as Usuario,frmGroup.value.foto);

        if(!resultImg)
        {
          throw new Error("Error al guardar la imagen");
        }
        // lo guardamos en la tabla de usuarios
        await this.anonimoService.CrearUno(frmGroup.value.nombre + ' ' + frmGroup.value.apellido,resultImg);

        const {data,error} = await this.anonimoService.TraerLista();
        const listaDeUsuariosAnonimos = await this.anonimoService.DeserializarLista(data) as Usuario[];
        usuarioAnonimo = UsuarioService.BuscarElUsuarioConMayorId(listaDeUsuariosAnonimos);
        
        
        if(!usuarioAnonimo)
          {
            throw new Error("Error al guardar el usuario");
          }
          
        },3000);
        if (Capacitor.isNativePlatform()){ // Si es Android
                  OneSignal.login(String(usuarioAnonimo?.externalId));
                }

      this.alertService.MostrarMensajeOk(
        'Registro exitoso',
        '¡Bienvenido! Tu cuenta se ha creado correctamente'
      );
      localStorage.setItem(environment.usuarioLocalStorageKey, JSON.stringify(usuarioAnonimo));

      await this.router.navigateByUrl('/inicio');
    } catch (error:any)
    {
      this.alertService.MostrarError('Error',error.message);
    }
  }

  onSeAgregarFoto() 
  {
    this.seAgregoFoto = true;
  }

}
