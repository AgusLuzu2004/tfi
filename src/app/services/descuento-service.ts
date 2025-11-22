import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';
import { Descuento } from '../interface/descunto';
import { Juego } from '../interface/juego';
import { JuegoService } from './juego-service';

@Injectable({
  providedIn: 'root'
})
export class DescuentoService {

  private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'descuento';


    constructor() 
    { 
      this.supabase = SupabaseService.supabaseClient;
    }

    async CrearUno(idDeOrden:number,idDeJuego:number,porcentaje:number)
    {
      const {data,error} = await this.supabase?.from(DescuentoService.nombreDeLaTabla).insert([
        {
          iddeorden: idDeOrden,
          iddejuego: idDeJuego,
          porcentaje: porcentaje,
        }
      ]);

      if(error)
      {
        throw new Error(error.message);
      }
      
      return data;
    }
  
    async ActualizarUno(id:number,idDeOrden:number,idDeJuego:number,porcentaje:number) 
    {
      
      const { data, error } = await this.supabase
        .from(DescuentoService.nombreDeLaTabla)
        .update({
          iddeorden: idDeOrden,
          iddejuego: idDeJuego,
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
      const {error} = await this.supabase?.from(DescuentoService.nombreDeLaTabla).delete().eq('id',id);

      console.log("error:",error);
      if(!error)
      {
        throw new Error('Error al eliminar el Descuentos');
      }
      
      return error;
    }
  
    async CrearListaDeDescuentoss(lista:Descuento[])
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
  
    async EliminarListaDeDescuentos(lista:Descuento[])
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
      return this.supabase?.from(DescuentoService.nombreDeLaTabla).select('*');
    }

    TraerUnoPorIdBD(id: any)
    {
      return this.supabase?.from(DescuentoService.nombreDeLaTabla).select('*').eq('id',id);
    }

    FiltrarIdDeOrdenBD(idDeOrden:number)
    {
      return this.supabase?.from(DescuentoService.nombreDeLaTabla).select('*').eq('iddeorden',idDeOrden);
    }

    FiltrarIdDeJuegoBD(idDeJuego:number)
    {
      return this.supabase?.from(DescuentoService.nombreDeLaTabla).select('*').eq('iddejuego',idDeJuego);
    }

  
    public static  DeserializarUno(dataDescuentos:any):Descuento|undefined
    {
      let unDescuento:Descuento|undefined;
      if(dataDescuentos)
      {
        
        unDescuento = 
        {
          id: dataDescuentos.id,
          idDeOrden: dataDescuentos.iddeorden,
          idDeJuego: dataDescuentos.iddejuego,
          porcentaje: dataDescuentos.porcentaje,
        }
      }
  
      return unDescuento;
    }

    public static DeserializarLista(data: any): Descuento[]
    {
      let rta:Descuento[] = [];
      let unDescuento:Descuento|undefined;
      if(data)
      {
        for (let index = 0; index < data.length; index++) 
        {
          unDescuento = this.DeserializarUno(data[index]);
          rta.push(unDescuento as Descuento);
        }
      }
  
      return rta;
    }
  
    static TraerUnoPorId(listaDeDescuentoss: Descuento[], idDeDescuentos: number):Descuento|undefined {
      
      let rta:Descuento|undefined;
  
      if(listaDeDescuentoss)
      {
        rta = listaDeDescuentoss.find(Descuentos => Descuentos.id === idDeDescuentos);
      }
  
      return rta;
    }

    static ObtenerListaDeDescuentosConJuego(listaDeDescuentos:Descuento[],listaDeJuegos:Juego[])
    {
      let rta:{juego:string,porcentaje:string}[]|undefined = undefined;

      if(listaDeDescuentos && listaDeJuegos)
      {
        rta = [];
        listaDeDescuentos.forEach(element => 
        {
          const juego = JuegoService.TraerUnoPorId(listaDeJuegos,element.idDeJuego as number) as Juego;

          if(juego)
          {
            rta?.push({juego:juego.nombre,porcentaje:this.ObtenerPorcentajeStr(element)});
          }
        });
      }

      return rta;
    }

     public static AplicarDescuentoAlImporte(importe:number,listaDeDescuentos:Descuento[])
      {
        let rta:number = importe;

        if(listaDeDescuentos)
        {
          listaDeDescuentos.forEach(element => 
          {
            rta -= (element.porcentaje * importe);
          });
        }

        return rta;
      }

    static ObtenerPorcentajeStr(descuento:Descuento)
    {
      let diccionario = [{
        porcentajeStr:"5%",
        porcentaje:0.05
      },{
        porcentajeStr:"10%",
        porcentaje:0.10
      },
      {
        porcentajeStr:"15%",
        porcentaje:0.15
      },
      {
        porcentajeStr:"20%",
        porcentaje:0.20
      }]
      let rta:string = "";

      if(descuento)
      {
        diccionario.forEach(element => 
        {
          if(element.porcentaje === descuento.porcentaje)
          {
            rta = element.porcentajeStr;
          }
        });
      }

      return rta;
    }

    
  
}
