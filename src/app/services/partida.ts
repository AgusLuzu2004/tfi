import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';
import { Partida } from '../interface/partida';
import { EstadoJuego } from '../enums/estado-juego';

@Injectable({
  providedIn: 'root'
})
export class PartidaService 
{
    private supabase: SupabaseClient;
    private static nombreDeLaTabla = 'partida';
    private part:Partida|undefined;
        
    constructor() 
    { 
      this.supabase = SupabaseService.supabaseClient;
    }

    async CrearUno(iddeorden:number,idDeJuego:number, estado:EstadoJuego,fecha:Date = new Date())
    {
      const {data,error} = await this.supabase?.from(PartidaService.nombreDeLaTabla).insert([
        {
          iddeorden: iddeorden,
          iddejuego : idDeJuego,
          estado: estado,
          fecha: fecha,
        }
      ]);
  
      if(error)
      {
        console.log("error:",error);
        throw new Error(error.message);
      }
      
      return data;
    }
  
    async ActualizarUno(id:number,idDePartida:number,idDeJuego:number, estado:EstadoJuego,fecha:Date = new Date()) {
      
      const { data, error } = await this.supabase
        .from(PartidaService.nombreDeLaTabla)
        .update({
          iddePartida: idDePartida,
          iddejuego : idDeJuego,
          estado: estado,
          fecha: fecha,
        })
        .eq('id', id); // filtra por id
    
      if (error)
        {
          throw new Error(error.message);
        }
      return data;
    }

    async ActualizarEstadoBD(id:number,estado:EstadoJuego)
    {
      const { data, error } = await this.supabase
        .from(PartidaService.nombreDeLaTabla)
        .update({
          estado: estado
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
      const {error} = await this.supabase?.from(PartidaService.nombreDeLaTabla).delete().eq('id',id);
  
      console.log("error:",error);
      if(!error)
      {
        throw new Error('Error al eliminar el Partida');
      }
      
      return error;
    }
  
    async CrearListaDePartidas(lista:Partida[])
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
  
    async EliminarListaDePartidas(lista:Partida[])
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
      return this.supabase?.from(PartidaService.nombreDeLaTabla).select('*');
    }

    TraerUnoPorIdBD(id: any)
    {
      return this.supabase?.from(PartidaService.nombreDeLaTabla).select('*').eq('id',id);
    }

    FiltrarEstadoBD(estado:number)
    {
      return this.supabase?.from(PartidaService.nombreDeLaTabla).select('*').eq('estado',estado);
    }

    FiltrarIdDeOrdenBD(iddeorden:number)
    {
      return this.supabase?.from(PartidaService.nombreDeLaTabla).select('*').eq('iddeorden',iddeorden);
    }

    FiltrarIdDeJuegoBD(idDeJuego:number)
    {
      return this.supabase?.from(PartidaService.nombreDeLaTabla).select('*').eq('iddejuego',idDeJuego);
    }
  
    TraerListaPartidaada(columna:string)
    {
      return this.supabase?.from(PartidaService.nombreDeLaTabla).select('*').order(columna);
    }
  
    public static  DeserializarUno(dataPartida:any):Partida|undefined
    {
      let Partida:Partida|undefined;
      if(dataPartida)
      {
        
        Partida = 
        {
          id: dataPartida.id,
          idDeOrden: dataPartida.iddeorden,
          idDeJuego: dataPartida.iddejuego, 
          fecha: new Date(dataPartida.fecha),
          estado: dataPartida.estado
        }
      }
  
      return Partida;
    }

    public static DeserializarLista(data: any): Partida[]
    {
      let rta:Partida[] = [];
      let Partida:Partida|undefined;
      if(data)
      {
        for (let index = 0; index < data.length; index++) 
        {
          Partida = this.DeserializarUno(data[index]);
          rta.push(Partida as Partida);
        }
      }
  
      return rta;
    }
  
    static TraerUnoPorId(listaDePartidas: Partida[], idDePartida: number):Partida|undefined {
      
      let rta:Partida|undefined;
  
      if(listaDePartidas)
      {
        rta = listaDePartidas.find(Partida => Partida.id === idDePartida);
      }
  
      return rta;
    }

    static FiltrarPorJuego(listaDePartidas: Partida[], idDeJuego: number):Partida[]|undefined {
      
      let rta:Partida[]|undefined;
  
      if(listaDePartidas)
      {
        rta = listaDePartidas.filter(Partida => Partida.idDeJuego === idDeJuego);
      }
  
      return rta;
    }

    static FiltrarPorEstado(listaDePartidas: Partida[], estado: EstadoJuego): Partida[]|undefined 
    {
      let rta:Partida[]|undefined = undefined;
  
      if(listaDePartidas)
      {
        rta = listaDePartidas.filter(Partida => Partida.estado === estado);
      }
  
      return rta;
    }
  
}
