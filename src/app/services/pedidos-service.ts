import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';
import { Pedido } from '../interface/pedido';
import { EstadoPedido } from '../enums/estado-pedido';
import { Orden } from '../interface/orden';
import { OrdenService } from './orden-service';
import { Producto } from '../interface/producto';
import { ProductoService } from './producto';
import { RowInput } from 'jspdf-autotable';
import { Descuento } from '../interface/descunto';

@Injectable({
  providedIn: 'root'
})
export class PedidosService
{



  private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'pedido';
  private pedido:Pedido|undefined;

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

    async CrearUno(iddeorden:number,idDeProducto:number,cantidad:number,fecha:Date = new Date(),estado:EstadoPedido = EstadoPedido.Pendiente)
    {
      const {data,error} = await this.supabase?.from(PedidosService.nombreDeLaTabla).insert([
        {
          iddeorden: iddeorden,
          iddeproducto: idDeProducto,
          cantidad: cantidad,
          fecha: fecha,
          estado: estado
        }
      ]);

      if(error)
      {
        console.log("error:",error);
        throw new Error(error.message);
      }

      return data;
    }

    async ActualizarUno(id:number,iddeorden:number,idDeProducto:number,cantidad:number,fecha:Date,estado:EstadoPedido) {

      const { data, error } = await this.supabase
        .from(PedidosService.nombreDeLaTabla)
        .update({
          iddeorden: iddeorden,
          iddeproducto: idDeProducto,
          cantidad: cantidad,
          fecha: fecha,
          estado: estado
        })
        .eq('id', id); // filtra por id

      if (error)
        {
          throw new Error(error.message);
        }
      return data;
    }

    async ActualizarEstadoDePedido(id:number,estado:EstadoPedido)
    {
      const { data, error } = await this.supabase
        .from(PedidosService.nombreDeLaTabla)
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
      const {error} = await this.supabase?.from(PedidosService.nombreDeLaTabla).delete().eq('id',id);

      console.log("error:",error);
      if(!error)
      {
        throw new Error('Error al eliminar el Pedidos');
      }

      return error;
    }

    async CrearListaDePedidoss(lista:Pedido[])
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

