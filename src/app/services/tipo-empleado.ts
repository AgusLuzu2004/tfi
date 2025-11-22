import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { TipoEmpleado } from '../interface/tipo-empleado';
import { StorageService } from './storage.service';
import { SupabaseService } from './supabase.service';
import { Sector } from '../enums/sector';

@Injectable({
  providedIn: 'root'
})
export class TipoEmpleadoService {


  private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'tipoEmpleado';
  
  constructor() 
  { 
    this.supabase = SupabaseService.supabaseClient;
  }

  async CrearUno(nombre:string,sector: Sector)
  {
    const {data,error} = await this.supabase?.from(TipoEmpleadoService.nombreDeLaTabla).insert([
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
      .from(TipoEmpleadoService.nombreDeLaTabla)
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
    const {error} = await this.supabase?.from(TipoEmpleadoService.nombreDeLaTabla).delete().eq('id',id);

    console.log("error:",error);
    if(!error)
    {
      throw new Error('Error al eliminar el TipoEmpleado');
    }
    
    return error;
  }

  async CrearListaDeTipoEmpleados(lista:TipoEmpleado[])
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

  async EliminarListaDeTipoEmpleados(lista:TipoEmpleado[])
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
    return this.supabase?.from(TipoEmpleadoService.nombreDeLaTabla).select('*');
  }

  TraerUnoPorIdBD(id: any)
  {
    return this.supabase?.from(TipoEmpleadoService.nombreDeLaTabla).select('*').eq('id',id);
  }


  FiltrarTipoDeEmpleadoPorSector(sector:number)
  {
    return this.supabase?.from(TipoEmpleadoService.nombreDeLaTabla).select('*').eq('sector',sector);
  }

  TraerUnoPorNombreBD(nombre: string) {
    return this.supabase
      ?.from(TipoEmpleadoService.nombreDeLaTabla)
      .select('*')
      .ilike('nombre',nombre);
  }

  TraerListaOrdenada(columna:string)
  {
    return this.supabase?.from(TipoEmpleadoService.nombreDeLaTabla).select('*').order(columna);
  }

  static DeserializarUno(dataTipoEmpleado:any):TipoEmpleado|undefined
  {
    let TipoEmpleado:TipoEmpleado|undefined;

    if(dataTipoEmpleado)
    {
      TipoEmpleado = 
      {
        id: dataTipoEmpleado.id,
        nombre: dataTipoEmpleado.nombre,
        sector: dataTipoEmpleado.sector
      }
    }

    return TipoEmpleado;
  }
  
  static DeserializarLista(data: any): TipoEmpleado[]
  {
    let rta:TipoEmpleado[] = [];
    let TipoEmpleado:TipoEmpleado|undefined;
    if(data)
    {
      for (let index = 0; index < data.length; index++) 
      {
        TipoEmpleado = TipoEmpleadoService.DeserializarUno(data[index]);
        rta.push(TipoEmpleado as TipoEmpleado);
      }
    }

    return rta;
  }

  static TraerUnoPorId(listaDeTipoEmpleados: TipoEmpleado[], idDeTipoEmpleado: number):TipoEmpleado|undefined {
    
    let rta:TipoEmpleado|undefined;

    if(listaDeTipoEmpleados)
    {
      rta = listaDeTipoEmpleados.find(TipoEmpleado => TipoEmpleado.id === idDeTipoEmpleado);
    }

    return rta;
  }

  static TraerUnoPorNombre(listaDeTipoEmpleados: TipoEmpleado[], nombre:string):TipoEmpleado|undefined {
    
    let rta:TipoEmpleado|undefined;

    if(listaDeTipoEmpleados)
    {
      rta = listaDeTipoEmpleados.find(TipoEmpleado => TipoEmpleado.nombre.toLowerCase() === nombre.toLowerCase());
    }

    return rta;
  }

  
  
}
