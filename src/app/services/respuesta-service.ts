import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';
import { RespuestaDePregunta } from '../interface/respuesta-de-pregunta';
import { NivelesDeSatisfaccion } from '../enums/estado-satisfaccion';

@Injectable({
  providedIn: 'root'
})
export class RespuestaService {

  private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'respuestadepregunta';
        
  constructor() 
  { 
    this.supabase = SupabaseService.supabaseClient;
  }

  async CrearUno(idDeRegistroDeEncuesta:number,idDePregunta:number,estadoDeSatisfaccion:NivelesDeSatisfaccion)
  {
    const {data,error} = await this.supabase?.from(RespuestaService.nombreDeLaTabla).insert([
      {
        idderegistrodeencuesta: idDeRegistroDeEncuesta,
        iddepregunta: idDePregunta,
        estadodesatisfaccion: estadoDeSatisfaccion,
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
      .from(RespuestaService.nombreDeLaTabla)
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
    const {error} = await this.supabase?.from(RespuestaService.nombreDeLaTabla).delete().eq('id',id);

    console.log("error:",error);
    if(!error)
    {
      throw new Error('Error al eliminar el RespuestaDePreguntas');
    }
    
    return error;
  }

  async CrearListaDeRespuestaDePreguntass(lista:RespuestaDePregunta[])
  {
    let estado = false;

    if(lista)
    {
      for (let i = 0; i < lista.length; i++) 
      {
        try 
        {
          const data = await this.CrearUno(lista[i].idDeRegistroDeEncuesta,lista[i].idDePregunta,lista[i].estadoDeSatisfaccion);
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

  async EliminarListaDeRespuestaDePreguntas(lista:RespuestaDePregunta[])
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
    return this.supabase?.from(RespuestaService.nombreDeLaTabla).select('*');
  }

  TraerUnoPorIdBD(id: any)
  {
    return this.supabase?.from(RespuestaService.nombreDeLaTabla).select('*').eq('id',id);
  }

  FiltrarIdDeRegistroDeEncuestaBD(idDeRegistroDeEncuesta:number)
  {
    return this.supabase?.from(RespuestaService.nombreDeLaTabla).select('*').eq('idderegistrodeencuesta',idDeRegistroDeEncuesta);
  }

  public static  DeserializarUno(dataRespuestaDePreguntas:any):RespuestaDePregunta|undefined
  {
    let unRespuestaDePregunta:RespuestaDePregunta|undefined;
    if(dataRespuestaDePreguntas)
    {
      
      unRespuestaDePregunta = 
      {
        id: dataRespuestaDePreguntas.id,
        idDeRegistroDeEncuesta: dataRespuestaDePreguntas.idderegistrodeencuesta,
        idDePregunta: dataRespuestaDePreguntas.iddepregunta,
        estadoDeSatisfaccion: dataRespuestaDePreguntas.estadodesatisfaccion,
      }
    }

    return unRespuestaDePregunta;
  }

  public static DeserializarLista(data: any): RespuestaDePregunta[]
  {
    let rta:RespuestaDePregunta[] = [];
    let unRespuestaDePregunta:RespuestaDePregunta|undefined;
    if(data)
    {
      for (let index = 0; index < data.length; index++) 
      {
        unRespuestaDePregunta = this.DeserializarUno(data[index]);
        rta.push(unRespuestaDePregunta as RespuestaDePregunta);
      }
    }

    return rta;
  }

  static TraerUnoPorId(listaDeRespuestaDePreguntass: RespuestaDePregunta[], idDeRespuestaDePreguntas: number):RespuestaDePregunta|undefined {
    
    let rta:RespuestaDePregunta|undefined;

    if(listaDeRespuestaDePreguntass)
    {
      rta = listaDeRespuestaDePreguntass.find(RespuestaDePreguntas => RespuestaDePreguntas.id === idDeRespuestaDePreguntas);
    }

    return rta;
  }

  static FiltrarPorDeRegistroDeEncuesta(listaDeRespuestaDePreguntass: RespuestaDePregunta[], idDeRegistroDeEncuesta: number):RespuestaDePregunta[]|undefined {
    
    let rta:RespuestaDePregunta[]|undefined;

    if(listaDeRespuestaDePreguntass)
    {
      rta = listaDeRespuestaDePreguntass.filter(RespuestaDePreguntas => RespuestaDePreguntas.idDeRegistroDeEncuesta === idDeRegistroDeEncuesta);
    }

    return rta;
  }

  static FiltrarPorIdDePregunta(listaDeRespuestaDePreguntass: RespuestaDePregunta[], idDePregunta: number):RespuestaDePregunta[]|undefined {
    
    let rta:RespuestaDePregunta[]|undefined;

    if(listaDeRespuestaDePreguntass)
    {
      rta = listaDeRespuestaDePreguntass.filter(RespuestaDePreguntas => RespuestaDePreguntas.idDePregunta === idDePregunta);
    }

    return rta;
  }

  static FiltrarPorEstadoDeSatisfaccion(listaDeRespuestaDePreguntass: RespuestaDePregunta[], estadoDeSatisfaccion: NivelesDeSatisfaccion):RespuestaDePregunta[]|undefined {
    
    let rta:RespuestaDePregunta[]|undefined;

    if(listaDeRespuestaDePreguntass)
    {
      rta = listaDeRespuestaDePreguntass.filter(RespuestaDePreguntas => RespuestaDePreguntas.estadoDeSatisfaccion === estadoDeSatisfaccion);
    }

    return rta;
  }
  
}
