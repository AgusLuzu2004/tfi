import { ChangeDetectorRef, Component, ElementRef, OnInit, Renderer2, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth } from 'src/app/services/auth';
// import { IonText,IonButton,IonContent,
//   IonTitle,IonHeader,IonCard,IonCardContent,IonCardTitle,IonCardSubtitle,IonCardHeader,IonImg,
// } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { environment } from 'src/environments/environment';
import { LoaderComponent } from '../../components/loader/loader.component';
import { InputComponent } from 'src/app/components/input/input.component';
import { FrmAuthService } from 'src/app/services/frm-auth';
import { UsuarioService } from 'src/app/services/usuario';
import { AlertService } from 'src/app/services/alert';
import { Roles } from 'src/app/enums/roles';
import { StorageService } from 'src/app/services/storage.service';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';
import { TipoEmpleado } from 'src/app/interface/tipo-empleado';
import { AppComponent } from 'src/app/app.component';
import { AndroidService } from 'src/app/services/android-service';
import { Capacitor } from '@capacitor/core';




import { IonText,IonButton,IonContent,
  IonTitle,IonHeader,IonCard,IonCardContent,IonCardTitle,IonCardSubtitle,IonCardHeader,IonImg,
} from '@ionic/angular/standalone';
import { Usuario } from 'src/app/class/usuario';
import { EstadoUsuario } from 'src/app/enums/estado-usuario';
import OneSignal from 'onesignal-cordova-plugin';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from 'src/app/services/supabase.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  imports: [IonText, IonButton, IonContent, IonTitle, IonCard,
    IonCardContent, IonCardTitle,
    CommonModule, ReactiveFormsModule, LoaderComponent,
    InputComponent],
})
export class LoginComponent implements OnInit {

  loginForm: FormGroup;
  loading: boolean = false;
  rolSeleccionado:string|null = null;
  roles: string[] = Object.keys(Roles).filter(key => isNaN(Number(key)));
  tipoDeEmpleados: any[] = [];
  private pathRoles:string = StorageService.path + '/' + 'roles';
  perfiles:{rol:string,imagen:string}[] = [];
  listaDeUsuarios:any[] = [];
  supabase: SupabaseClient;
  loader: boolean = false;
  @ViewChild('divContenedor', { static: false }) divContenedor: ElementRef | undefined;


  constructor(private cd: ChangeDetectorRef,
    private formBuilder: FormBuilder,
    private router: Router,
    private frmService: FrmAuthService,
    private alertService:AlertService,
    private auth: Auth,
  private userService: UsuarioService,
  private storageSer:StorageService,
  private renderer:Renderer2,
  private tipoEmpleadoService:TipoEmpleadoService)
  {
    this.loginForm = this.formBuilder.group(
    {
      email: frmService.email,
      clave: frmService.clave,
    });
    this.listaDeUsuarios = environment.listaDeUsuarios;
    this.supabase = SupabaseService.supabaseClient;
    console.log("this.supabase:",this.supabase);
  }

