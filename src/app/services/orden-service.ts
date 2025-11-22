import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';
import { StorageService } from './storage.service';
import { Orden } from '../interface/orden';
import { EstadoOrden } from '../enums/estado-orden';
import { ChatRoom } from '../interface/chat-room';
import { ChatRoomService } from './chat-room-service';



@Injectable({
  providedIn: 'root'
})
export class OrdenService {

  private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'orden';
      
    constructor() 
    { 
      this.supabase = SupabaseService.supabaseClient;
    }

    async CrearUno(idDeMesa:number,idDeCliente:number,idDeEmpleado:number,
      idchatroom:number|null = null,fecha:Date = new Date(),estado:EstadoOrden = EstadoOrden.Pendiente)
    {
      const {data,error} = await this.supabase?.from(OrdenService.nombreDeLaTabla).insert([
        {
          iddemesa: idDeMesa,
          iddecliente : idDeCliente,
          iddeempleado: idDeEmpleado,
          iddechatroom: idchatroom,
          fecha: fecha,
          estado: estado
        }
      ]);
  
      if(error)
      {
        console.log("error:",error);
        throw new Error(error.message);
      }
      
      return data;
    }
  
    async ActualizarUno(id:number,idDeMesa:number,idDeCliente:number,idDeEmpleado:number,idDeChatRoom:number|null = null,fecha:Date = new Date(),estado:EstadoOrden = EstadoOrden.Pendiente) {
      
      const { data, error } = await this.supabase
        .from(OrdenService.nombreDeLaTabla)
        .update({
          iddemesa: idDeMesa,
          iddecliente : idDeCliente,
          iddeempleado: idDeEmpleado,
          iddechatroom: idDeChatRoom,
          fecha: fecha,
          estado: estado
        })
        .eq('id', id); // filtra por id
    
      if (error)
        {
          throw new Error(error.message);
        }
      return data;
    }

