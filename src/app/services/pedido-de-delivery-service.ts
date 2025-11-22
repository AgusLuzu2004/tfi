import { Injectable } from '@angular/core';
import { ProductoService } from './producto';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';
import { EstadoPedido } from '../enums/estado-pedido';
import { PedidoDelivery } from '../interface/pedido-delivery';
import { SolicitudDePedidoDeDelivery } from '../interface/solicitud-de-pedido-de-delivery';
import { SolicitudDePedidoService } from './solicitud-de-pedido.service';
import { EstadoDeSolicitudDelivery } from '../enums/estado-de-solicitud-delivery';
import { PedidoDeliveryEstado } from '../enums/pedido-delivery-estado';
import { Producto } from '../interface/producto';
import { RowInput } from 'jspdf-autotable';

@Injectable({
  providedIn: 'root'
})
export class PedidoDeDeliveryService {
 

 
 

   private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'pedido_delivery';
  
      constructor()
      {
        this.supabase = SupabaseService.supabaseClient;
      }
  
      // export interface Pedido {
      //     id: number;
      //     idDePedidos: number;
      //     idDeProducto: number;
      //     cantidad: number;
      //     estado: EstadoPedido;
      // }
  
      async CrearUno(idDeSolicitudDePedidoDeDelivery:number,idDeProducto:number,cantidad:number,
        estado:EstadoPedido = EstadoPedido.Pendiente
      )
      {
        const {data,error} = await this.supabase?.from(PedidoDeDeliveryService.nombreDeLaTabla).insert([
          {
            id_de_solicitud_de_pedido_de_delivery: idDeSolicitudDePedidoDeDelivery,
            id_de_producto: idDeProducto,
            cantidad: cantidad,
            estado: estado,
          }
        ]);
  
        if(error)
        {
          console.log("error:",error);
          throw new Error(error.message);
        }
  
        return data;
      }
  
      async ActualizarUno(id:number,idDeSolicitudDePedidoDeDelivery:number,idDeProducto:number,cantidad:number,
        estado:EstadoPedido = EstadoPedido.Pendiente) {
  
        const { data, error } = await this.supabase
          .from(PedidoDeDeliveryService.nombreDeLaTabla)
          .update({
            id_de_solicitud_de_pedido_de_delivery: idDeSolicitudDePedidoDeDelivery,
            id_de_producto: idDeProducto,
            cantidad: cantidad,
            estado: estado,
          })
          .eq('id', id); // filtra por id
  
        if (error)
          {
            throw new Error(error.message);
          }
        return data;
      }

