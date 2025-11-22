import { Component, OnInit } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonButton, IonContent, IonHeader, IonTitle, IonToolbar, IonAvatar, IonBadge, IonLabel, IonItem, IonList } from '@ionic/angular/standalone';
import { AlertService } from 'src/app/services/alert';
import { Auth } from 'src/app/services/auth';
import { Router } from '@angular/router';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from 'src/app/services/supabase.service';
import { UsuarioService } from 'src/app/services/usuario';
import { Usuario } from 'src/app/class/usuario';
import { environment } from 'src/environments/environment';
import { Roles } from 'src/app/enums/roles';
import OneSignal from 'onesignal-cordova-plugin';
import { RolePipe } from "../../pipes/role.pipe";
import { EstadoUsuarioPipe } from "../../pipes/estado-usuario.pipe";
import { Capacitor } from '@capacitor/core';



@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule,
    IonButton, IonAvatar, IonBadge, IonLabel, IonItem, IonList, TitleCasePipe, RolePipe, EstadoUsuarioPipe]
})
export class PerfilPage implements OnInit {
  usuario: Usuario|null = null;
  rolUsuarioStr:string = '';
  fotoDeUsuario: any;

  constructor(private alertService:AlertService,
    private auth:Auth,
    private router:Router,private userService:UsuarioService,
  ) {

  }

  async ngOnInit()
  {
    try
    {
      this.usuario = await this.ObtenerUsuario() as Usuario;
      this.rolUsuarioStr = Roles[this.usuario?.perfil].toLowerCase();

      this.fotoDeUsuario = this.usuario.fotoUrl;
    } catch (error:any)
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  async cerrarSession()
  {
    let respuesta = null;
    try
    {
      respuesta = await this.alertService.MostrarQuestion(
        "Cerrar sesión",
        "¿Está seguro que desea cerrar la sesión?",
        'Cerrar sesión',
        'Cancelar');

      if(respuesta?.isConfirmed)
      {
        const error = await this.auth.signOut();
        if (Capacitor.isNativePlatform()){ // Si es Android
        OneSignal.logout();
        }
        await this.router.navigate(['/iniciar-secion']);
      }
    } catch (error)
    {
      this.alertService.MostrarError(
        "Error al cerrar sesión",
        'No se pudo cerrar la sesión. Por favor, intente nuevamente más tarde.');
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

}
