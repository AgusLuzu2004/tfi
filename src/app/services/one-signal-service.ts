import { Injectable } from '@angular/core';
import { CapacitorHttp } from '@capacitor/core';
import * as OneSignal from '@onesignal/node-onesignal';
import { environment } from 'src/environments/environment';
import { UserOneSignal } from '../interface/user-one-signal';
import { Notificacion } from '../interface/notificacion';
import { NotificacionService } from './notificacion-service';
import { Usuario } from '../class/usuario';

@Injectable({
  providedIn: 'root'
})
export class OneSignalService 
{
  private client:OneSignal.DefaultApi|undefined;

  constructor() 
  { 
    this.client = this.ConfigurarOneSignal();
  }

  private ConfigurarOneSignal()
  {
    const configuration = OneSignal.createConfiguration({
      restApiKey:environment.oneSignalApiRest,
      
    });

    const client = new OneSignal.DefaultApi(configuration);

    return client;
  }

  private async ObtenerUnUsurio(externalId:string)
  {
    const rta = await CapacitorHttp.get({
      url: `https://api.onesignal.com/apps/${environment.oneSignalId}/users/by/external_id/${externalId}`,
      headers: {
        Authorization: `Bearer ${environment.oneSignalApiRest}`,
        accept: "application/json"
      }
    });
    return rta.data.identity;
  }

  private async ObtenerTodosLosUsuarios() {
    const rta = await CapacitorHttp.get({
      url: `https://api.onesignal.com/players?app_id=${environment.oneSignalId}`,
      headers: {
        Authorization: `Basic ${environment.oneSignalApiRest}`, // Ojo: aquí va Basic, no Bearer
        accept: "application/json"
      }
    });
  
    return rta.data.players; // te devuelve un array de usuarios/subscripciones
  }



  private async ObtenerUnSuscriptor(subsciptionId: string)
  {
      // El método getPlayer busca directamente el Player ID.
      const player = await this.client?.getAliasesBySubscription(environment.oneSignalId,subsciptionId)

      return player; // Retorna el objeto Player (suscripción)
  }

  public async TraerLista()
  {
    const lista:any[] = await this.ObtenerTodosLosUsuarios() ;
    console.log("lista:",lista);
    const respuesta:UserOneSignal[] = [];
    
    if(lista)
    {
      lista.forEach(element => {
        respuesta.push({subscriptionId:element.id,externalId:element.external_user_id});
      });
    }

   
    return respuesta;
  }

  public static TraerUnoPorExternalId(lista:UserOneSignal[],externalId:string)
  {
    let rta:UserOneSignal|undefined;

    console.log("externalId:",externalId);
    console.log("listaUsuariosOneSignal:",lista);

    if(lista)
    {
      rta = lista.find(element => element.externalId === externalId);
    }

    console.log("UsuarioOneSignal:",rta);
    return rta;
  }

  public static async EnviarNotificacionUnUsuario(usuario:UserOneSignal,notificacion:Notificacion)
  {
    const rtaNoti = await NotificacionService.EnviarNotificacion(notificacion,usuario.externalId);

    console.log("rtaNoti:",rtaNoti);
    return rtaNoti;
  }

  public static async EnviarNotificacionListaDeUsuarios(lista:UserOneSignal[],notificacion:Notificacion)
  {
    let rta = undefined;
    const rtaL: any[] = []

    if(lista && lista.length > 0)
    {
      rta = true; 

      lista.forEach(async (element) => {
        
        if(element.externalId.length > 0)
        {
          const rtaNoti = await NotificacionService.EnviarNotificacion(notificacion,element.externalId);
          rtaL.push(rtaNoti);
        }
      
      });
    }

    return rtaL;
  }

  public static FiltrarUsuariosPorListaDeUsuarios(lista:UserOneSignal[],listaDeUsuarios:Usuario[]):UserOneSignal[]
  {
    let rta:UserOneSignal[] = [];

    if(lista && listaDeUsuarios)
    {
      listaDeUsuarios.forEach(element => {
        const usuario = OneSignalService.TraerUnoPorExternalId(lista,element.externalId);
        if(usuario)
        {
          rta.push(usuario);
        }
      });
    }

    return rta;
  }
  


  
}
