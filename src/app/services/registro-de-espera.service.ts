import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';
import { RegistroDeEspera } from '../interface/registro-de-espera';
import {EstadoEspera }  from '../enums/estado-espera';
import { Usuario } from '../class/usuario';
import { FechaService } from './fecha.service';

@Injectable({
  providedIn: 'root'
})
export class RegistroDeEsperaService {
 

  private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'registrodeespera';

    constructor() 
    { 
      this.supabase = SupabaseService.supabaseClient;

    }
  
    async CrearUno(idDelCliente:number,fecha:Date,estado:EstadoEspera)
    {
      const {data,error} = await this.supabase?.from(RegistroDeEsperaService.nombreDeLaTabla).insert([
        {
          iddelcliente:idDelCliente,
          fecha:fecha,
          estado:estado
        }
      ]);
      // console.log("data:",data);
      // console.log("error:",error);
  
      if(error)
      {
        throw new Error(error.message);
      }
      
      return data;
    }
  
    async ActualizarUno(id:number,idDelCliente:number,fecha:Date,estado:EstadoEspera)
    {
      const { data, error } = await this.supabase
        .from(RegistroDeEsperaService.nombreDeLaTabla)
        .update({
          iddelcliente:idDelCliente,
          fecha:fecha,
          estado:estado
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
      const {error} = await this.supabase?.from(RegistroDeEsperaService.nombreDeLaTabla).delete().eq('id',id);
  
      console.log("error:",error);
      if(!error)
      {
        throw new Error('Error al eliminar el Registro De Espera');
      }
      
      return error;
    }
  
    async CrearListaDeRegistroDeEsperas(lista:RegistroDeEspera[])
    {
      let estado = false;
  
      if(lista)
      {
        for (let i = 0; i < lista.length; i++) 
        {
          try 
          {
            const data = await this.CrearUno(lista[i].idDelCliente,
              lista[i].fecha,
              lista[i].estado);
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
  
    async EliminarListaDeRegistroDeEsperas(lista:RegistroDeEspera[])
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
      return this.supabase?.from(RegistroDeEsperaService.nombreDeLaTabla).select('*');
    }
    
    TraerUnoPorIdBD(id: any)
    {
      return this.supabase?.from(RegistroDeEsperaService.nombreDeLaTabla).select('*').eq('id',id);
    }
  
    FiltrarPorEstadoBD(estado:number)
    {
      return this.supabase?.from(RegistroDeEsperaService.nombreDeLaTabla).select('*').eq('estado',estado);
    }

    FiltrarPorFechaBD(fecha:Date)
    {
      return this.supabase?.from(RegistroDeEsperaService.nombreDeLaTabla).select('*').eq('fecha',fecha);
    }
  
    TraerListaOrdenadaBD(columna:string)
    {
      return this.supabase?.from(RegistroDeEsperaService.nombreDeLaTabla).select('*').order(columna);
    }
  
 
  
    static TraerUnRegistroDeEsperaPorId(listaDeRegistroDeEsperas: RegistroDeEspera[], id: number) 
    {
      let rta:RegistroDeEspera|undefined;
  
      if(listaDeRegistroDeEsperas)
      {
        rta = listaDeRegistroDeEsperas.find(element => element.id === id);
      }
  
      return rta;
    }
  
    static TraerUnoRandom(listaDeRegistroDeEsperas: RegistroDeEspera[]) 
    {
      let rta:RegistroDeEspera|undefined;
    
      if(listaDeRegistroDeEsperas)
      {
        rta = listaDeRegistroDeEsperas[Math.floor(Math.random() * listaDeRegistroDeEsperas.length)];
      }
    
      return rta;
    }
  
  
    static DeserializarUno(dataRegistroDeEspera:any):RegistroDeEspera|undefined
    {
      let unRegistroDeEspera:RegistroDeEspera|undefined;
  
      if(dataRegistroDeEspera)
      {
        
        
        unRegistroDeEspera = 
        {
          id: dataRegistroDeEspera.id,
          idDelCliente: dataRegistroDeEspera.iddelcliente,
          fecha: new Date(dataRegistroDeEspera.fecha),
          estado: dataRegistroDeEspera.estado
        }

        console.log(unRegistroDeEspera);
      }
  
      return unRegistroDeEspera;
    }
    
    static DeserializarLista(data: any): RegistroDeEspera[]
    {
      let rta:RegistroDeEspera[] = [];
      let RegistroDeEspera:RegistroDeEspera|undefined;
      if(data)
      {
        for (let index = 0; index < data.length; index++) 
        {
          RegistroDeEspera = RegistroDeEsperaService.DeserializarUno(data[index]);
          rta.push(RegistroDeEspera as RegistroDeEspera);
        }
      }
  
      return rta;
    }
  
    static TraerUnoPorId(listaDeRegistroDeEsperas: RegistroDeEspera[], idDeRegistroDeEspera: number):RegistroDeEspera|undefined {
      
      let rta:RegistroDeEspera|undefined;
  
      if(listaDeRegistroDeEsperas)
      {
        rta = listaDeRegistroDeEsperas.find(RegistroDeEspera => RegistroDeEspera.id === idDeRegistroDeEspera);
      }
  
      return rta;
    }
  
    static FiltrarPorEstado(listaDeRegistroDeEspera: RegistroDeEspera[], estado: EstadoEspera): RegistroDeEspera[] 
    {
      return listaDeRegistroDeEspera.filter(unRegistro => unRegistro.estado === estado);
    }

    static FiltrarPorFecha(
      listaDeRegistroDeEspera: RegistroDeEspera[],
      fecha: Date
    ): RegistroDeEspera[] {
      return listaDeRegistroDeEspera.filter(unRegistro => {
        const f1 = unRegistro.fecha;
        return (
          (f1.getDate() === fecha.getDate() || f1.getDate() === fecha.getDate() + 1 ) && //Sino a partir de las 9pm no figuran
          f1.getMonth() === fecha.getMonth() &&
          f1.getFullYear() === fecha.getFullYear()
        );
      });
    }

    static BuscarElRegistroDeEsperaConMenorFecha(listaDeRegistroDeEspera: RegistroDeEspera[]): RegistroDeEspera|undefined|null 
    {
      let menor:any = null;

      if(listaDeRegistroDeEspera)
      {
        listaDeRegistroDeEspera.forEach(element => 
        {
          if(element.fecha < menor?.fecha || menor === null)
          {
            menor = element;
          }
        });
      }

      return menor;
    }

    static OrdenarListaPorFechaAsc(listaDeRegistroDeEspera: RegistroDeEspera[]): RegistroDeEspera[]
    {
      return listaDeRegistroDeEspera.sort((a, b) => a.fecha.getTime() - b.fecha.getTime());
    }

    static BuscarUnClientePorId(listaDeRegistroDeEspera: RegistroDeEspera[], id: number) 
    {
      let rta:RegistroDeEspera|undefined;

      if(listaDeRegistroDeEspera)
      {
        rta = listaDeRegistroDeEspera.find(element => element.idDelCliente === id);
      }

      return rta;
    }

    public async GuardarUnUsuarioEnLaListaDeEspera(listaDeEspera:RegistroDeEspera[],usuario:Usuario)
    {
      let rta = false;

      if(RegistroDeEsperaService.BuscarUnClientePorId(listaDeEspera,usuario.id) === undefined)
      {
        await this.CrearUno(usuario.id,new Date(),EstadoEspera.EnEspera); 
        rta = true;
      }

      return rta;
    }
  
}
