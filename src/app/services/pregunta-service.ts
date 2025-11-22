import { Injectable } from '@angular/core';
import { Pregunta } from '../interface/pregunta';
import { SupabaseService } from './supabase.service';
import { SupabaseClient } from '@supabase/supabase-js';

@Injectable({
  providedIn: 'root'
})
export class PreguntaService {
  
  private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'pregunta';
    
      constructor() 
      { 
        this.supabase = SupabaseService.supabaseClient;
      }
  
      async CrearUno(idDeEncuesta:number,pregunta:string)
      {
        const {data,error} = await this.supabase?.from(PreguntaService.nombreDeLaTabla).insert([
          {
            idDeEncuesta: idDeEncuesta,
            pregunta: pregunta,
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
          .from(PreguntaService.nombreDeLaTabla)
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
        const {error} = await this.supabase?.from(PreguntaService.nombreDeLaTabla).delete().eq('id',id);
  
        console.log("error:",error);
        if(!error)
        {
          throw new Error('Error al eliminar el Preguntas');
        }
        
        return error;
      }
  
      async CrearListaDePreguntass(lista:Pregunta[])
      {
        let estado = false;
  
        if(lista)
        {
          for (let i = 0; i < lista.length; i++) 
          {
            try 
            {
              const data = await this.CrearUno(lista[i].idDeEncuesta,lista[i].pregunta);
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
  
      async EliminarListaDePreguntas(lista:Pregunta[])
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
        return this.supabase?.from(PreguntaService.nombreDeLaTabla).select('*');
      }
  
      TraerUnoPorIdBD(id: any)
      {
        return this.supabase?.from(PreguntaService.nombreDeLaTabla).select('*').eq('id',id);
      }
  
      FiltrarIdDeEncuestaBD(idDeEncuesta:number)
      {
        return this.supabase?.from(PreguntaService.nombreDeLaTabla).select('*').eq('iddeencuesta',idDeEncuesta);
      }
  
      public static  DeserializarUno(dataPreguntas:any):Pregunta|undefined
      {
        let unPregunta:Pregunta|undefined;
        if(dataPreguntas)
        {
          
          unPregunta = 
          {
            id: dataPreguntas.id,
            idDeEncuesta: dataPreguntas.iddeencuesta,
            pregunta: dataPreguntas.pregunta,
            titulo: dataPreguntas.titulo,
          }
        }
  
        return unPregunta;
      }
  
      public static DeserializarLista(data: any): Pregunta[]
      {
        let rta:Pregunta[] = [];
        let unPregunta:Pregunta|undefined;
        if(data)
        {
          for (let index = 0; index < data.length; index++) 
          {
            unPregunta = this.DeserializarUno(data[index]);
            rta.push(unPregunta as Pregunta);
          }
        }
  
        return rta;
      }
  
      static TraerUnoPorId(listaDePreguntass: Pregunta[], idDePreguntas: number):Pregunta|undefined {
        
        let rta:Pregunta|undefined;
  
        if(listaDePreguntass)
        {
          rta = listaDePreguntass.find(Preguntas => Preguntas.id === idDePreguntas);
        }
  
        return rta;
      }
  
      static FiltrarPorEncuesta(listaDePreguntass: Pregunta[], idDeEncuesta: number):Pregunta[]|undefined {
        
        let rta:Pregunta[]|undefined;
  
        if(listaDePreguntass)
        {
          rta = listaDePreguntass.filter(Preguntas => Preguntas.idDeEncuesta === idDeEncuesta);
        }
  
        return rta;
      }
    
}
