import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import * as QRCode from 'qrcode';
import { SupabaseService } from './supabase.service';
import { Qr } from '../interface/qr';
import { TipoQr } from '../enums/tipo-qr';
@Injectable({
  providedIn: 'root'
})
export class QrService {

  private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'qr';
      
// export interface Qr {
//   id: number;
//   codigo: string;
//   fechaDeCreacion: Date;
//   tipo:TipoQr;
// }

  constructor() 
  { 
    this.supabase = SupabaseService.supabaseClient;
  }

  public async CrearUnoBD(hash:string,tipo:TipoQr,fechaDeCreacion:Date = new Date())
  {
    if (!this.supabase) {
      throw new Error('Supabase no está inicializado.');
    }

    console.log("this.supabase",this.supabase);
    this.supabase = SupabaseService.supabaseClient;
    console.log("CrearUnoBD hash:",hash);

    const {data,error} = await this.supabase.from(QrService.nombreDeLaTabla).insert([
      {
        codigo: hash,
        tipo: tipo,
        fechadecreacion: fechaDeCreacion,

      }
    ]);

    console.log("data:",data);

    if(error)
    {
      console.log("error:",error);
      throw new Error(error.message);
    }

    return data;
  }

  public CrearUnoBDTmp(hash:string,tipo:TipoQr,fechaDeCreacion:Date = new Date())
  {
    console.log("this.supabase?",this.supabase);
    return this.supabase?.from(QrService.nombreDeLaTabla).insert([
      {
        codigo: hash,
        tipo: tipo,
        fechadecreacion: fechaDeCreacion,
      }
    ]);
  }

  public async TraerLista()
  {
    const {data,error} = await this.supabase?.from(QrService.nombreDeLaTabla).select('*');;

    if(error){
      throw new Error(error.message);
    }

    return data;
  }

  public async TraerUnoPorIdBD(id:number)
  {
    const {data,error} = await this.supabase?.from(QrService.nombreDeLaTabla).select('*').eq('id',id);;

    if(error){ 
      throw new Error(error.message);
     }
    return data;
  }

  public async TraerUnoPorCodigoBD(codigo:string)
  {
    return await this.supabase?.from(QrService.nombreDeLaTabla).select('*').eq('codigo',codigo);;
  }

  public static DeserializarLista(data:any[])
  {
    let lista:Qr[] = [];

    if(data)
    {
      for (let index = 0; index < data.length; index++) 
      {
        lista.push(QrService.DeserializarUno(data[index]) as Qr);
      }
    }
  
    return lista;
  }

  async EliminarUno(id:number)
  {
    const {error} = await this.supabase?.from(QrService.nombreDeLaTabla).delete().eq('id',id);
  
    console.log("error:",error);
    if(error)
    {
      throw new Error('Error al eliminar el Qr');
    }
    
    return error;
  }
 
 

  static DeserializarUno(data:any):Qr
  {

    return {
      id: data.id,
      codigo: data.codigo,
      fechaDeCreacion: data.fechadecreacion,
      tipo: data.tipo,

    };
  }

  static TraerUnoPorId(lista:Qr[],id:number): Qr | undefined
  {
    if (!lista || !id) {
      return undefined;
    }
    
    return lista.find(element => element.id === id);
  }

  static TraerUnoPorCodigo(lista: Qr[], codigo: string): Qr | undefined {
    if (!lista || !codigo) {
      return undefined;
    }
  
    return lista.find(element => element.codigo === codigo);
  }
  
    
  public CrearUnQr(tipo:TipoQr):Qr
  {
    const hash = QrService.generarHashQr(15);
    
    const qr = 
    {
      id: 0,
      codigo: hash,
      fechaDeCreacion: new Date(),
      tipo:tipo
    }

    return qr;
  }

  
  public async generarQRImagen(texto: string): Promise<string> {
    
    try {

      const dataUrl = await QRCode.toDataURL(texto, {
        width: 300,
        margin: 2,
        color: {
          dark: "#000000",  // color del código
          light: "#ffffff"  // color de fondo
        }
      });
      return dataUrl;

    } catch (err) {
      console.error(err);
      throw err;
    }
  }


  private static generarHashQr(cantidad: number): string
  {
    let hash = '';

    const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

    if(cantidad > 0)
    {
      for (let i = 0; i < cantidad; i++) {
        hash += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
      }
    }
    

    return hash;
  }

  
  
  
}