    async ActualizarEstadoBD(id:number,estado:EstadoOrden)
    {
      const { data, error } = await this.supabase
        .from(OrdenService.nombreDeLaTabla)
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
  
    async EliminarUno(id:number)
    {
      const {error} = await this.supabase?.from(OrdenService.nombreDeLaTabla).delete().eq('id',id);
  
      console.log("error:",error);
      if(!error)
      {
        throw new Error('Error al eliminar el Orden');
      }
      
      return error;
    }
  
    async CrearListaDeOrdens(lista:Orden[])
    {
      let estado = false;
  
      if(lista)
      {
        for (let i = 0; i < lista.length; i++) 
        {
          try 
          {
            // const data = await this.CrearUno(lista[i].nombre,lista[i].sector);
              estado = true;
          } catch (error:any) 
          {
            estado = false;
            throw new Error(error?.message);
          }
        }
      }
      
      return estado;
    }
  
    async EliminarListaDeOrdens(lista:Orden[])
      {
      let estado = false;
  
      if(lista)
      {
        for (let i = 0; i < lista.length; i++) 
        {
          try 
          {
            const data = await this.EliminarUno(lista[i].id);
            estado = true;
          } catch (error:any) 
          {
            estado = false;
            throw new Error(error?.message);
          }
        }
      }
    
      return estado;
    }
    
    
    TraerLista() 
    {
      return this.supabase?.from(OrdenService.nombreDeLaTabla).select('*');
    }

    TraerUnoPorIdBD(id: any)
    {
      return this.supabase?.from(OrdenService.nombreDeLaTabla).select('*').eq('id',id);
    }

    

    FiltrarEstadoBD(estado:number)
    {
      return this.supabase?.from(OrdenService.nombreDeLaTabla).select('*').eq('estado',estado);
    }

    FiltrarIdDeMesaBD(idDeMesa:number)
    {
      return this.supabase?.from(OrdenService.nombreDeLaTabla).select('*').eq('iddemesa',idDeMesa);
    }

    FiltrarIdDeChatRoomBD(idDeChatRoom:number)
    {
      return this.supabase?.from(OrdenService.nombreDeLaTabla).select('*').eq('iddechatroom',idDeChatRoom);
    }

    FiltrarIdDelClienteBD(idDelCliente:number)
    {
      return this.supabase?.from(OrdenService.nombreDeLaTabla).select('*').eq('iddecliente',idDelCliente);
    }

    FiltrarIdDelEmpleadoBD(idDelEmpleado:number)
    {
      return this.supabase?.from(OrdenService.nombreDeLaTabla).select('*').eq('iddeempleado',idDelEmpleado);
    }

    FiltrarIdDelDeChatRoomBD(idDeChatRoom:number)
    {
      return this.supabase?.from(OrdenService.nombreDeLaTabla).select('*').eq('iddechatroom',idDeChatRoom);
    }
  
    TraerListaOrdenada(columna:string)
    {
      return this.supabase?.from(OrdenService.nombreDeLaTabla).select('*').order(columna);
    }
  
    public static  DeserializarUno(dataOrden:any):Orden|undefined
    {
      let Orden:Orden|undefined;
      if(dataOrden)
      {
        
        Orden = 
        {
          id: dataOrden.id,
          idDeMesa: dataOrden.iddemesa,
          idDeChatRoom: dataOrden.iddechatroom,
          idDeCliente: dataOrden.iddecliente,
          idDeEmpleado: dataOrden.iddeempleado,
          fecha: new Date(dataOrden.fecha),
          estado: dataOrden.estado
        }
      }
  
      return Orden;
    }

    public static DeserializarLista(data: any): Orden[]
    {
      let rta:Orden[] = [];
      let Orden:Orden|undefined;
      if(data)
      {
        for (let index = 0; index < data.length; index++) 
        {
          Orden = this.DeserializarUno(data[index]);
          rta.push(Orden as Orden);
        }
      }
  
      return rta;
    }
  
    static TraerUnoPorId(listaDeOrdens: Orden[], idDeOrden: number):Orden|undefined {
      
      let rta:Orden|undefined;
  
      if(listaDeOrdens)
      {
        rta = listaDeOrdens.find(Orden => Orden.id === idDeOrden);
      }
  
      return rta;
    }

    static FiltrarPorMesa(listaDeOrdens: Orden[], idDeMesa: number):Orden[]|undefined {
      
      let rta:Orden[]|undefined;
  
      if(listaDeOrdens)
      {
        rta = listaDeOrdens.filter(Orden => Orden.idDeMesa === idDeMesa);
      }
  
      return rta;
    }

    static FiltrarPorEmpleado(listaDeOrdens: Orden[], idDeEmpleado: number):Orden[]|undefined {
      
      let rta:Orden[]|undefined;
  
      if(listaDeOrdens)
      {
        rta = listaDeOrdens.filter(Orden => Orden.idDeEmpleado === idDeEmpleado);
      }
  
      return rta;
    }

    static FiltrarPorCliente(listaDeOrdens: Orden[], idDeCliente: number):Orden[]|undefined {
      
      let rta:Orden[]|undefined;
  
      if(listaDeOrdens)
      {
        rta = listaDeOrdens.filter(Orden => Orden.idDeCliente === idDeCliente);
      }
  
      return rta;
    }

    static FiltrarPorEstado(listaDeOrdens: Orden[], estado: EstadoOrden): Orden[]|undefined 
    {
      let rta:Orden[]|undefined = undefined;
  
      if(listaDeOrdens)
      {
        rta = listaDeOrdens.filter(Orden => Orden.estado === estado);
      }
  
      return rta;
    }

    static TraerOrdenActiva(listaDeOrdenes: Orden[]):Orden|undefined
    {
      let rta:Orden|undefined = undefined;

      if(listaDeOrdenes)
      {
        listaDeOrdenes.forEach(element => 
        {
          if(element.estado !== EstadoOrden.Completado 
          && element.estado !== EstadoOrden.Cancelado)
          {
            rta = element;
          }
        });
      }

      return rta;
    }

    static TraerOrdenesActiva(lista:Orden[]):Orden[]|undefined
    {
      let rta:Orden[]|undefined = [];

      if(lista && lista.length > 0)
      {
        rta = [];
        lista.forEach(element => 
        {
          if(element.estado !== EstadoOrden.Completado 
          && element.estado !== EstadoOrden.Cancelado)
          {
            rta?.push(element);
          }
        });
      }

      return rta;
    }

    static TraerUnoPorIdDeChatRoom(listaDeOrdenes: Orden[], idDeChatRoom: number):Orden|undefined {
      
      let rta:Orden|undefined;
  
      if(listaDeOrdenes)
      {
        rta = listaDeOrdenes.find(orden => orden.idDeChatRoom === idDeChatRoom);
      }
  
      return rta;
    }


    static ObtenerListaDeChatRooms(listaDeOrdenes: Orden[], listaDeChatRooms: ChatRoom[]):ChatRoom[]|undefined {
      
      let rta:ChatRoom[]|undefined;
  
      if(listaDeOrdenes)
      {
        listaDeOrdenes.forEach(
          element => 
          {
           const chatRoom = ChatRoomService.TraerUnoPorId(listaDeChatRooms,element.idDeChatRoom);
           if(chatRoom)
           {
             rta?.push(chatRoom);
           }
          }
        )
      }
  
      return rta;
    }


  
}
