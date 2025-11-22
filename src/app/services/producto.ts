import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { StorageService } from './storage.service';
import { SupabaseService } from './supabase.service';
import { TipoProducto } from '../interface/tipo-producto';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Producto } from '../interface/producto';
import { Pedido } from '../interface/pedido';
import { PedidosService } from './pedidos-service';
import { PedidoDelivery } from '../interface/pedido-delivery';
import { PedidoDeDeliveryService } from './pedido-de-delivery-service';

@Injectable({
  providedIn: 'root',
})
export class ProductoService {

 

  
  private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'producto';
  private path: string = StorageService.path + '/' + 'productos';

  constructor(protected storage: StorageService) {
    this.supabase = SupabaseService.supabaseClient;
  }

  async CrearUno(nombre:string,descripcion:string,precio:number,tiempoEstimado:number,tipo:number) {
    
    
    const { data, error } = await this.supabase
      ?.from(ProductoService.nombreDeLaTabla)
      .insert([
        {
          nombre: nombre,
          descripcion: descripcion,
          precio: precio,
          tiempo: tiempoEstimado,
          tipoproducto: tipo,
        },
      ]);

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  public async GuardarImagen(
    producto: Producto,
    image: any
  ): Promise<any | undefined> {
    let datos = undefined;
    let nombre = undefined;
    if (image) {
      try {
   
        nombre = Math.floor(Math.random() * 1000) + '-' + producto.id + '-' + Math.floor(Math.random() * 1000);
       
        const fecha = new Date();
        const day = String(fecha.getDay());
        const mes = String(fecha.getMonth() + 1);
        const anio = String(fecha.getFullYear());
        const horas = String(fecha.getHours()).padStart(2, '0');
        const minutos = String(fecha.getMinutes()).padStart(2, '0');
        const segundos = String(fecha.getSeconds()).padStart(2, '0');
        const nameImg =
          `${nombre}-${mes}-${anio}-${horas}-${minutos}-${segundos}` + '.png';
        const data = await this.SubirImagen(nameImg, image);
        if (data.error) {
          throw new Error(data.error.message);
        }

        datos = nameImg;
      } catch (error: any) {
        throw new Error(error.message);
      }
    }
    return datos;
  }

  private async SubirImagen(
    nombre: string,
    file: any
  ): Promise<any | undefined> {
    let rta = undefined;
    try {
      const { data, error } = await this.storage.SubirArchivo(this.path, nombre, file);

      if (error) {
        throw new Error(error.message);
      }
      rta = data;
    } catch (error: any) 
    {
      throw error;
    }
    return rta;
  }

 TraerLista() 
   {
     return this.supabase?.from(ProductoService.nombreDeLaTabla).select('*');
   }
 
   TraerUnoPorIdBD(id: any)
   {
     return this.supabase?.from(ProductoService.nombreDeLaTabla).select('*').eq('id',id);
   }
 
 
   FiltrarTipoBD(idDeTipo:number)
   {
     return this.supabase?.from(ProductoService.nombreDeLaTabla).select('*').eq('iddetipo',idDeTipo);
   }
 
   TraerListaOrdenada(columna:string)
   {
     return this.supabase?.from(ProductoService.nombreDeLaTabla).select('*').order(columna);
   }
 
   static DeserializarUno(dataProducto:any):Producto|undefined
   {
     let unProducto:Producto|undefined;
 
     if(dataProducto)
     {
       unProducto = 
       {
         id: dataProducto.id,
         nombre: dataProducto.nombre,
         descripcion: dataProducto.descripcion,
         precio: dataProducto.precio,
         tiempoEstimado: dataProducto.tiempo,
         idDeTipo: dataProducto.tipoproducto,

       }
     }
 
     return unProducto;
   }
   
   static DeserializarLista(data: any): Producto[]
   {
     let rta:Producto[] = [];
     let Producto:Producto|undefined;
     if(data)
     {
       for (let index = 0; index < data.length; index++) 
       {
         Producto = ProductoService.DeserializarUno(data[index]);
         rta.push(Producto as Producto);
       }
     }
 
     return rta;
   }
 
   static TraerUnoPorId(listaDeProductos: Producto[], idDeProducto: number):Producto|undefined {
     
     let rta:Producto|undefined;
 
     if(listaDeProductos)
     {
       rta = listaDeProductos.find(Producto => Producto.id === idDeProducto);
     }
 
     return rta;
   }

   static BuscarProductoConMayorId(listaDeProductos: Producto[]):Producto|undefined
   {
     let rta:Producto|any;
     let flag = false;
 
     if(listaDeProductos)
     {
       listaDeProductos.forEach(element => 
       {
         if(element.id > rta?.id || !flag)
         {
           rta = element;
           flag = true;
         }
       });
     }
 
     return rta;
   }

  static FiltrarPorTipo(listaDeProductos: Producto[], value: number): Producto[] 
  {
    let rta: Producto[] = [];
    if(listaDeProductos)
    {
      rta = listaDeProductos.filter(element => element.idDeTipo === value);
    }

    return rta;
  }

  static FiltrarPorListaDeTiposProducto(lista: Producto[], listaDeTiposDeProducto: TipoProducto[]): Producto[] 
  {
    let rta: Producto[] = [];

    if(listaDeTiposDeProducto)
    {
      listaDeTiposDeProducto.forEach(element => 
      {
        const listaFiltrada = ProductoService.FiltrarPorTipo(lista,element.id) as Producto[];
        rta.push(...listaFiltrada);
      });
    }

    return rta;
  }

  public static ObtenerListaDeProductosFiltradaPorListaDePedidos(listaDeProductos:Producto[],listaDePedidos:Pedido[])
  {
    let rta:Producto[] = [];
    let cantidad:number = 0;
    if(listaDePedidos)
    {
      listaDeProductos.forEach(element => 
      {
        cantidad = PedidosService.ObtenerCantidadDeVecesDeUnProducto(listaDePedidos,element.id);

        if(cantidad > 0)
        {
          rta.push(element);
        }
      });
    }

    return rta;
  }

  public static ObtenerListaDeProductosFiltradaPorListaDePedidosDeDelivery(listaDeProductos:Producto[],listaDePedidos:PedidoDelivery[])
  {
    let rta:Producto[] = [];
    let cantidad:number = 0;
    if(listaDePedidos)
    {
      listaDeProductos.forEach(element => 
      {
        cantidad = PedidoDeDeliveryService.ObtenerCantidadDeVecesDeUnProducto(listaDePedidos,element.id);

        if(cantidad > 0)
        {
          rta.push(element);
        }
      });
    }

    return rta;
  }

  static BuscarProductoConMayorTiempoDeEspera(listaDeProductos: Producto[]): Producto | undefined 
  {
    let rta:Producto|undefined = undefined;
    let tiempoDeEspera:number = -1;
    let flag = false;
    if(listaDeProductos)
    {
      listaDeProductos.forEach(element => 
      {
        if(element.tiempoEstimado > tiempoDeEspera || !flag)
        {
          rta = element;
          tiempoDeEspera = element.tiempoEstimado;
          flag = true;
        }
      });
    }

    return rta;
  }

}
