import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';
import { SolicitudDePedidoDeDelivery } from '../interface/solicitud-de-pedido-de-delivery';
import { EstadoDeSolicitudReserva } from '../enums/estado-de-solicitud-reserva';
import { EstadoDeSolicitudDelivery } from '../enums/estado-de-solicitud-delivery';


@Injectable({
  providedIn: 'root'
})
export class SolicitudDePedidoService {

    static OrdenarPorFecha(lista: SolicitudDePedidoDeDelivery[], orden: 'asc' | 'desc') 
    {
        return lista.sort((a, b) => {
          const fechaA = new Date(a.fecha).getTime();
          const fechaB = new Date(b.fecha).getTime();
      
          if (orden === 'asc') {
            return fechaA - fechaB; // Más antigua primero
          } else {
            return fechaB - fechaA; // Más reciente primero
          }
        });
    }

  static FiltrarPorEmpleado(listaDeOrdenes: SolicitudDePedidoDeDelivery[], idDeEmpleado: number): SolicitudDePedidoDeDelivery[] {
    throw new Error('Method not implemented.');
  }
 
 

  private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'solicitud_de_pedido_de_delivery';
  
  constructor() 
  { 
    this.supabase = SupabaseService.supabaseClient;
  }

   async CrearUno(idDeCliente:number,latitud:number,longitud:number,fechaDeCreacion:Date = new Date(),
    estado = EstadoDeSolicitudDelivery.Solicitud)
    {
        const {data,error} = await this.supabase?.from(SolicitudDePedidoService.nombreDeLaTabla).insert([
        {
            id_de_cliente: idDeCliente,
            fecha: fechaDeCreacion,
            latitud: latitud.toString(),
            longitud: longitud.toString(),
            estado: estado,
        }
    ]);

    if(error)
    {
        throw new Error(error.message);
    }
    
    return data;
    }

    async ActualizarUno(id:number,fecha:Date = new Date()) 
    {
    
    const { data, error } = await this.supabase
        .from(SolicitudDePedidoService.nombreDeLaTabla)
        .update({
        fecha: fecha,
        })
        .eq('id', id); // filtra por id
    
    if (error)
        {
            throw new Error(error.message);
        }
    return data;
    }

    async ActualizarEstadoBD(id: number | undefined, estado: EstadoDeSolicitudDelivery) 
    {
    const { data, error } = await this.supabase
        .from(SolicitudDePedidoService.nombreDeLaTabla)
        .update({
            estado: estado,
        })
        .eq('id', id);
    
        if (error)
        {
            throw new Error(error.message);
        }
        return data;
    }
    
    async EliminarUno(id:number)
    {
    const {error} = await this.supabase?.from(SolicitudDePedidoService.nombreDeLaTabla).delete().eq('id',id);

    console.log("error:",error);
    if(!error)
    {
        throw new Error('Error al eliminar el SolicitudDePedidoDeDeliverys');
    }
    
    return error;
    }

    async CrearLista(lista:SolicitudDePedidoDeDelivery[])
    {
        let estado = false;

        if(lista)
        {
            for (let i = 0; i < lista.length; i++) 
            {
                try 
                {
                    await this.CrearUno(lista[i].idDeCliente,
                        lista[i].latitud,lista[i].longitud,lista[i].fecha);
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

    async EliminarLista(lista:SolicitudDePedidoDeDelivery[])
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
        return this.supabase?.from(SolicitudDePedidoService.nombreDeLaTabla).select('*');
    }

    TraerUnoPorIdBD(id: any)
    {
        return this.supabase?.from(SolicitudDePedidoService.nombreDeLaTabla).select('*').eq('id',id);
    }

    FiltrarIdDeUsuarioBD(idDeUsuario:number)
    {
        return this.supabase?.from(SolicitudDePedidoService.nombreDeLaTabla).select('*').eq('id_de_cliente',idDeUsuario);
    }

    FiltrarPorEstadoBD(estado:EstadoDeSolicitudDelivery)
    {
        return this.supabase?.from(SolicitudDePedidoService.nombreDeLaTabla).select('*').eq('estado',estado);
    }

    public static  DeserializarUno(dataSolicitudDePedidoDeDeliverys:any):SolicitudDePedidoDeDelivery|undefined
    {
        let unSolicitudDePedidoDeDelivery:SolicitudDePedidoDeDelivery|undefined;

        const latitud = parseFloat(dataSolicitudDePedidoDeDeliverys.latitud);
        const longitud = parseFloat(dataSolicitudDePedidoDeDeliverys.longitud);

        if(dataSolicitudDePedidoDeDeliverys)
        {
            unSolicitudDePedidoDeDelivery = 
            {
                id: dataSolicitudDePedidoDeDeliverys.id, 
                idDeCliente: dataSolicitudDePedidoDeDeliverys.id_de_cliente,
                fecha: new Date(dataSolicitudDePedidoDeDeliverys.fecha),
                latitud: latitud,
                longitud: longitud,
                estado: dataSolicitudDePedidoDeDeliverys.estado,
            }
        }

        return unSolicitudDePedidoDeDelivery;
    }

    public static DeserializarLista(data: any): SolicitudDePedidoDeDelivery[]
    {
        let rta:SolicitudDePedidoDeDelivery[] = [];
        let unSolicitudDePedidoDeDelivery:SolicitudDePedidoDeDelivery|undefined;
        if(data)
        {
            for (let index = 0; index < data.length; index++) 
            {
                unSolicitudDePedidoDeDelivery = this.DeserializarUno(data[index]);
                rta.push(unSolicitudDePedidoDeDelivery as SolicitudDePedidoDeDelivery);
            }
        }

        return rta;
    }

    static TraerUnoPorId(listaDeSolicitudDePedidoDeDeliveryss: SolicitudDePedidoDeDelivery[], idDeSolicitudDePedidoDeDeliverys: number):SolicitudDePedidoDeDelivery|undefined {
    
        let rta:SolicitudDePedidoDeDelivery|undefined;

        if(listaDeSolicitudDePedidoDeDeliveryss)
        {
            rta = listaDeSolicitudDePedidoDeDeliveryss.find(SolicitudDePedidoDeDeliverys => SolicitudDePedidoDeDeliverys.id === idDeSolicitudDePedidoDeDeliverys);
        }

        return rta;
    }


    static FiltrarPorEstado(listaDeserializada: SolicitudDePedidoDeDelivery[], estado: EstadoDeSolicitudDelivery) 
    {
        let rta:SolicitudDePedidoDeDelivery[] = [];

        if(listaDeserializada)
        {
            rta = listaDeserializada.filter(SolicitudDePedidoDeDelivery => SolicitudDePedidoDeDelivery.estado === estado);
        }

        return rta;
    }

    public static get TablaNombre()
    {
        return SolicitudDePedidoService.nombreDeLaTabla;
    }



}