      async ActualizarEstadoDeListaDePedidos(lista:PedidoDelivery[],estadoDeDelivery:PedidoDeliveryEstado)
      {
        let estado = false;

        if(lista)
        {
          for (let i = 0; i < lista.length; i++)
          {
            try
            {
              const data = await this.ActualizarEstadoDePedido(lista[i].id,estadoDeDelivery);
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
  
      async ActualizarEstadoDePedido(id:number,estado:PedidoDeliveryEstado)
      {
        const { data, error } = await this.supabase
          .from(PedidoDeDeliveryService.nombreDeLaTabla)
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
        const {error} = await this.supabase?.from(PedidoDeDeliveryService.nombreDeLaTabla).delete().eq('id',id);
  
        console.log("error:",error);
        if(!error)
        {
          throw new Error('Error al eliminar el Pedidos');
        }
  
        return error;
      }
  
      async CrearListaDePedidoss(lista:PedidoDelivery[])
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
  
      async EliminarListaDePedidos(lista:PedidoDelivery[])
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
        return this.supabase?.from(PedidoDeDeliveryService.nombreDeLaTabla).select('*');
      }
  
      TraerUnoPorIdBD(id: any)
      {
        return this.supabase?.from(PedidoDeDeliveryService.nombreDeLaTabla).select('*').eq('id',id);
      }
  
      FiltrarEstadoBD(estado:number)
      {
        return this.supabase?.from(PedidoDeDeliveryService.nombreDeLaTabla).select('*').eq('estado',estado);
      }
  
      

      FiltrarPorIdDeSolicitudBD(idDeSolicitud: number) 
      {
        return this.supabase?.from(PedidoDeDeliveryService.nombreDeLaTabla).select('*').eq('id_de_solicitud_de_pedido_de_delivery',idDeSolicitud);
      }

      
  
  
      public static  DeserializarUno(dataPedidos:any):PedidoDelivery|undefined
      {
        let unPedido:PedidoDelivery|undefined;
        if(dataPedidos)
        {
  
          unPedido =
          {
            id: dataPedidos.id,
            idDeSolicitudDePedidoDeDelivery: dataPedidos.id_de_solicitud_de_pedido_de_delivery,
            idDeProducto: dataPedidos.id_de_producto,
            cantidad: dataPedidos.cantidad,
            estado: dataPedidos.estado,
          }
        }
  
        return unPedido;
      }

      public static TraerActivos(listaDePedidos:PedidoDelivery[])
      {
        let rta:PedidoDelivery[] = [];
        if(listaDePedidos)
        {
          listaDePedidos.forEach(element =>
          {
            if(element.estado !== PedidoDeliveryEstado.Cancelado 
              && element.estado !== PedidoDeliveryEstado.Pendiente
            )
            {
              rta.push(element);
            }
          });
        }

        return rta;
      }
  
      public static DeserializarLista(data: any): PedidoDelivery[]
      {
        let rta:PedidoDelivery[] = [];
        let unPedido:PedidoDelivery|undefined;
        if(data)
        {
          for (let index = 0; index < data.length; index++)
          {
            unPedido = this.DeserializarUno(data[index]);
            rta.push(unPedido as PedidoDelivery);
          }
        }
  
        return rta;
      }
  
      static TraerUnoPorId(listaDePedidoss: PedidoDelivery[], idDePedidos: number):PedidoDelivery|undefined {
  
        let rta:PedidoDelivery|undefined;
  
        if(listaDePedidoss)
        {
          rta = listaDePedidoss.find(Pedidos => Pedidos.id === idDePedidos);
        }
  
        return rta;
      }
  
      static FiltrarPorEstado(listaDePedidoss: PedidoDelivery[], estado: PedidoDeliveryEstado): PedidoDelivery[]|undefined
      {
        let rta:PedidoDelivery[]|undefined = undefined;
  
        if(listaDePedidoss)
        {
          rta = listaDePedidoss.filter(unPedido => unPedido.estado === estado);
        }
  
        return rta;
      }

      static FiltrarPorSolicitud(listaDePedidoss: PedidoDelivery[], idDeSolicitudDePedidoDeDelivery: number):PedidoDelivery[]|undefined
      {
        let rta:PedidoDelivery[]|undefined = undefined;
  
        if(listaDePedidoss)
        {
          rta = listaDePedidoss.filter(Pedidos => Pedidos.idDeSolicitudDePedidoDeDelivery === idDeSolicitudDePedidoDeDelivery);
        }
  
        return rta;
      }
  
      static FiltrarPorProducto(listaDePedidoss: PedidoDelivery[], idDeProducto: number):PedidoDelivery[]|undefined
      {
        let rta:PedidoDelivery[]|undefined = undefined;
  
        if(listaDePedidoss)
        {
          rta = listaDePedidoss.filter(Pedidos => Pedidos.idDeProducto === idDeProducto);
        }
  
        return rta;
      }
  
      static TraerPedidosDeUnEmpleado(listaDePedidos: PedidoDelivery[],listaDeOrdenes: SolicitudDePedidoDeDelivery[],idDeEmpleado: number)
      {
        let rta:PedidoDelivery[] = [];
        let listaDeOrdenesFiltradas:SolicitudDePedidoDeDelivery[] = [];
  
        if(listaDePedidos && listaDeOrdenes && idDeEmpleado)
        {
          listaDeOrdenesFiltradas = SolicitudDePedidoService.FiltrarPorEmpleado(listaDeOrdenes,idDeEmpleado) as SolicitudDePedidoDeDelivery[];
  
          listaDeOrdenesFiltradas.forEach(element =>
          {
            const listaDePedidosFiltrada = PedidoDeDeliveryService.FiltrarPorSolicitud(listaDePedidos,element.id) as PedidoDelivery[];
            if(listaDePedidosFiltrada && listaDePedidosFiltrada.length > 0)
            {
              rta.push(...listaDePedidosFiltrada);
            }
          });
        }
  
        return rta;
      }
  
      // static FiltrarPorListaDeOrdenes(listaDePedidos: Pedido[],listaDeOrdenes: Orden[])
      // {
      //   let rta:Pedido[] = [];
  
      //   if(listaDePedidos && listaDeOrdenes)
      //   {
      //     listaDeOrdenes.forEach(element =>
      //     {
      //       const listaDePedidosFiltrada = PedidoDeDeliveryService.FiltrarPorOrden(listaDePedidos,element.id) as Pedido[];
  
      //       if(listaDePedidosFiltrada && listaDePedidosFiltrada.length > 0)
      //       {
      //         rta.push(...listaDePedidosFiltrada);
      //       }
      //     });
      //   }
  
      //   return rta;
      // }
  
      static FiltrarPedidosPorListaDeProductos(listaDePedidos: PedidoDelivery[],listaDeProductos: Producto[])
      {
        let rta:PedidoDelivery[] = [];
  
        if(listaDePedidos && listaDeProductos)
        {
          listaDeProductos.forEach(element =>
          {
            const listaDePedidosFiltrada = PedidoDeDeliveryService.FiltrarPorProducto(listaDePedidos,element.id) as PedidoDelivery[];
  
            if(listaDePedidosFiltrada && listaDePedidosFiltrada.length > 0)
            {
              rta.push(...listaDePedidosFiltrada);
            }
          });
        }
  
        return rta;
      }
  
      static ObtenerCantidadTotalDePedidosDeUnProducto(listaDePedidos:PedidoDelivery[],idDeProducto:number)
      {
        let rta:number = 0;
        let listaFiltrada:PedidoDelivery[] = [];
        if(listaDePedidos && idDeProducto)
        {
          listaFiltrada = this.FiltrarPorProducto(listaDePedidos,idDeProducto) as PedidoDelivery[];
  
          listaFiltrada.forEach(element =>
          {
            rta += element.cantidad;
          });
  
        }
  
        return rta;
      }
  
      static ObtenerCantidadDeVecesDeUnProducto(listaDePedidos:PedidoDelivery[],idDeProducto:number)
      {
        let rta:number = 0;
  
  
        if(listaDePedidos && idDeProducto)
        {
          listaDePedidos.forEach(element =>
            {
  
              if(element.idDeProducto === idDeProducto)
              {
                // console.log("element:",element);
                rta++;
              }
            });
        }
  
        return rta;
      }

      public static CalcularImporteTotal(listaDePedidos:PedidoDelivery[],listaDeProductos:Producto[])
      {
        let rta:number = 0;
  
        if(listaDePedidos)
        {
          listaDePedidos.forEach(element =>
          {
            const producto = ProductoService.TraerUnoPorId(listaDeProductos,element.idDeProducto as number) as Producto;
            rta += producto.precio * element.cantidad;
          });
        }
  
        return rta;
      }
  
  
  
      public static ObtenerListaDeItems(listaDePedidos:PedidoDelivery[],listaDeProductos:Producto[])
      {
        let rta:{descripcion:string,cantidad:number,precio:number,total:number}[] = [];
  
        if(listaDePedidos)
        {
          listaDeProductos.forEach(element =>
            {
              const listaDePedidosFiltrada = PedidoDeDeliveryService.FiltrarPorProducto(listaDePedidos,element.id) as PedidoDelivery[];
              const cantidad = PedidoDeDeliveryService.ObtenerCantidadDeVecesDeUnProducto(listaDePedidosFiltrada,element.id);
              if(listaDePedidosFiltrada && listaDePedidosFiltrada.length > 0 && cantidad > 0)
              {
                rta?.push({descripcion:element.nombre,cantidad:cantidad,precio:element.precio,total:element.precio * cantidad});
              }
  
            });
        }
  
        return rta;
      }


  
}
