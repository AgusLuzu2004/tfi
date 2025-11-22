import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';
import { Sector } from '../enums/sector';
import { TipoProducto } from '../interface/tipo-producto';

@Injectable({
  providedIn: 'root'
})
export class TipoProductoService {
  
 

  private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'tipoProducto';
  
    constructor() 
    { 
      this.supabase = SupabaseService.supabaseClient;
    }
  
    async CrearUno(nombre:string,sector: Sector)
    {
      const {data,error} = await this.supabase?.from(TipoProductoService.nombreDeLaTabla).insert([
        {nombre: nombre,
          sector: sector,
        }
      ]);
      
      if(error)
      {
        throw new Error(error.message);
      }
      
      return data;
    }
  
    async ActualizarUno(
      id: number,
      nombre:string,sector: Sector
    ) {
      const { data, error } = await this.supabase
        .from(TipoProductoService.nombreDeLaTabla)
        .update({
          nombre: nombre,
          sector: sector,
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
      const {error} = await this.supabase?.from(TipoProductoService.nombreDeLaTabla).delete().eq('id',id);
  
      console.log("error:",error);
      if(!error)
      {
        throw new Error('Error al eliminar el TipoProducto');
      }
      
      return error;
    }
  
    async CrearListaDeTipoProductos(lista:TipoProducto[])
    {
      let estado = false;
  
      if(lista)
      {
        for (let i = 0; i < lista.length; i++) 
        {
          try 
          {
            const data = await this.CrearUno(lista[i].nombre,lista[i].sector);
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
  
    async EliminarListaDeTipoProductos(lista:TipoProducto[])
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
      return this.supabase?.from(TipoProductoService.nombreDeLaTabla).select('*');
    }
    
    TraerUnoPorEmailBD(nombre: string) {
      return this.supabase?.from(TipoProductoService.nombreDeLaTabla).select('*').eq('nombre',nombre);
    }
  
    TraerUnoPorIdBD(id: any)
    {
      return this.supabase?.from(TipoProductoService.nombreDeLaTabla).select('*').eq('id',id);
    }
  
  
    FiltrarTipoProductosPorSector(sector:number)
    {
      return this.supabase?.from(TipoProductoService.nombreDeLaTabla).select('*').eq('sector',sector);
    }
  
    TraerListaOrdenada(columna:string)
    {
      return this.supabase?.from(TipoProductoService.nombreDeLaTabla).select('*').order(columna);
    }
  
    static DeserializarUno(dataTipoProducto:any):TipoProducto|undefined
    {
      let TipoProducto:TipoProducto|undefined;
  
      if(dataTipoProducto)
      {
        TipoProducto = 
        {
          id: dataTipoProducto.id,
          nombre: dataTipoProducto.nombre,
          sector: dataTipoProducto.sector
        }
      }
  
      return TipoProducto;
    }
    
    static DeserializarLista(data: any): TipoProducto[]
    {
      let rta:TipoProducto[] = [];
      let TipoProducto:TipoProducto|undefined;
      if(data)
      {
        for (let index = 0; index < data.length; index++) 
        {
          TipoProducto = TipoProductoService.DeserializarUno(data[index]);
          rta.push(TipoProducto as TipoProducto);
        }
      }
  
      return rta;
    }
  
    static TraerUnoPorId(listaDeTipoProductos: TipoProducto[], idDeTipoProducto: number):TipoProducto|undefined {
      
      let rta:TipoProducto|undefined;
  
      if(listaDeTipoProductos)
      {
        rta = listaDeTipoProductos.find(TipoProducto => TipoProducto.id === idDeTipoProducto);
      }
  
      return rta;
    }

    static FiltrarPorSector(listaDeTiposDeProducto: TipoProducto[], sector: Sector | undefined)
    : TipoProducto[] | undefined 
    {
      let rta:TipoProducto[]|undefined;

      if(listaDeTiposDeProducto)
      {
        rta = listaDeTiposDeProducto.filter(tipoProducto => tipoProducto.sector === sector);
      }

      return rta;
    }

    static TraerUnoPorNombre(listaDeTiposDeProducto: TipoProducto[], arg1: string): TipoProducto | undefined 
    {
      let rta:TipoProducto|undefined;

      if(listaDeTiposDeProducto)
      {
        rta = listaDeTiposDeProducto.find(tipoProducto => tipoProducto.nombre === arg1);
      }

      return rta;
    }
  
  
}
