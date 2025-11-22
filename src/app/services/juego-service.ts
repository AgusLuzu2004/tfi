import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';

import { SupabaseService } from './supabase.service';
import { Juego } from '../interface/juego';


@Injectable({
  providedIn: 'root'
})
export class JuegoService {

  private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'juego';
          
    constructor() 
    { 
      this.supabase = SupabaseService.supabaseClient;
    }
    // export interface Juego {
    //     id: number;
    //     nombre: string;
    //     descripcion: string;
    //     fotoUrl: string;
    // }

    async CrearUno(nombre:string,descripcion:string,fotoUrl:string)
    {
      const {data,error} = await this.supabase?.from(JuegoService.nombreDeLaTabla).insert([
        {
          nombre: nombre,
          descripcion: descripcion,
          fotourl: fotoUrl,
        }
      ]);
  
      if(error)
      {
        console.log("error:",error);
        throw new Error(error.message);
      }
      
      return data;
    }
  
    async ActualizarUno(id:number,nombre:string,descripcion:string,fotoUrl:string) {
      
      const { data, error } = await this.supabase
        .from(JuegoService.nombreDeLaTabla)
        .update({
          nombre: nombre,
          descripcion: descripcion,
          fotourl: fotoUrl,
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
      const {error} = await this.supabase?.from(JuegoService.nombreDeLaTabla).delete().eq('id',id);
  
      console.log("error:",error);
      if(!error)
      {
        throw new Error('Error al eliminar el Juego');
      }
      
      return error;
    }
  
    async CrearListaDeJuegos(lista:Juego[])
    {
      let estado = false;
  
      if(lista)
      {
        for (let i = 0; i < lista.length; i++) 
        {
          try 
          {
            const data = await this.CrearUno(lista[i].nombre,lista[i].descripcion,lista[i].fotoUrl);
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
  
    async EliminarListaDeJuegos(lista:Juego[])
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
      return this.supabase?.from(JuegoService.nombreDeLaTabla).select('*');
    }

    TraerUnoPorIdBD(id: any)
    {
      return this.supabase?.from(JuegoService.nombreDeLaTabla).select('*').eq('id',id);
    }

    TraerUnoPorNombreBD(nombre: string) {
      return this.supabase
        ?.from(JuegoService.nombreDeLaTabla)
        .select('*')
        .ilike('nombre', nombre); // ilike hace la búsqueda insensible a mayúsculas/minúsculas
    }

  
  
    public static  DeserializarUno(dataJuego:any):Juego|undefined
    {
      let Juego:Juego|undefined;
      if(dataJuego)
      {
        
        Juego = 
        {
          id: dataJuego.id,
          nombre: dataJuego.nombre,
          descripcion: dataJuego.descripcion,
          fotoUrl: dataJuego.fotourl,
        }
      }
  
      return Juego;
    }

    public static DeserializarLista(data: any): Juego[]
    {
      let rta:Juego[] = [];
      let Juego:Juego|undefined;
      if(data)
      {
        for (let index = 0; index < data.length; index++) 
        {
          Juego = this.DeserializarUno(data[index]);
          rta.push(Juego as Juego);
        }
      }
  
      return rta;
    }
  
    static TraerUnoPorId(listaDeJuegos: Juego[], idDeJuego: number):Juego|undefined {
      
      let rta:Juego|undefined;
  
      if(listaDeJuegos)
      {
        rta = listaDeJuegos.find(Juego => Juego.id === idDeJuego);
      }
  
      return rta;
    }
  
}
