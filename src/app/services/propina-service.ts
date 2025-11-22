import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { Propina } from '../interface/propina';
import { SupabaseService } from './supabase.service';
import { NivelesDeSatisfaccion } from '../enums/estado-satisfaccion';

@Injectable({
  providedIn: 'root'
})
export class PropinaService 
{
  private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'propina';
          
    constructor() 
    { 
      this.supabase = SupabaseService.supabaseClient;
    }

    async CrearUno(idDeOrden:number,id_de_satisfaccion:number)
    {
      const {data,error} = await this.supabase?.from(PropinaService.nombreDeLaTabla).insert([
        {
          id_de_orden: idDeOrden,
          id_de_satisfaccion: id_de_satisfaccion,
        }
      ]);

      if(error)
      {
        console.log("error:",error);
        throw new Error(error.message);
      }
      
      return data;
    }
  
    async ActualizarUno(id:number,idDeOrden:number,id_de_satisfaccion:number) 
    {
      
      const { data, error } = await this.supabase
        .from(PropinaService.nombreDeLaTabla)
        .update({
          id_de_orden: idDeOrden,
          id_de_satisfaccion: id_de_satisfaccion,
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
      const {error} = await this.supabase?.from(PropinaService.nombreDeLaTabla).delete().eq('id',id);

      console.log("error:",error);
      if(!error)
      {
        throw new Error('Error al eliminar el Propinas');
      }
      
      return error;
    }
  
    async CrearListaBD(lista:Propina[])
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
  
    async EliminarListaBD(lista:Propina[])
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
      return this.supabase?.from(PropinaService.nombreDeLaTabla).select('*');
    }

    TraerUnoPorIdBD(id: any)
    {
      return this.supabase?.from(PropinaService.nombreDeLaTabla).select('*').eq('id',id);
    }

    FiltrarIdDeSatisfaccionBD(id_de_satisfaccion:number)
    {
      return this.supabase?.from(PropinaService.nombreDeLaTabla).select('*').eq('id_de_satisfaccion',id_de_satisfaccion);
    }

    FiltrarIdDeOrdenBD(idDeOrden:number)
    {
      return this.supabase?.from(PropinaService.nombreDeLaTabla).select('*').eq('id_de_orden',idDeOrden);
    }

  
    public static  DeserializarUno(dataPropinas:any):Propina|undefined
    {
      let unPropina:Propina|undefined;
      if(dataPropinas)
      {
        
        unPropina = 
        {
          id: dataPropinas.id,
          idDeOrden: dataPropinas.id_de_orden,
          idDeSatisfaccion: dataPropinas.id_de_satisfaccion,
        }
      }
  
      return unPropina;
    }

    public static DeserializarLista(data: any): Propina[]
    {
      let rta:Propina[] = [];
      let unPropina:Propina|undefined;
      if(data)
      {
        for (let index = 0; index < data.length; index++) 
        {
          unPropina = this.DeserializarUno(data[index]);
          rta.push(unPropina as Propina);
        }
      }
  
      return rta;
    }
  
    static TraerUnoPorId(listaDePropinass: Propina[], idDePropinas: number):Propina|undefined {
      
      let rta:Propina|undefined;
  
      if(listaDePropinass)
      {
        rta = listaDePropinass.find(Propinas => Propinas.id === idDePropinas);
      }
  
      return rta;
    }
}
