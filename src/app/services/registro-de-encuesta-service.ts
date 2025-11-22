import { Injectable } from '@angular/core';
import { RegistroDeEncuesta } from '../interface/registro-de-encuesta';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root'
})
export class RegistroDeEncuestaService {
  

   private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'registrodeencuesta';
      
      constructor() 
      { 
        this.supabase = SupabaseService.supabaseClient;
      }
  
      async CrearUno(idDeOrden:number,idDeEncuesta:number)
      {
        const {data,error} = await this.supabase?.from(RegistroDeEncuestaService.nombreDeLaTabla).insert([
          {
            iddeorden: idDeOrden,
            iddeencuesta: idDeEncuesta,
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
          .from(RegistroDeEncuestaService.nombreDeLaTabla)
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
        const {error} = await this.supabase?.from(RegistroDeEncuestaService.nombreDeLaTabla).delete().eq('id',id);
  
        console.log("error:",error);
        if(!error)
        {
          throw new Error('Error al eliminar el RegistroDeEncuestas');
        }
        
        return error;
      }
  
      async CrearListaDeRegistroDeEncuestass(lista:RegistroDeEncuesta[])
      {
        let estado = false;
  
        if(lista)
        {
          for (let i = 0; i < lista.length; i++) 
          {
            try 
            {
              const data = await this.CrearUno(lista[i].idDeOrden,lista[i].idDeEncuesta);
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
  
      async EliminarListaDeRegistroDeEncuestas(lista:RegistroDeEncuesta[])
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
        return this.supabase?.from(RegistroDeEncuestaService.nombreDeLaTabla).select('*');
      }
  
      TraerUnoPorIdBD(id: any)
      {
        return this.supabase?.from(RegistroDeEncuestaService.nombreDeLaTabla).select('*').eq('id',id);
      }
  
      FiltrarIdDeEncuestaBD(idDeEncuesta:number)
      {
        return this.supabase?.from(RegistroDeEncuestaService.nombreDeLaTabla).select('*').eq('iddeencuesta',idDeEncuesta);
      }
  
      public static  DeserializarUno(dataRegistroDeEncuestas:any):RegistroDeEncuesta|undefined
      {
        let unRegistroDeEncuesta:RegistroDeEncuesta|undefined;
        if(dataRegistroDeEncuestas)
        {
          
          unRegistroDeEncuesta = 
          {
            id: dataRegistroDeEncuestas.id,
            idDeEncuesta: dataRegistroDeEncuestas.iddeencuesta,
            idDeOrden: dataRegistroDeEncuestas.iddeorden,
          }
        }
  
        return unRegistroDeEncuesta;
      }
  
      public static DeserializarLista(data: any): RegistroDeEncuesta[]
      {
        let rta:RegistroDeEncuesta[] = [];
        let unRegistroDeEncuesta:RegistroDeEncuesta|undefined;
        if(data)
        {
          for (let index = 0; index < data.length; index++) 
          {
            unRegistroDeEncuesta = this.DeserializarUno(data[index]);
            rta.push(unRegistroDeEncuesta as RegistroDeEncuesta);
          }
        }
  
        return rta;
      }
  
      static TraerUnoPorId(listaDeRegistroDeEncuestass: RegistroDeEncuesta[], idDeRegistroDeEncuestas: number):RegistroDeEncuesta|undefined {
        
        let rta:RegistroDeEncuesta|undefined;
  
        if(listaDeRegistroDeEncuestass)
        {
          rta = listaDeRegistroDeEncuestass.find(RegistroDeEncuestas => RegistroDeEncuestas.id === idDeRegistroDeEncuestas);
        }
  
        return rta;
      }
  
      static FiltrarPorEncuesta(listaDeRegistroDeEncuestass: RegistroDeEncuesta[], idDeEncuesta: number):RegistroDeEncuesta[]|undefined {
        
        let rta:RegistroDeEncuesta[]|undefined;
  
        if(listaDeRegistroDeEncuestass)
        {
          rta = listaDeRegistroDeEncuestass.filter(RegistroDeEncuestas => RegistroDeEncuestas.idDeEncuesta === idDeEncuesta);
        }
  
        return rta;
      }

      static FiltrarPorOrden(listaDeRegistroDeEncuestass: RegistroDeEncuesta[], idDeOrden: number):RegistroDeEncuesta[]|undefined {
        
        let rta:RegistroDeEncuesta[]|undefined;
  
        if(listaDeRegistroDeEncuestass)
        {
          rta = listaDeRegistroDeEncuestass.filter(RegistroDeEncuestas => RegistroDeEncuestas.idDeOrden === idDeOrden);
        }
  
        return rta;
      }

      static TraerElDeMayorId(listaDeRegistrosDeEncuestas: RegistroDeEncuesta[]) 
      {
        let rta:RegistroDeEncuesta|undefined;
        let mayorId:any;
        let flag = false;

        if(listaDeRegistrosDeEncuestas)
        {
       
          listaDeRegistrosDeEncuestas.forEach(
            unRegistro => 
            {
              if(unRegistro.id > mayorId || !flag)
              {
                rta = unRegistro;
                mayorId = unRegistro.id;
                flag = true;
              }
            }
          )
        }

        return rta;
      }
      
  
}
