import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';
import { Mesa } from '../interface/mesa';
import { TipoMesa } from '../enums/tipo-mesa';
import { EstadoMesa } from '../enums/estado-mesa';
import { StorageService } from './storage.service';
import { RegistroDeEspera } from '../interface/registro-de-espera';
import { TipoDeUsoMesa } from '../enums/tipo-de-uso-mesa';
import { Reserva } from '../interface/reserva';
import { ReservaService } from './reserva';

// export interface Mesa {
//     id: number;
//     tipo:TipoMesa;
//     cantidadDeComensales: number;
//     fotoUrl: string;
//     estado: EstadoMesa;
// }
@Injectable({
  providedIn: 'root'
})
export class MesaService {
 
 
 
  
  
 
 

  private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'mesa';
  path:string = StorageService.path + '/' + 'mesas';
    
    constructor(private storgaService:StorageService) 
    { 
      this.supabase = SupabaseService.supabaseClient;
    }
  
    async CrearUno(tipo:TipoMesa,idDeQrCode:number,cantidadDeComensales:number,tipoDeUso:number,fotoUrl:string,numero:number,estado:EstadoMesa = EstadoMesa.Disponible) 
    {
      const {data,error} = await this.supabase?.from(MesaService.nombreDeLaTabla).insert([
        {tipo: tipo,
          iddeqr : idDeQrCode,
          cantidaddecomensales: cantidadDeComensales,
          tipo_de_uso: tipoDeUso,
          fotourl: fotoUrl,
          estado: estado,
          numero: numero
        }
      ]);
  
      if(error)
      {
        console.log("error:",error);
        throw new Error(error.message);
      }
      
      return data;
    }
  
    async ActualizarUno(id:number,tipo:TipoMesa,idDeQrCode:number,cantidadDeComensales:number,tipoDeUso:number,fotoUrl:string,numero:number,estado:EstadoMesa = EstadoMesa.Disponible) {
      
      const { data, error } = await this.supabase
        .from(MesaService.nombreDeLaTabla)
        .update({
          tipo: tipo,
          iddeqr : idDeQrCode,
          cantidaddecomensales: cantidadDeComensales,
          tipo_de_uso: tipoDeUso,
          fotourl: fotoUrl,
          estado: estado,
          numero: numero
        })
        .eq('id', id); // filtra por id
    
      if (error)
        {
          throw new Error(error.message);
        }
      return data;
    }

