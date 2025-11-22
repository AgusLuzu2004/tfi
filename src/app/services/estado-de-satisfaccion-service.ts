import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';
import { IEstadoDeSatisfaccion } from '../interface/estado-de-satisfaccion';

@Injectable({
  providedIn: 'root'
})
export class IEstadoDeSatisfaccionService 
{
    
    private supabase: SupabaseClient;
    private static nombreDeLaTabla = 'estadoDeSatisfaccion';
    
    constructor() 
    { 
      this.supabase = SupabaseService.supabaseClient;
    }
  
    async CrearUno(nombre:string,idDelQr:number,porcentaje:number)
    {
      const {data,error} = await this.supabase?.from(IEstadoDeSatisfaccionService.nombreDeLaTabla).insert([
        {
          nombre: nombre,
          id_de_qr: idDelQr,
          porcentaje: porcentaje,
        }
      ]);
  
      if(error)
      {
        throw new Error(error.message);
      }
      
      return data;
    }
  
    async ActualizarUno(id:number,nombre:string,idDelQr:number,porcentaje:number)
     {
      const { data, error } = await this.supabase
        .from(IEstadoDeSatisfaccionService.nombreDeLaTabla)
        .update({
          nombre: nombre,
          idDelQr: idDelQr,
          porcentaje: porcentaje,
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
      const {error} = await this.supabase?.from(IEstadoDeSatisfaccionService.nombreDeLaTabla).delete().eq('id',id);
  
      console.log("error:",error);
      if(!error)
      {
        throw new Error('Error al eliminar el IEstadoDeSatisfaccion');
      }
      
      return error;
    }

   
  
    async CrearListaDeIEstadoDeSatisfaccions(lista:IEstadoDeSatisfaccion[])
    {
      let estado = false;
  
      if(lista)
      {
        for (let i = 0; i < lista.length; i++) 
        {
          try 
          {
            const data = await this.CrearUno(lista[i].nombre,
              lista[i].idDelQr,
              lista[i].porcentaje
            );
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
  
    async EliminarListaDeIEstadoDeSatisfaccions(lista:IEstadoDeSatisfaccion[])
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
      return this.supabase?.from(IEstadoDeSatisfaccionService.nombreDeLaTabla).select('*');
    }
  
    TraerUnoPorIdBD(id: any)
    {
      return this.supabase?.from(IEstadoDeSatisfaccionService.nombreDeLaTabla).select('*').eq('id',id);
    }
  
    TraerListaOrdenada(columna:string)
    {
      return this.supabase?.from(IEstadoDeSatisfaccionService.nombreDeLaTabla).select('*').order(columna);
    }

    TraerUnoPorIdDeQrBD(qr: number): { data: any; error: any; } | PromiseLike<{ data: any; error: any; }> 
    {
      console.log("qr:",qr);
      return this.supabase?.from(IEstadoDeSatisfaccionService.nombreDeLaTabla).select('*').eq('id_de_qr',qr);
    }
  
    static DeserializarUno(dataIEstadoDeSatisfaccion:any):IEstadoDeSatisfaccion|undefined
    {
      let IEstadoDeSatisfaccion:IEstadoDeSatisfaccion|undefined;
  
      if(dataIEstadoDeSatisfaccion)
      {
        IEstadoDeSatisfaccion = 
        {
          id: dataIEstadoDeSatisfaccion.id,
          nombre: dataIEstadoDeSatisfaccion.nombre,
          idDelQr: dataIEstadoDeSatisfaccion.idDelQr,
          porcentaje: dataIEstadoDeSatisfaccion.porcentaje
        }
      }
  
      return IEstadoDeSatisfaccion;
    }
    
    static DeserializarLista(data: any): IEstadoDeSatisfaccion[]
    {
      let rta:IEstadoDeSatisfaccion[] = [];
      let IEstadoDeSatisfaccion:IEstadoDeSatisfaccion|undefined;
      if(data)
      {
        for (let index = 0; index < data.length; index++) 
        {
          IEstadoDeSatisfaccion = IEstadoDeSatisfaccionService.DeserializarUno(data[index]);
          rta.push(IEstadoDeSatisfaccion as IEstadoDeSatisfaccion);
        }
      }
  
      return rta;
    }
  
    static TraerUnoPorId(listaDeIEstadoDeSatisfaccions: IEstadoDeSatisfaccion[], idDeIEstadoDeSatisfaccion: number):IEstadoDeSatisfaccion|undefined {
      
      let rta:IEstadoDeSatisfaccion|undefined;
  
      if(listaDeIEstadoDeSatisfaccions)
      {
        rta = listaDeIEstadoDeSatisfaccions.find(IEstadoDeSatisfaccion => IEstadoDeSatisfaccion.id === idDeIEstadoDeSatisfaccion);
      }
  
      return rta;
    }
  
    static TraerUnoPorNombre(listaDeIEstadoDeSatisfaccions: IEstadoDeSatisfaccion[], nombre:string):IEstadoDeSatisfaccion|undefined {
      
      let rta:IEstadoDeSatisfaccion|undefined;
  
      if(listaDeIEstadoDeSatisfaccions)
      {
        rta = listaDeIEstadoDeSatisfaccions.find(IEstadoDeSatisfaccion => IEstadoDeSatisfaccion.nombre.toLowerCase() === nombre.toLowerCase());
      }
  
      return rta;
    }  
}
