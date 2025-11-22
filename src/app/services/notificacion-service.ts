import { Injectable } from '@angular/core';
import { Notificacion } from '../interface/notificacion';
import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { ActionPerformed, PushNotifications, PushNotificationSchema, Token } from '@capacitor/push-notifications';
import OneSignal, { OneSignalPlugin } from 'onesignal-cordova-plugin';
import { environment } from 'src/environments/environment';
import { Browser } from '@capacitor/browser';
import moment from 'moment-timezone';
import { Router } from '@angular/router';
import { Usuario } from '../class/usuario';
@Injectable({
  providedIn: 'root'
})
export class NotificacionService {

  constructor(private router:Router) { }

  public async InitNotifications()
  {
    const isPushNotificationAvailable = Capacitor.isPluginAvailable('PushNotifications');
    
    if(isPushNotificationAvailable)
    {
      await PushNotifications.requestPermissions().then(async (result) => {
        if (result.receive === 'granted') {
          // Register with Apple / Google to receive push via APNS/FCM
          await PushNotifications.register();
          OneSignal.initialize(environment.oneSignalId);
          OneSignal.Notifications.requestPermission(true)
          OneSignal.Notifications.addEventListener('click',
            async (e: any) => {
              const noti =  e.notification;

              if(noti.additionalData['url'])
              {
                await Browser.open({ url: noti.additionalData['url'] });
              }

              if(noti.additionalData['route'])
              {
                await this.router.navigate([noti.additionalData['route']]);
              }
            }

          )
        } else {
          // Show some error
        }
      });
    }
  }

  static async  EnviarNotificacion(notificacion: Notificacion,id:string)
  {
    const userTimezone = moment.tz.guess();
    const rta = await CapacitorHttp.post({
      url: "https://onesignal.com/api/v1/notifications",
      params:{},
      data:
      {
        app_id:environment.oneSignalId,
        // include_subscription_ids:[id],
        include_aliases: {
          external_id: [id] 
        },
        target_channel: 'push',
        headings:{'en':notificacion.titulo},
        contents:{'en':notificacion.mensaje},
        data:notificacion.data,
        android_accent_color:'8d6E63',
       
        //send_after:moment(notificacion.fecha).tz(userTimezone).
        //format('YYYY-MM-DD HH:mm:ss [GMT]ZZ'),
        // image_url:notificacion.img,
      },
      headers:
      {
        'Content-Type': 'application/json',
        'Authorization': 'Basic ' + environment.oneSignalApiRest,
      }
    });

    if(rta.status !== 200)
    {
      console.log(rta);
      throw new Error("Error al enviar notificacion");
    }

    return rta;
  }

  public static CrearUnaNotificacion(titulo: string, mensaje: string, data:any, fecha: string = moment().format('YYYY-MM-DD HH:mm:ss [GMT]Z'))
  {
    

    const noti:Notificacion = 
    {
      titulo: titulo,
      mensaje: mensaje,
      data: data,
      fecha: fecha
    }

    return noti;
  }

  public  static async CrearUnUsuario(usuario:Usuario)
  {
  //  OneSignal.User.addEmail(usuario.mail);
   const state = await OneSignal.User.getOnesignalId();
   const extId = await OneSignal.User.getExternalId();


   console.log("state: ",state);
   console.log("extId: ",extId);


  }


 
  
}