    async ActualizarEstadoBD(id:number,estado:EstadoMesa)
    {
      const { data, error } = await this.supabase
        .from(MesaService.nombreDeLaTabla)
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

    async ActualizarTipoDeUsoBD(id:number,tipoDeUso:TipoDeUsoMesa)
    {
      const { data, error } = await this.supabase
        .from(MesaService.nombreDeLaTabla)
        .update({
          tipo_de_uso: tipoDeUso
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
      const {error} = await this.supabase?.from(MesaService.nombreDeLaTabla).delete().eq('id',id);
  
      console.log("error:",error);
      if(!error)
      {
        throw new Error('Error al eliminar el mesa');
      }
      
      return error;
    }
  
    async CrearListaDeMesas(lista:Mesa[])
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
  
    async EliminarListaDeMesas(lista:Mesa[])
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
      return this.supabase?.from(MesaService.nombreDeLaTabla).select('*');
    }

    TraerUnoPorIdBD(id: any)
    {
      return this.supabase?.from(MesaService.nombreDeLaTabla).select('*').eq('id',id);
    }

    TraerUnoPorQrCodeBD(id: any)
    {
      console.log("id:",id);
      return this.supabase?.from(MesaService.nombreDeLaTabla).select('*').eq('iddeqr',id);
    }

    FiltrarTipoBD(tipo:number)
    {
      return this.supabase?.from(MesaService.nombreDeLaTabla).select('*').eq('tipo',tipo);
    }

    FiltrarPorTipoDeUsoBD(tipo:number)
    {
      return this.supabase?.from(MesaService.nombreDeLaTabla).select('*').eq('tipo_de_uso',tipo);
    }
  
    TraerListaOrdenada(columna:string)
    {
      return this.supabase?.from(MesaService.nombreDeLaTabla).select('*').order(columna);
    }
  
    public async  DeserializarUno(datamesa:any):Promise<Mesa|undefined>
    {
      let mesa:Mesa|undefined;
      let img = undefined;
      if(datamesa)
      {
        img = await this.TraerImagen(datamesa.fotourl);
        
        mesa = 
        {
          id: datamesa.id,
          numero: datamesa.numero,
          tipo: datamesa.tipo,
          idDeQr: datamesa.iddeqr,
          fotoUrl: img,
          cantidadDeComensales: datamesa.cantidaddecomensales,
          tipoDeUso: datamesa.tipo_de_uso,
          estado: datamesa.estado

        }
      }
  
      return mesa;
    }

    public async TraerImagen(nombre:string)
    {
      const rta = await this.storgaService.ObtenerUnArchivo(this.path,nombre);
      return rta;
    }
  
    
    public async DeserializarLista(data: any): Promise<Mesa[]>
    {
      let rta:Mesa[] = [];
      let mesa:Mesa|undefined;
      if(data)
      {
        for (let index = 0; index < data.length; index++) 
        {
          mesa = await this.DeserializarUno(data[index]);
          rta.push(mesa as Mesa);
        }
      }
  
      return rta;
    }
  
    static TraerUnoPorId(listaDemesas: Mesa[], idDemesa: number):Mesa|undefined {
      
      let rta:Mesa|undefined;
  
      if(listaDemesas)
      {
        rta = listaDemesas.find(mesa => mesa.id === idDemesa);
      }
  
      return rta;
    }



    public async GuardarImagen(image:any):Promise<any|undefined>
    {
      let datos = undefined;
      let nombre = undefined;
      if(image)
      {
        try 
        {
          nombre = "mesa-" + Math.floor(Math.random() * 10000);
          
          const fecha = new Date();
          const day = String(fecha.getDay());
          const mes = String(fecha.getMonth() + 1);
          const anio = String(fecha.getFullYear());
          const horas = String(fecha.getHours()).padStart(2, '0');
          const minutos = String(fecha.getMinutes()).padStart(2, '0');
          const segundos = String(fecha.getSeconds()).padStart(2, '0');
          const nameImg = `${nombre}-${mes}-${anio}-${horas}-${minutos}-${segundos}` + '.png';
          const data = await this.SubirImagen(nameImg,image);
          
          datos =  nameImg;
          
        } catch (error:any) 
        {

          throw new Error(error.message);
        }
      }
      return datos;
    }

    private async SubirImagen(nombre:string,file:any):Promise<any|undefined>
    {
      let rta = undefined;
      try 
      {
        const {data,error} = await this.storgaService.SubirArchivo(this.path, nombre, file);
     
        if(error)
          {
 
            throw new Error(error.message);
          }
          rta = data;
      } catch (error:any) 
      {
        throw new Error(error.message);
      }
      return rta;
    }

    static FiltrarPorEstado(listaDeserializada: Mesa[], Disponible: EstadoMesa)
    : Mesa[] 
    {
      return listaDeserializada.filter(mesa => mesa.estado === Disponible);
    }

    static FiltrarPorListaDeReservas(listaDeMesas: Mesa[], listaReservas: Reserva[])
    {
      let rta:Mesa[] = [];

      if(listaDeMesas && listaReservas)
      {
        listaDeMesas.forEach(mesa => 
        {
          const reserva = ReservaService.FiltrarPorMesa(listaReservas,mesa.id);
          if(reserva.length > 0)
          {
            rta.push(mesa);
          }
        });
      }

      return rta;
    }

    static TraerMesasDisponiblesParaReserva(listaDeMesas: Mesa[], listaReservas: Reserva[])
    {
      let rta:Mesa[] = [];

      if(listaDeMesas && listaReservas)
      {
        listaDeMesas.forEach(mesa => 
        {
          const reserva = ReservaService.FiltrarPorMesa(listaReservas,mesa.id);
          if(reserva.length === 0)
          {
            rta.push(mesa);
          }
        });
      }

      return rta;
    }

    static TraerElDeMayorNumero(listaDeserializada: Mesa[]) 
    {
      let rta:Mesa|undefined;
      let mayorId:number = 0;
      let flag = false;

      if(listaDeserializada)
      {
        for (let index = 0; index < listaDeserializada.length; index++) 
        {
          if(listaDeserializada[index].numero  > mayorId || !flag)
          {
            rta = listaDeserializada[index];
            mayorId = rta.id;
            flag = true;
          }
        }
      }

      return rta;
    }

    static FiltrarPorTipoDeUso(lista: Mesa[], tipo: TipoDeUsoMesa): Mesa[] 
    {
      let rta:Mesa[] = [];

      if(lista)
      {
        rta = lista.filter(mesa => mesa.tipoDeUso === tipo);
      }
      return rta;
    }
  
}
