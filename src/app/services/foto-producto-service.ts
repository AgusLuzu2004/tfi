import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';
import { Sector } from '../enums/sector';
import { FotoProducto } from '../interface/foto-producto';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class FotoProductoService 
{
  private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'fotoproducto';
  private path: string = StorageService.path + '/' + 'productos';
  
  constructor(private storage: StorageService)
  { 
    this.supabase = SupabaseService.supabaseClient;
  }

  async CrearUno(idDeProducto:number,fotoUrl:string)
  {
    const {data,error} = await this.supabase?.from(FotoProductoService.nombreDeLaTabla).insert([
      {
        iddeproducto: idDeProducto,
        fotourl: fotoUrl,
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
    idDeProducto:number,fotoUrl:string
  ) {
    const { data, error } = await this.supabase
      .from(FotoProductoService.nombreDeLaTabla)
      .update({
        iddeproducto: idDeProducto,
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
    const {error} = await this.supabase?.from(FotoProductoService.nombreDeLaTabla).delete().eq('id',id);

    console.log("error:",error);
    if(!error)
    {
      throw new Error('Error al eliminar el FotoProducto');
    }
    
    return error;
  }

  async CrearListaDeFotoProductosBD(lista:FotoProducto[])
  {
    let estado = false;

    if(lista)
    {
      for (let i = 0; i < lista.length; i++) 
      {
        try 
        {
          const data = await this.CrearUno(lista[i].idDeProducto,lista[i].fotoUrl);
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

  async EliminarListaDeFotoProductos(lista:FotoProducto[])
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
    return this.supabase?.from(FotoProductoService.nombreDeLaTabla).select('*');
  }

  TraerUnoPorIdBD(id: any)
  {
    return this.supabase?.from(FotoProductoService.nombreDeLaTabla).select('*').eq('id',id);
  }


  FiltrarPorIdProductoBD(idDeProducto:number)
  {
    return this.supabase?.from(FotoProductoService.nombreDeLaTabla).select('*').eq('iddeproducto',idDeProducto);
  }

  TraerListaOrdenada(columna:string)
  {
    return this.supabase?.from(FotoProductoService.nombreDeLaTabla).select('*').order(columna);
  }

  public async DeserializarUno(dataFotoProducto:any):Promise<FotoProducto|undefined>
  {
    let FotoProducto:FotoProducto|undefined;
    let img = undefined;
    if(dataFotoProducto)
    {
      img =  await this.TraerImagen(dataFotoProducto.fotourl);
      FotoProducto = 
      {
        id: dataFotoProducto.id,
        idDeProducto: dataFotoProducto.iddeproducto,
        fotoUrl: img,
      }
    }

    return FotoProducto;
  }

  public async TraerImagen(nombre:string)
  {
    const rta = await this.storage.ObtenerUnArchivo(this.path,nombre);
    return rta;
  }
  public async DeserializarLista(data: any): Promise<FotoProducto[]|undefined>
  {
    let rta:FotoProducto[] = [];
    let FotoProducto:FotoProducto|undefined;
    if(data)
    {
      for (let index = 0; index < data.length; index++) 
      {
        FotoProducto = await this.DeserializarUno(data[index]);
        rta.push(FotoProducto as FotoProducto);
      }
    }

    return rta;
  }

  static TraerUnoPorId(listaDeFotoProductos: FotoProducto[], idDeFotoProducto: number):FotoProducto|undefined {
    
    let rta:FotoProducto|undefined;

    if(listaDeFotoProductos)
    {
      rta = listaDeFotoProductos.find(FotoProducto => FotoProducto.id === idDeFotoProducto);
    }

    return rta;
  }
}
