import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { StorageService } from './storage.service';
import { SupabaseService } from './supabase.service';
import { Mensaje } from '../interface/mensaje';
import { MensajeChat } from '../interface/mensaje-chat';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'mensajeschat';
    
      constructor(protected storage:StorageService) 
      { 
        this.supabase = SupabaseService.supabaseClient;
  
      }
    
      async CrearUno(idDeUsuario:number, idDeChatroom:number, mensaje:string,fecha:Date = new Date())
      
      {
        const {data,error} = await this.supabase?.from(ChatService.nombreDeLaTabla).insert([
          {idusuario: idDeUsuario,
            idchatroom: idDeChatroom,
            mensaje: mensaje,
            fecha: fecha
          }
        ]);
        
        if(error)
        {
          throw new Error(error.message);
        }
        
        return data;
      }

      async FiltrarPorIdDeChatroom(idDeChatroom:number)
      {
        const {data,error} = await this.supabase?.from(ChatService.nombreDeLaTabla).select('*').eq('idchatroom',idDeChatroom);
        
        if(error)
        {
          throw new Error(error.message);
        }
        
        return data;
      }

      async FiltrarPorIdUsuario(idDeUsuario:number)
      {
        const {data,error} = await this.supabase?.from(ChatService.nombreDeLaTabla).select('*').eq('idusuario',idDeUsuario);
        
        if(error)
        {
          throw new Error(error.message);
        }
        
        return data;
      }

      async FiltrarPorFecha(fecha:Date)
      {
        const {data,error} = await this.supabase?.from(ChatService.nombreDeLaTabla).select('*').gte('fecha',fecha);
        
        if(error)
        {
          throw new Error(error.message);
        }
        
        return data;
      }

      async TraerTodosPorIdDeChatroom(idDeChatroom:number) {
        const {data, error} = await this.supabase
          .from(ChatService.nombreDeLaTabla)
          .select('*')
          .eq('idchatroom', idDeChatroom)
          .gte('fecha', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());
        
        if (error) {
          throw new Error(error.message);
        }
        
        return data;
      }

      public static DeserializarMensaje(data: any): MensajeChat {
        const mensaje: MensajeChat = {
          id: data.id,
          idUsuario: data.idusuario,
          idDeChatRoom: data.idchatroom,
          mensaje: data.mensaje,
          fecha: data.created_at
        };
        
        return mensaje;
      }

      public static DeserializarLista(data: any): MensajeChat[] {
        let rta:MensajeChat[] = [];
        let unMensaje:MensajeChat|undefined;
        if(data)
        {
          for (let index = 0; index < data.length; index++) 
          {
            unMensaje = this.DeserializarMensaje(data[index]);
            rta.push(unMensaje as MensajeChat);
          }
        }
        
        return rta;
      }

      public static  TraerMensajePorId(listaDeMensajes: MensajeChat[], id: number):MensajeChat|undefined {
        
        let rta:MensajeChat|undefined;
    
        if(listaDeMensajes)
        {
          rta = listaDeMensajes.find(mensaje => mensaje.id === id);
        }
    
        return rta;
      }

      static FiltrarPorFecha(listaDeMensajes: MensajeChat[], fecha: Date):MensajeChat[]|undefined {
        
        let rta:MensajeChat[]|undefined;
    
        if(listaDeMensajes)
        {
          rta = listaDeMensajes.filter(mensaje => mensaje.fecha.getTime() === fecha.getTime());
        }
    
        return rta;
      }

      
}
