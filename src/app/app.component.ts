import {
  AfterViewInit,
  Component,
  OnDestroy,
  OnInit,
  NgModule,
  ApplicationRef,
  NgZone,
} from '@angular/core';
import { IonApp, IonRouterOutlet, Platform } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';

import { AndroidService } from './services/android-service';
import { Camera } from '@capacitor/camera';
import { StatusBar, Style } from '@capacitor/status-bar';
import {
  briefcaseOutline,
  peopleCircleOutline,
  listOutline,
  gridOutline,
  cartOutline,
  documentsOutline,
  fastFoodOutline,
  add,
  addOutline,
  closeOutline,
  arrowBack,
  arrowBackOutline,
  chevronDownOutline,
  chevronUpOutline,
  addCircleOutline,
  layersOutline,
  statsChartOutline,
  happyOutline,
  thumbsUpOutline,
  skullOutline,
  sadOutline,
  starOutline,
  logOutOutline,
  calendarOutline,
  calendarNumberOutline,
  todayOutline,
  medkitOutline,
  arrowDownCircleOutline,
  readerOutline,
  basketOutline,
  bagOutline,
  mapOutline,
} from 'ionicons/icons';
import {
  eye,
  eyeOff,
  eyeOutline,
  eyeOffOutline,
  personCircleOutline,
  shieldCheckmarkOutline,
  peopleOutline,
  nutritionOutline,
  beerOutline,
  personOutline,
  personAddOutline,
  mailOutline,
  lockClosedOutline,
  qrCodeOutline,
  cameraOutline,
  idCardOutline,
  cardOutline,
  imageOutline,
  cubeOutline,
  documentTextOutline,
  timeOutline,
  pricetagOutline,
  gameControllerOutline,
  pricetagsOutline,
  bagAddOutline,
  clipboardOutline,
  receiptOutline,
  restaurantOutline,
  chatbubbleEllipsesOutline,
  chevronForwardOutline,
  chevronBackOutline,
  homeOutline,
} from 'ionicons/icons';
import { library, playCircle, radio, search } from 'ionicons/icons';
import { SplashScreen } from '@capacitor/splash-screen';
import {
  ActionPerformed,
  PushNotificationSchema,
  PushNotifications,
  Token,
} from '@capacitor/push-notifications';
import { NotificacionService } from './services/notificacion-service';
import { App } from '@capacitor/app';
import { AlertService } from './services/alert';
import { Capacitor } from '@capacitor/core';
import { UsuarioService } from './services/usuario';
import { Auth } from './services/auth';
import { environment } from 'src/environments/environment';
import { Roles } from './enums/roles';
import { Usuario } from './class/usuario';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent implements OnInit, OnDestroy {
  private static pathAudio = '../assets/sonidos';
  seEscuchoElSonido: boolean = false;
  private static audioSalidaNombre: string = 'salida.mp3';
  private static audioEntradaNombre: string = 'entrada.mp3';
  public static audioSonidoSalida: string =
    AppComponent.pathAudio + '/' + AppComponent.audioSalidaNombre;
  public static audioSonidoEntrada: string =
    AppComponent.pathAudio + '/' + AppComponent.audioEntradaNombre;
  private subscription: Subscription | undefined;

  constructor(
    private appRef: ApplicationRef,
    private ngZone: NgZone,
    private notificacionService: NotificacionService,
    private platform: Platform,
    private alertService: AlertService,
    private authService: Auth,
    private usuarioService: UsuarioService,
    private router: Router,
  ) {
    addIcons({
      eye,
      chevronUpOutline,
      chevronDownOutline,
      arrowBackOutline,
      happyOutline,
      thumbsUpOutline,
      skullOutline,
      sadOutline,
      chevronForwardOutline,
      chevronBackOutline,
      add,
      addCircleOutline,
      addOutline,
      receiptOutline,
      eyeOff,
      personCircleOutline,
      shieldCheckmarkOutline,
      peopleOutline,
      personAddOutline,
      nutritionOutline,
      starOutline,
      beerOutline,
      personOutline,
      layersOutline,
      mailOutline,
      lockClosedOutline,
      qrCodeOutline,
      cameraOutline,
      eyeOutline,
      mapOutline,
      bagOutline,
      idCardOutline,
      cardOutline,
      imageOutline,
      eyeOffOutline,
      cubeOutline,
      documentTextOutline,
      timeOutline,
      pricetagOutline,
      bagAddOutline, // acceso usuarios / crear producto
      clipboardOutline, // encuesta       // lista de pedidos
      restaurantOutline, // lista de mesas
      pricetagsOutline, // lista de productos
      gameControllerOutline,
      chatbubbleEllipsesOutline,
      homeOutline,
      briefcaseOutline,
      peopleCircleOutline,
      listOutline,
      gridOutline,
      documentsOutline,
      fastFoodOutline,
      closeOutline,
      statsChartOutline,
      logOutOutline,
      calendarOutline,
      calendarNumberOutline,
      todayOutline,
      medkitOutline,
      arrowDownCircleOutline,
      readerOutline,basketOutline
    });
  }

  async ngOnInit() {

    await this.platform.ready();

    await this.notificacionService.InitNotifications();

    this.subscription = this.appRef.isStable.subscribe((stable) => {
      if (stable) {
        this.ngZone.runOutsideAngular(async () => {
          await SplashScreen.hide();

          if (!this.seEscuchoElSonido) {
            await AndroidService.EmitirSonido(AppComponent.audioSonidoEntrada);
            this.seEscuchoElSonido = true;
          }
        });
      }
    });

    this.platform.ready().then(async () => {
      await App.addListener('backButton', async ({ canGoBack }) => {
        if (canGoBack && !this.router.url.startsWith('/iniciar-secion')) {
          // Si hay historial, va atrás
          window.history.back();
          
         
        } else {
          // Si no hay historial, cierra la app o muestra alerta
          const rta = await this.alertService.MostrarQuestion(
            'Salir',
            '¿Estás seguro de que quieres salir?',
            'Si',
            'Cancelar'
          );

          if (rta?.isConfirmed) {
            if (Capacitor.isNativePlatform()) {
              try {
                await AndroidService.EmitirSonido(
                  AppComponent.audioSonidoSalida
                );
                await new Promise((resolve) => setTimeout(resolve, 1500));
                // const user = await this.ObtenerUsuario();
                // if(user)
                // {
                //   await this.CerrarSesion();
                // }
              } catch (error) {}

              await App.exitApp();
            }
          }
        }
      });
    });

    if(Capacitor.isNativePlatform())
      {
        await Camera.requestPermissions({
          permissions: ['camera', 'photos'],
        });
      }
  }

  async ngOnDestroy() {
    this.subscription?.unsubscribe();
  }

  private async ObtenerUsuario() {
    let usuario;
    try {
      const user = JSON.parse(
        localStorage.getItem(environment.usuarioLocalStorageKey) as string
      );

      if (user && user.perfil === Roles.Anonimo) {
        usuario = user;
      } else {
        const dataUser = await this.authService.getSesion();
        if (!dataUser?.data?.session?.user) {
          throw new Error('Error al obtener la session del usuario');
        }
        const { data, error } = await this.usuarioService.TraerUnoPorEmailBD(
          dataUser.data.session.user.email as string
        );
        const dataUsuario = data as any[];
        usuario = (await this.usuarioService.DeserializarUno(
          dataUsuario[0]
        )) as Usuario;
      }
    } catch (error) {
      throw error;
    }

    return usuario;
  }

  private async CerrarSesion() {
    let rta = undefined;
    try {
      const error = await this.authService.signOut();
    } catch (error) {
      this.alertService.MostrarError(
        'Error al cerrar sesión',
        'No se pudo cerrar la sesión. Por favor, intente nuevamente más tarde.'
      );
    }
  }

  private static async ReprodicirSonidoEntrada(path: string) {
    try {
      await AndroidService.EmitirSonido(path);
    } catch (error: any) {
      console.log('Error al reproducir sonido de entrada:', error);
      // throw new Error("Error al reproducir sonido de entrada:");
    }
  }

  private static async ReprodicirSonidoSalida(path: string) {
    try {
      await AndroidService.EmitirSonido(path);
    } catch (error: any) {
      console.log('Error al reproducir sonido de salida:', error);
      // throw new Error("Error al reproducir sonido de salida:");
    }
  }
}
