import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { EstadoUsuario } from '../enums/estado-usuario';
import { Roles } from '../enums/roles';
import { StorageService } from './storage.service';
import { SupabaseService } from './supabase.service';
import { UsuarioService } from './usuario';
import { ChatRoom } from '../interface/chat-room';
import { Orden } from '../interface/orden';
import { EstadoChatRoom } from '../enums/estado-chat-room';
import { OrdenService } from './orden-service';

@Injectable({
  providedIn: 'root'
})
export class ChatRoomService {
 
  private supabase: SupabaseClient;
    private static nombreDeLaTabla = 'chatrooms';
  
    constructor(protected storage:StorageService) 
    { 
      this.supabase = SupabaseService.supabaseClient;

    }
  
    async CrearUno(fecha:Date = new Date(),estado:EstadoChatRoom = EstadoChatRoom.Activo)
    {
      const {data,error} = await this.supabase?.from(ChatRoomService.nombreDeLaTabla).insert([
        {
          fecha: fecha,
          estado: estado
        }
      ]);
      
      if(error)
      {
        throw new Error(error.message);
      }
      
      return data;
    }

    async ActualizarEstadoBD(id:number,estado:EstadoChatRoom)
    {
      const { data, error } = await this.supabase
        .from(ChatRoomService.nombreDeLaTabla)
        .update({
          estado: estado
        })
        .eq('id', id); // filtra por id
    
      if (error)
        {
          throw new Error(error.message);
        }
      return data;
    }

    async TraerUnoPorIdBD(id:number)
    {
      const {data,error} = await this.supabase?.from(ChatRoomService.nombreDeLaTabla).select('*').eq('id',id);
      
      if(error)
      {
        throw new Error(error.message);
      }
      
      return data;
    }


    async EliminarUno(id:number)
    {
      const {error} = await this.supabase?.from(ChatRoomService.nombreDeLaTabla).delete().eq('id',id);
      
      console.log("error:",error);
      if(!error)
      {
        throw new Error('Error al eliminar la sala de Chat');
      }
      
      return error;
    }

    async FiltrarPorFecha(fecha:Date)
    {
      const {data,error} = await this.supabase?.from(ChatRoomService.nombreDeLaTabla).select('*').gte('fecha',fecha);
      
      if(error)
      {
        throw new Error(error.message);
      }
      
      return data;
    }

    async TraerTodos() {
      const { data, error } = await this.supabase
        .from(ChatRoomService.nombreDeLaTabla)
        .select('*')
        .gte('fecha', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());
  
      if (error) {
        throw new Error(error.message);
      }
  
      return data;
    }

    public static DeserializarUno(data: any): ChatRoom {
      const chatRoom: ChatRoom = {
        id: data.id,
        created_at: new Date(data.fecha),
        estado: data.estado
      };
  
      return chatRoom;
    }

    public static FiltrarPorListaDeOrdenes(listaDeChatRooms: ChatRoom[], listaDeOrdenes: Orden[]):ChatRoom[]|undefined {
      
      let rta:ChatRoom[]|undefined;
  
      if(listaDeChatRooms && listaDeOrdenes)
      {
        rta = [];

        listaDeOrdenes.forEach(
          orden => 
          {
            const chatRoom = ChatRoomService.TraerUnoPorId(listaDeChatRooms,orden.idDeChatRoom);
            if(chatRoom)
            {
              rta?.push(chatRoom);
            }
          }
        );
      }
  
      return rta;
    }

    public static DeserializarLista(data: any[]): ChatRoom[] {
      let rta:ChatRoom[] = [];
      let unChatRoom:ChatRoom|undefined;
      if(data)
      {
        for (let index = 0; index < data.length; index++) 
        {
          unChatRoom = this.DeserializarUno(data[index]);
          rta.push(unChatRoom as ChatRoom);
        }
      }
      
      return rta;
    }

    public static  TraerUnoPorId(listaDeChatRooms: ChatRoom[], id: number):ChatRoom|undefined {
      
      let rta:ChatRoom|undefined;
  
      if(listaDeChatRooms)
      {
        rta = listaDeChatRooms.find(chatRoom => chatRoom.id === id);
      }
  
      return rta;
    }

    static FiltrarPorFecha(listaDeChatRooms: ChatRoom[], fecha: Date):ChatRoom[]|undefined {
      
      let rta:ChatRoom[]|undefined;
  
      if(listaDeChatRooms)
      {
        rta = listaDeChatRooms.filter(chatRoom => chatRoom.created_at.getTime() === fecha.getTime());
      }
  
      return rta;
    }

    static TraerElDeMayorId(listaDeChatRooms: ChatRoom[]):ChatRoom|undefined {
      
      let rta:ChatRoom|undefined;
      let id:number = -1;
      let flag = false;
  
      if(listaDeChatRooms)
      {
        listaDeChatRooms.forEach(chatRoom => 
          {
            if(chatRoom.id > id || !flag)
            {
              rta = chatRoom;
              flag = true;
            }
          }
        );
      }
  
      return rta;
    }

    static FiltrarPorEstado(listaDeserializada: ChatRoom[], estado: EstadoChatRoom): ChatRoom[]|undefined
    {
      let rta:ChatRoom[]|undefined = undefined;
  
      if(listaDeserializada)
      {
        rta = listaDeserializada.filter(chatRoom => chatRoom.estado === estado);
      }
  
      return rta;
    }

    
  

    


}