    async EliminarListaDePedidos(lista:Pedido[])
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
      return this.supabase?.from(PedidosService.nombreDeLaTabla).select('*');
    }

    TraerUnoPorIdBD(id: any)
    {
      return this.supabase?.from(PedidosService.nombreDeLaTabla).select('*').eq('id',id);
    }

    FiltrarEstadoBD(estado:number)
    {
      return this.supabase?.from(PedidosService.nombreDeLaTabla).select('*').eq('estado',estado);
    }

    FiltrarIdDeOrdenBD(idDeOrden:number)
    {
      return this.supabase?.from(PedidosService.nombreDeLaTabla).select('*').eq('iddeorden',idDeOrden);
    }


    public static  DeserializarUno(dataPedidos:any):Pedido|undefined
    {
      let unPedido:Pedido|undefined;
      if(dataPedidos)
      {

        unPedido =
        {
          id: dataPedidos.id,
          idDeOrden: dataPedidos.iddeorden,
          cantidad: dataPedidos.cantidad,
          fecha: new Date(dataPedidos.fecha),
          estado: dataPedidos.estado,
          idDeProducto : dataPedidos.iddeproducto
        }
      }

      return unPedido;
    }

    public static DeserializarLista(data: any): Pedido[]
    {
      let rta:Pedido[] = [];
      let unPedido:Pedido|undefined;
      if(data)
      {
        for (let index = 0; index < data.length; index++)
        {
          unPedido = this.DeserializarUno(data[index]);
          rta.push(unPedido as Pedido);
        }
      }

      return rta;
    }

    static TraerUnoPorId(listaDePedidoss: Pedido[], idDePedidos: number):Pedido|undefined {

      let rta:Pedido|undefined;

      if(listaDePedidoss)
      {
        rta = listaDePedidoss.find(Pedidos => Pedidos.id === idDePedidos);
      }

      return rta;
    }

    static FiltrarPorEstado(listaDePedidoss: Pedido[], estado: EstadoPedido): Pedido[]|undefined
    {
      let rta:Pedido[]|undefined = undefined;

      if(listaDePedidoss)
      {
        rta = listaDePedidoss.filter(Pedidos => Pedidos.estado === estado);
      }

      return rta;
    }

    static TraerPedidosActivos(listaDePedidoss: Pedido[]):Pedido[]|undefined
    {
      let rta:Pedido[]|undefined = undefined;

      if(listaDePedidoss)
      {
        rta = [];

        listaDePedidoss.forEach(element =>
        {
          if(element.estado !== EstadoPedido.Rechazado
          && element.estado !== EstadoPedido.Cancelado
          && element.estado !== EstadoPedido.Pendiente
          )
          {
            rta?.push(element);
          }
        });
      }

      return rta;
    }

    static FiltrarPorOrden(listaDePedidoss: Pedido[], idDeOrden: number):Pedido[]|undefined
    {
      let rta:Pedido[]|undefined = undefined;

      if(listaDePedidoss)
      {
        rta = listaDePedidoss.filter(Pedidos => Pedidos.idDeOrden === idDeOrden);
      }

      return rta;
    }

    static FiltrarPorProducto(listaDePedidoss: Pedido[], idDeProducto: number):Pedido[]|undefined
    {
      let rta:Pedido[]|undefined = undefined;

      if(listaDePedidoss)
      {
        rta = listaDePedidoss.filter(Pedidos => Pedidos.idDeProducto === idDeProducto);
      }

      return rta;
    }

    static TraerPedidosDeUnEmpleado(listaDePedidos: Pedido[],listaDeOrdenes: Orden[],idDeEmpleado: number)
    {
      let rta:Pedido[] = [];
      let listaDeOrdenesFiltradas:Orden[] = [];

      if(listaDePedidos && listaDeOrdenes && idDeEmpleado)
      {
        listaDeOrdenesFiltradas = OrdenService.FiltrarPorEmpleado(listaDeOrdenes,idDeEmpleado) as Orden[];

        listaDeOrdenesFiltradas.forEach(element =>
        {
          const listaDePedidosFiltrada = PedidosService.FiltrarPorOrden(listaDePedidos,element.id) as Pedido[];
          if(listaDePedidosFiltrada && listaDePedidosFiltrada.length > 0)
          {
            rta.push(...listaDePedidosFiltrada);
          }
        });
      }

      return rta;
    }

    static FiltrarPorListaDeOrdenes(listaDePedidos: Pedido[],listaDeOrdenes: Orden[])
    {
      let rta:Pedido[] = [];

      if(listaDePedidos && listaDeOrdenes)
      {
        listaDeOrdenes.forEach(element =>
        {
          const listaDePedidosFiltrada = PedidosService.FiltrarPorOrden(listaDePedidos,element.id) as Pedido[];

          if(listaDePedidosFiltrada && listaDePedidosFiltrada.length > 0)
          {
            rta.push(...listaDePedidosFiltrada);
          }
        });
      }

      return rta;
    }

    static FiltrarPedidosPorListaDeProductos(listaDePedidos: Pedido[],listaDeProductos: Producto[])
    {
      let rta:Pedido[] = [];

      if(listaDePedidos && listaDeProductos)
      {
        listaDeProductos.forEach(element =>
        {
          const listaDePedidosFiltrada = PedidosService.FiltrarPorProducto(listaDePedidos,element.id) as Pedido[];

          if(listaDePedidosFiltrada && listaDePedidosFiltrada.length > 0)
          {
            rta.push(...listaDePedidosFiltrada);
          }
        });
      }

      return rta;
    }

    static ObtenerCantidadTotalDePedidosDeUnProducto(listaDePedidos:Pedido[],idDeProducto:number)
    {
      let rta:number = 0;
      let listaFiltrada:Pedido[] = [];
      if(listaDePedidos && idDeProducto)
      {
        listaFiltrada = this.FiltrarPorProducto(listaDePedidos,idDeProducto) as Pedido[];

        listaFiltrada.forEach(element =>
        {
          rta += element.cantidad;
        });

      }

      return rta;
    }

    static ObtenerCantidadDeVecesDeUnProducto(listaDePedidos:Pedido[],idDeProducto:number)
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

    static ObtenerListaDeRowInputDePedidos(listaDePedidos: Pedido[],listaDeProductos:Producto[]): RowInput[]|undefined {

      let rta:RowInput[]|undefined = undefined;

      if(listaDePedidos)
      {
        rta = [];

        listaDeProductos.forEach(element =>
        {
          const listaDePedidosFiltrada = PedidosService.FiltrarPorProducto(listaDePedidos,element.id) as Pedido[];
          const cantidad = PedidosService.ObtenerCantidadDeVecesDeUnProducto(listaDePedidosFiltrada,element.id);
          if(listaDePedidosFiltrada && listaDePedidosFiltrada.length > 0 && cantidad > 0)
          {
            rta?.push([cantidad,element.nombre,element.precio,cantidad * element.precio]);
          }

        });


      }

      return rta;
    }

    public static CalcularImporteTotal(listaDePedidos:Pedido[],listaDeProductos:Producto[])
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



    public static ObtenerListaDeItems(listaDePedidos:Pedido[],listaDeProductos:Producto[])
    {
      let rta:{descripcion:string,cantidad:number,precio:number,total:number}[] = [];

      if(listaDePedidos)
      {
        listaDeProductos.forEach(element =>
          {
            const listaDePedidosFiltrada = PedidosService.FiltrarPorProducto(listaDePedidos,element.id) as Pedido[];
            const cantidad = PedidosService.ObtenerCantidadDeVecesDeUnProducto(listaDePedidosFiltrada,element.id);
            if(listaDePedidosFiltrada && listaDePedidosFiltrada.length > 0 && cantidad > 0)
            {
              rta?.push({descripcion:element.nombre,cantidad:cantidad,precio:element.precio,total:element.precio * cantidad});
            }

          });
      }

      return rta;
    }

    async crearPedido(cliente_id: string, direccion: string, total: number, latitud?: number, longitud?: number) {
    const { data, error } = await this.supabase
      .from('pedidos_delivery')
      .insert([{
        cliente_id,
        direccion,
        total,
        latitud,
        longitud,
        estado: 'pendiente',
        fecha_creacion: new Date()
      }]);

    if (error) console.error('Error al crear pedido:', error.message);
    return data;
  }

  async listarPedidosPendientes() {
    const { data } = await this.supabase
      .from('pedidos_delivery')
      .select('*')
      .eq('estado', 'pendiente');
    return data;
  }

  async confirmarPedido(id: number, tiempoEstimado: number, delivery_id: string) {
    const { data, error } = await this.supabase
      .from('pedidos_delivery')
      .update({ estado: 'confirmado', tiempo_estimado: tiempoEstimado, delivery_id })
      .eq('id', id);
    if (error) console.error(error.message);
    return data;
  }

  async marcarEntregado(id: number) {
    const { data, error } = await this.supabase
      .from('pedidos_delivery')
      .update({ estado: 'entregado' })
      .eq('id', id);
    if (error) console.error(error.message);
    return data;
  }

}