  async ngOnInit()
  {
    try
    {
      // this.loginForm.reset();
      const rta = await this.storageSer.ObtenerListaDeArchivos(this.pathRoles);
      console.log("rta:",rta);
      console.log("listaDeUsuarios:",  this.listaDeUsuarios);
      
      this.tipoDeEmpleados = await this.TraerListaDeTipoEmpleados();
      console.log("this.tipoDeEmpleados:",this.tipoDeEmpleados);
      this.perfiles = await this.CargarLista(this.listaDeUsuarios) as {rol:string,imagen:string}[];
      this.cd.detectChanges();
      // console.log("this.perfiles:",this.perfiles);
    } catch (error:any)
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  private async TraerListaDeTipoEmpleados()
  {
    let lista:TipoEmpleado[] = [];

    try
    {
      const {data,error} = await this.tipoEmpleadoService.TraerLista();
      console.log("data:",data);
      lista = TipoEmpleadoService.DeserializarLista(data);
    } catch (error:any)
    {
      throw new Error("Error al obtener la lista de tipo de empleados " + error.message);
    }

    return lista;
  }

  private async CargarLista(listaDeUsuarios:any[]):Promise<{rol:string,imagen:string}[]|undefined>
  {
    let rol:string;
    let imagen:string;
    let tipo:TipoEmpleado;
    let listaDePerfiles:{rol:string,imagen:string}[]|undefined = undefined;

    if(listaDeUsuarios)
    {
      listaDePerfiles = [];

      for (let index = 0; index < listaDeUsuarios.length; index++)
        {
          rol = Roles[listaDeUsuarios[index].rol];
          if(listaDeUsuarios[index].rol === Roles.Empleado)
          {
            tipo = TipoEmpleadoService.TraerUnoPorId(this.tipoDeEmpleados,listaDeUsuarios[index].tipo) as TipoEmpleado;
            rol = tipo.nombre;
          }
          imagen = await this.storageSer.ObtenerUnArchivo(this.pathRoles,listaDeUsuarios[index].fotoUrl);
          listaDePerfiles.push({rol:rol,imagen:imagen});
        }
    }

    return listaDePerfiles;
  }

  public async onBtnLogin()
  {
    let respuesta = null;
    let clave = null;
    let email = null;
    let mensaje:string|undefined;
    let usuario:Usuario|undefined;

    console.log(this.loginForm.value);
    if (this.loginForm.valid)
    {
      // this.loading = true;
      try
      {
        email = this.loginForm.value.email.trim();
        clave = this.loginForm.value.clave.trim();
        respuesta = await this.userService.TraerUnoPorEmailBD(email);
        const userData = respuesta?.data as any[];
        usuario = await this.userService.DeserializarUno(userData[0]) as Usuario;

        if(usuario?.estado === EstadoUsuario.Pendiente)
        {
          throw new Error("usted no puede iniciar sesion porque su cuenta está pendiente de aprobación");
        }

        if(usuario?.estado === EstadoUsuario.Rechazado)
        {
          throw new Error("el usuario ha sido rechazado por los administradores");
        }

        const { data, error } = await this.auth.signIn(email,clave);

        localStorage.setItem(environment.usuarioLocalStorageKey, JSON.stringify(usuario));


        if(error)
        {
          throw new Error("Error al iniciar sesión");
        }

        if (Capacitor.isNativePlatform()){ // Si es Android
          OneSignal.login(usuario.externalId);
        }

        await this.MostarLoading(async () =>
          {
            await new Promise(resolve => setTimeout(resolve, 3000));
            this.loginForm.reset();
            await this.router.navigateByUrl('/inicio');
            await this.alertService.MostrarMensajeOk('Sesión iniciada','¡Bienvenido a la aplicación!');
          },3000);


      } catch (error:any)
      {
        this.alertService.MostrarError
        ('Error',
          error.message,
          true
        );
      }
    }else{
      mensaje = this.frmService.mensajeDeErrorEmail ?? this.frmService.mensajeDeErrorClave
      ?? 'Datas Invalidos';
      this.alertService.MostrarError
      ('Error',
        mensaje,
        true
      );
    }
  }

  public async onClickBtnRegistro()
  {
    await this.router.navigateByUrl('/registro');
  }

  onSeleccionarRol(rol:any)
  {
    let unUsuario =  null;

    if(TipoEmpleadoService.TraerUnoPorNombre(this.tipoDeEmpleados,rol) !== undefined)
    {
      unUsuario = this.TraerUnUsuarioPorTipo(rol);
    }else{
      unUsuario = this.TraerUnUsuarioPorRol(rol);
    }

    if(unUsuario)
    {
      this.loginForm.patchValue({email:unUsuario.mail,clave:unUsuario.clave});
    }
  }

  TraerUnUsuarioPorRol(rol: any): any
  {
    let unUsuario = null;

    for (let i = 0; i < this.listaDeUsuarios.length; i++)
    {
      if(this.listaDeUsuarios[i].rol === Roles[rol])
      {
        unUsuario = this.listaDeUsuarios[i];
        break;
      }
    }


    return unUsuario;
  }

  TraerUnUsuarioPorTipo(tipo: any): any
  {
    let unUsuario = null;
    let auxTipo:TipoEmpleado|undefined;
    if(tipo)
    {
      unUsuario = this.listaDeUsuarios.find((element) =>
      {
        auxTipo = TipoEmpleadoService.TraerUnoPorId(this.tipoDeEmpleados,element.tipo);

        if(auxTipo && auxTipo.nombre === tipo)
        {
          return element;
        }
      });

    }

    return unUsuario;
  }



  private async MostarLoading(callback: () => void,duracion:number)
  {
    try {
      this.renderer.setStyle(this.divContenedor?.nativeElement,'display','none');
      this.loader = true;
      this.cd.detectChanges();

      await Promise.all([
        Promise.resolve(callback()), // Acción que querés ejecutar
        new Promise(resolve => setTimeout(resolve, duracion)) // Esperar al menos `duracion`
      ]);

      // Ocultar el loading
      this.loader = false;
      this.cd.detectChanges();
      this.renderer.setStyle(this.divContenedor?.nativeElement,'display','flex');
    } catch (error)
    {
      throw new Error('Error al intentar mostrar el loading');
    }
  }

  // async loginGoogle() {
  //   await this.auth.loginWithGoogle();
  // }

}
