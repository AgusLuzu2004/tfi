import { Component, ElementRef, OnInit, Renderer2, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { RegistroComponent } from "src/app/components/registro/registro.component";
import { Roles } from 'src/app/enums/roles';
import { EstadoUsuario } from 'src/app/enums/estado-usuario';
import { AlertService } from 'src/app/services/alert';
import { UsuarioService } from 'src/app/services/usuario';
import { Router } from '@angular/router';
import { Auth } from 'src/app/services/auth';
import { Usuario } from 'src/app/class/usuario';
import { BotonesFlotantesComponent } from "src/app/components/botones-flotantes/botones-flotantes.component";
import { LoaderComponent } from "src/app/components/loader/loader.component";
import OneSignal from 'onesignal-cordova-plugin';
import { NotificacionService } from 'src/app/services/notificacion-service';
import { UserOneSignal } from 'src/app/interface/user-one-signal';
import { OneSignalService } from 'src/app/services/one-signal-service';


@Component({
  selector: 'app-alta-cliente',
  templateUrl: './alta-cliente.component.html',
  styleUrls: ['./alta-cliente.component.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, RegistroComponent, BotonesFlotantesComponent, LoaderComponent]
})
export class AltaClienteComponent  implements OnInit {

  rol: Roles = Roles.Cliente;
  perfil: string = '';
  loader: boolean = false;
  @ViewChild('divContenedor') divContenedor: ElementRef|undefined;

  constructor(private alertService:AlertService,
    private usuarioService:UsuarioService,
    private authService:Auth,
    private router:Router,
    private renderer:Renderer2,
    private oneSignalService:OneSignalService,
  )
  {}

  ngOnInit() {
  }

  async onClickBtnRegistro(frmGroup: FormGroup)
  {

    try
    {
      this.MostarLoading(async () =>
        {

          let usuario:Usuario|undefined;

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
            idDeTipo: undefined,
            externalId : ''
          }

          // console.log("frmGroup.value.fotoUrl:",frmGroup.value.fotoUrl);
          const resultImg = await this.usuarioService.GuardarImagen(usuario as Usuario,frmGroup.value.foto);
          usuario.fotoUrl = resultImg;

          if(!resultImg)
          {
            throw new Error("Error al guardar la imagen");
          }


          // lo creamos en la base de datos
          const rta = await this.authService.signUp(frmGroup.value.email,frmGroup.value.clave);

          // lo guardamos en la tabla de usuarios
          const data = await this.usuarioService.CrearUno(
            frmGroup.value.nombre + ' ' + frmGroup.value.apellido,
            frmGroup.value.email,
            this.rol,
            frmGroup.value.dni,
            frmGroup.value.cuil,
            EstadoUsuario.Pendiente,
            resultImg,
            undefined
          );

          // OneSignal.User.addEmail(usuario.mail);

        },3000);

         const notificacion = NotificacionService.CrearUnaNotificacion("Nuevo Usuario","Se ha registrado un nuevo usuario",{router:'/listado-de-clientes-pendientes'});
          const usuarios = await this.TraerUsuariosPorRoles(Roles.Dueño) as Usuario[];
          const supervisores = await this.TraerUsuariosPorRoles(Roles.Supervisor) as Usuario[];
          usuarios.push(...supervisores);
          let usuarioDeOneSignal = await this.oneSignalService.TraerLista() as UserOneSignal[];
          usuarioDeOneSignal = OneSignalService.FiltrarUsuariosPorListaDeUsuarios(usuarioDeOneSignal,usuarios) as UserOneSignal[];
          await OneSignalService.EnviarNotificacionListaDeUsuarios(usuarioDeOneSignal,notificacion);
  
      
      await this.alertService.MostrarMensajeOk(
        'Registro exitoso',
        'El cliente se ha creado correctamente y está pendiente de aprobación por un administrador.');

    } catch (error:any)
    {
      this.alertService.MostrarError('Error',error.message);
    }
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
      throw new Error("Error al obtener la lista de productos " + error.message);
    }

    return lista;
  }

  private CrearUsuario($event: FormGroup<any>)
  {

  }

  onClickBtnBack()
  {
    this.router.navigate(['/inicio']);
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


}
