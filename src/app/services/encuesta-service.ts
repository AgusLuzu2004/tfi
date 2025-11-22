import { Injectable } from '@angular/core';
import { Encuesta } from '../interface/encuesta';
import { SupabaseService } from './supabase.service';
import { SupabaseClient } from '@supabase/supabase-js';
import { NivelesDeSatisfaccion } from '../enums/estado-satisfaccion';

@Injectable({
  providedIn: 'root'
})
export class EncuestaService {

  private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'encuesta';
  
    constructor() 
    { 
      this.supabase = SupabaseService.supabaseClient;
    }

    async CrearUno(fecha:Date = new Date())
    {
      const {data,error} = await this.supabase?.from(EncuestaService.nombreDeLaTabla).insert([
        {
          fecha: fecha,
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
        .from(EncuestaService.nombreDeLaTabla)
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
    
    async EliminarUno(id:number)
    {
      const {error} = await this.supabase?.from(EncuestaService.nombreDeLaTabla).delete().eq('id',id);

      console.log("error:",error);
      if(!error)
      {
        throw new Error('Error al eliminar el Encuestas');
      }
      
      return error;
    }

    async CrearListaDeEncuestass(lista:Encuesta[])
    {
      let estado = false;

      if(lista)
      {
        for (let i = 0; i < lista.length; i++) 
        {
          try 
          {
            const data = await this.CrearUno(lista[i].fecha);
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

    async EliminarListaDeEncuestas(lista:Encuesta[])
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
      return this.supabase?.from(EncuestaService.nombreDeLaTabla).select('*');
    }

    TraerUnoPorIdBD(id: any)
    {
      return this.supabase?.from(EncuestaService.nombreDeLaTabla).select('*').eq('id',id);
    }

    FiltrarIdDeOrdenBD(idDeOrden:number)
    {
      return this.supabase?.from(EncuestaService.nombreDeLaTabla).select('*').eq('iddeorden',idDeOrden);
    }

    public static  DeserializarUno(dataEncuestas:any):Encuesta|undefined
    {
      let unEncuesta:Encuesta|undefined;
      if(dataEncuestas)
      {
        
        unEncuesta = 
        {
          id: dataEncuestas.id,
          fecha: new Date(dataEncuestas.fecha),
        }
      }

      return unEncuesta;
    }

    public static DeserializarLista(data: any): Encuesta[]
    {
      let rta:Encuesta[] = [];
      let unEncuesta:Encuesta|undefined;
      if(data)
      {
        for (let index = 0; index < data.length; index++) 
        {
          unEncuesta = this.DeserializarUno(data[index]);
          rta.push(unEncuesta as Encuesta);
        }
      }

      return rta;
    }

    static TraerUnoPorId(listaDeEncuestass: Encuesta[], idDeEncuestas: number):Encuesta|undefined {
      
      let rta:Encuesta|undefined;

      if(listaDeEncuestass)
      {
        rta = listaDeEncuestass.find(Encuestas => Encuestas.id === idDeEncuestas);
      }

      return rta;
    }

    static FiltrarPorFecha(listaDeEncuestass: Encuesta[], fecha: Date):Encuesta[]|undefined {
      
      let rta:Encuesta[]|undefined;

      if(listaDeEncuestass)
      {
        rta = listaDeEncuestass.filter(Encuestas => Encuestas.fecha.getTime() === fecha.getTime());
      }

      return rta;
    }
  
  
}
