import { Injectable } from '@angular/core';
import { SolicitudReserva } from '../interface/solicitud-reserva';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';

import { FechaService } from './fecha.service';
import { EstadoDeSolicitudDelivery } from '../enums/estado-de-solicitud-delivery';
import { EstadoDeSolicitudReserva } from '../enums/estado-de-solicitud-reserva';

@Injectable({
  providedIn: 'root'
})
export class SolicitudReservaService 
{

  private supabase: SupabaseClient;
    private static nombreDeLaTabla = 'solicitudReserva';
          
    constructor() 
    { 
      this.supabase = SupabaseService.supabaseClient;
    }
  
    async CrearUno(idDeCliente:number,fechaDeReserva:Date,horaDeReserva:Date,fechaDeCreacion:Date = new Date(),
  estado = EstadoDeSolicitudReserva.Pendiente)
    {
      const {data,error} = await this.supabase?.from(SolicitudReservaService.nombreDeLaTabla).insert([
        {
          id_del_cliente: idDeCliente,
          fecha_de_creacion: fechaDeCreacion,
          fecha_de_reserva: fechaDeReserva,
          hora_de_reserva: horaDeReserva.toTimeString().slice(0, 8),
          estado: estado,
        }
      ]);
  
      if(error)
      {
        throw new Error(error.message);
      }
      
      return data;
    }
  
    async ActualizarUno(id:number,fecha:Date = new Date()) 
    {
      
      const { data, error } = await this.supabase
        .from(SolicitudReservaService.nombreDeLaTabla)
        .update({
          fecha: fecha,
        })
        .eq('id', id); // filtra por id
    
      if (error)
        {
          throw new Error(error.message);
        }
      return data;
    }

    async ActualizarEstadoBD(id: number | undefined, estado: EstadoDeSolicitudReserva) 
    {
      const { data, error } = await this.supabase
          .from(SolicitudReservaService.nombreDeLaTabla)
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
      const {error} = await this.supabase?.from(SolicitudReservaService.nombreDeLaTabla).delete().eq('id',id);
  
      console.log("error:",error);
      if(!error)
      {
        throw new Error('Error al eliminar el SolicitudReservas');
      }
      
      return error;
    }
  
    async CrearListaDeSolicitudReservass(lista:SolicitudReserva[])
    {
      let estado = false;
  
      if(lista)
      {
        for (let i = 0; i < lista.length; i++) 
        {
          try 
          {
            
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
  
    async EliminarListaDeSolicitudReservas(lista:SolicitudReserva[])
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
      return this.supabase?.from(SolicitudReservaService.nombreDeLaTabla).select('*');
    }
  
    TraerUnoPorIdBD(id: any)
    {
      return this.supabase?.from(SolicitudReservaService.nombreDeLaTabla).select('*').eq('id',id);
    }
  
    FiltrarIdDeUsuarioBD(idDeUsuario:number)
    {
      return this.supabase?.from(SolicitudReservaService.nombreDeLaTabla).select('*').eq('id_del_cliente',idDeUsuario);
    }

    FiltrarPorEstadoBD(estado:EstadoDeSolicitudReserva)
    {
      return this.supabase?.from(SolicitudReservaService.nombreDeLaTabla).select('*').eq('estado',estado);
    }
  
    public static DeserializarUno(dataSolicitudReservas:any):SolicitudReserva|undefined
    {
      let unSolicitudReserva:SolicitudReserva|undefined;

      if(dataSolicitudReservas)
      {
        unSolicitudReserva = 
        {
          id: dataSolicitudReservas.id, 
          idDeCliente: dataSolicitudReservas.id_del_cliente,
          fechaDeReserva: new Date(dataSolicitudReservas.fecha_de_reserva),
          fechaDeCreacion: dataSolicitudReservas.fecha_de_creacion,
          horaDeReserva: FechaService.StrConvertirDate(dataSolicitudReservas.hora_de_reserva) as Date,
          estado: dataSolicitudReservas.estado,
       
        }
      }
  
      return unSolicitudReserva;
    }
  
    public static DeserializarLista(data: any): SolicitudReserva[]
    {
      let rta:SolicitudReserva[] = [];
      let unSolicitudReserva:SolicitudReserva|undefined;
      if(data)
      {
        for (let index = 0; index < data.length; index++) 
        {
          unSolicitudReserva = this.DeserializarUno(data[index]);
          rta.push(unSolicitudReserva as SolicitudReserva);
        }
      }
  
      return rta;
    }
  
    static TraerUnoPorId(listaDeSolicitudReservass: SolicitudReserva[], idDeSolicitudReservas: number):SolicitudReserva|undefined {
      
      let rta:SolicitudReserva|undefined;
  
      if(listaDeSolicitudReservass)
      {
        rta = listaDeSolicitudReservass.find(SolicitudReservas => SolicitudReservas.id === idDeSolicitudReservas);
      }
  
      return rta;
    }
}
