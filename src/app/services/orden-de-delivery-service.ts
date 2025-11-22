import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';
import { OrdenDeDelivery } from '../interface/orden-de-delivery';
import { EstadoOrdenDelivery } from '../enums/estado-orden-delivery';

@Injectable({
  providedIn: 'root'
})
export class OrdenDeDeliveryService {
  
 

  private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'orden_de_delivery';

  constructor() { 
    this.supabase = SupabaseService.supabaseClient;
  }

  async CrearUno(idDeSolicitudDePedidoDeDelivery:number,idDeEmpleado:number,idDeChatRoom:number
    ,estado = EstadoOrdenDelivery.EnProceso)
  {
    const {data,error} = await this.supabase?.from(OrdenDeDeliveryService.nombreDeLaTabla).insert([
      {id_del_solicitud_de_pedido_de_delivery: idDeSolicitudDePedidoDeDelivery,
        id_del_empleado: idDeEmpleado,
        id_del_chat_room: idDeChatRoom,
        estado: estado,
      }
    ]);

    if(error)
    {
      throw new Error(error.message);
    }
    
    return data;
  }

  async ActualizarUno(id:number,idDeSolicitudDePedidoDeDelivery:number,idDeEmpleado:number,fecha:Date = new Date(),
    estado = 0) {
  
    const { data, error } = await this.supabase
      .from(OrdenDeDeliveryService.nombreDeLaTabla)
      .update({
        id_del_solicitud_de_pedido_de_delivery: idDeSolicitudDePedidoDeDelivery,
        id_del_empleado: idDeEmpleado,
        fecha: fecha,
        estado: estado,
      })
      .eq('id', id); // filtra por id
  
    if (error)
      {
        throw new Error(error.message);
      }
    return data;
  }

  async ActualizarEstadoBD(id: number | undefined, estado: number) 
  {
    const { data, error } = await this.supabase
      .from(OrdenDeDeliveryService.nombreDeLaTabla)
      .update({
        estado: estado,
      })
      .eq('id', id);
  
    if (error)
      {
        throw new Error(error.message);
      }
    return data;
  }

  async EliminarUno(id:number)
  {
    const {error} = await this.supabase?.from(OrdenDeDeliveryService.nombreDeLaTabla).delete().eq('id',id);

    console.log("error:",error);
    if(!error)
    {
      throw new Error('Error al eliminar el OrdenDeDelivery');
    }
    
    return error;
  }

  async CrearListaDeOrdenDeDelivery(lista:OrdenDeDelivery[])
  {
    let estado = false;

    if(lista)
    {
      for (let i = 0; i < lista.length; i++) 
      {
        try 
        {
          const data = await this.CrearUno(lista[i].idDeSolicitudDePedidoDeDelivery,
            lista[i].idDeEmpleado,lista[i].idDeChatRoom,lista[i].estado);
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

  async EliminarListaDeOrdenDeDelivery(lista:OrdenDeDelivery[])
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


  TraerOrdenDeDeliveryPorIdDeSolicitudBD(idDeSolicitud: number): { data: any; error: any; } | PromiseLike<{ data: any; error: any; }> 
  {
    return this.supabase?.from(OrdenDeDeliveryService.nombreDeLaTabla).select('*').eq('id_del_solicitud_de_pedido_de_delivery',idDeSolicitud);
  }

  FiltrarPorEstadoBD(estado:number)
  {
    return this.supabase?.from(OrdenDeDeliveryService.nombreDeLaTabla).select('*').eq('estado',estado);
  }


  static DeserializarUno(data: any):OrdenDeDelivery | undefined 
  {
    let rta:OrdenDeDelivery|undefined;
    rta = 
    {
      id: data.id,
      idDeSolicitudDePedidoDeDelivery: data.id_del_solicitud_de_pedido_de_delivery,
      idDeEmpleado: data.id_del_empleado,
      idDeChatRoom: data.id_del_chat_room,
      estado: data.estado
    }

    return rta;
  }

  static DeserializarLista(data: any):OrdenDeDelivery[]
  {
    let rta:OrdenDeDelivery[] = [];
    let OrdenDeDelivery:OrdenDeDelivery|undefined;
    if(data)
    {
      for (let index = 0; index < data.length; index++) 
      {
        OrdenDeDelivery = OrdenDeDeliveryService.DeserializarUno(data[index]);
        rta.push(OrdenDeDelivery as OrdenDeDelivery);
      }
    }
    return rta;
  }

  static FiltrarPorEstado(listaDeserializada: OrdenDeDelivery[], estado: EstadoOrdenDelivery) 
  {
    let rta:OrdenDeDelivery[] = [];

    if(listaDeserializada)
    {
      rta = listaDeserializada.filter(OrdenDeDelivery => OrdenDeDelivery.estado === estado);
    }

    return rta;
  }

  static TraerUnoPorId(listaDeOrdenes: OrdenDeDelivery[], id: any):  OrdenDeDelivery | undefined
  {
    let rta: OrdenDeDelivery | undefined;
    if(listaDeOrdenes)
    {
      rta = listaDeOrdenes.find(OrdenDeDelivery => OrdenDeDelivery.id === id);
    }

    return rta;
  }

  
  

  get tablaNombre()
  {
    return OrdenDeDeliveryService.nombreDeLaTabla;
  }


  
  
}
