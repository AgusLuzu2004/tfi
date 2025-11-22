import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';
import { EstadoReserva } from '../enums/estado-reserva';
import { MesaService } from './mesa';
import { Reserva } from '../interface/reserva';
import { EstadoMesa } from '../enums/estado-mesa';
import { TipoDeUsoMesa } from '../enums/tipo-de-uso-mesa';
import { EmpleadoService } from './empleado-service';
import { ChatRoomService } from './chat-room-service';
import { OrdenService } from './orden-service';
import { ChatRoom } from '../interface/chat-room';
import { AlertService } from './alert';
import { FechaService } from './fecha.service';

@Injectable({
  providedIn: 'root',
})
export class ReservaService {
 

 
  protected supabase: SupabaseClient;
  private static nombreDeLaTabla = 'reserva';

  constructor(
    private mesaService: MesaService,
    private chatRoomService: ChatRoomService,
    private empleadoService: EmpleadoService,
    private ordenService: OrdenService,
    private alertService: AlertService
  ) {
    this.supabase = SupabaseService.supabaseClient;
  }

  async CrearUno(
    fecha: Date,
    idDeCliente: number,
    idDeMesa: number,
    hora: Date,
    estado: EstadoReserva = EstadoReserva.Pendiente
  ) {
    const { data, error } = await this.supabase
      .from(ReservaService.nombreDeLaTabla)
      .insert([
        {
          fecha: fecha,
          iddecliente: idDeCliente,
          iddemesa: idDeMesa,
          hora: hora.toTimeString().slice(0, 8),
          estado: estado,
        },
      ]);

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async TraerLista() {
    const { data, error } = await this.supabase
      .from(ReservaService.nombreDeLaTabla)
      .select('*');

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async TraerPorId(id: number) {
    const { data, error } = await this.supabase
      .from(ReservaService.nombreDeLaTabla)
      .select('*')
      .eq('id', id);

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async BuscarPorUsuario(idDeCliente: number) {
    const { data, error } = await this.supabase
      .from(ReservaService.nombreDeLaTabla)
      .select('*')
      .eq('iddecliente', idDeCliente);

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async BuscarPorMesa(idDeMesa: number) {
    const { data, error } = await this.supabase
      .from(ReservaService.nombreDeLaTabla)
      .select('*')
      .eq('iddemesa', idDeMesa);

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async FiltrarPorEstadoBD(estado: EstadoReserva)
  {
    return await this.supabase?.from(ReservaService.nombreDeLaTabla).select('*').eq('estado', estado);
  }
  

  async ActualizarEstadoReserva(id: number, estado: EstadoReserva) {
    const { data, error } = await this.supabase
      .from(ReservaService.nombreDeLaTabla)
      .update({ estado: estado })
      .eq('id', id);

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async ActualizarMesaReserva(id: number, idDeMesa: number) {
    const { data, error } = await this.supabase
      .from(ReservaService.nombreDeLaTabla)
      .update({ iddemesa: idDeMesa })
      .eq('id', id);

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async CompletarReserva(usuarioId: number, mesaId: number, reservaId: number) {
    try {
      const listaDeEmpleados = await this.empleadoService.TraerLista();
      const listaDeEmpleadosDeserializados =
        await this.empleadoService.DeserializarLista(listaDeEmpleados.data);

      const listaDeOrdenes = await this.ordenService.TraerLista();
      const listaDeOrdenesDeserializados = await OrdenService.DeserializarLista(
        listaDeOrdenes.data
      );

      const listaDeCantidad = EmpleadoService.CantidadDeEmpleadoAtiendenOrden(
        listaDeEmpleadosDeserializados!,
        listaDeOrdenesDeserializados!
      );

      const empleadoMenor =
        EmpleadoService.BuscarLaElUsuarioConCantidadDeEmpleadoAtiendenOrde(
          listaDeCantidad
        );

      const data = await this.chatRoomService.CrearUno(new Date());

      const listaDeChatRooms = await this.chatRoomService.TraerTodos();
      const listaDeChatRoomsDeserializados =
        await ChatRoomService.DeserializarLista(listaDeChatRooms);
      const chatRoom = ChatRoomService.TraerElDeMayorId(
        listaDeChatRoomsDeserializados as ChatRoom[]
      );

      if (!chatRoom) {
        console.log('chatRoom:', chatRoom);
        throw new Error('Error al crear el chat room');
      }

      const orden = await this.ordenService.CrearUno(
        mesaId as number,
        usuarioId as number,
        empleadoMenor?.key?.id as number,
        chatRoom.id
      );

      const mesas = await this.mesaService.TraerLista();
      const mesasDeserializadas = await this.mesaService.DeserializarLista(
        mesas.data
      );
      const mesa = await MesaService.TraerUnoPorId(
        mesasDeserializadas,
        mesaId as number
      );

      if (!mesa) {
        throw new Error('Error al asignar la mesa');
      }

      mesa.estado = EstadoMesa.Ocupada;
      await this.mesaService.ActualizarEstadoBD(mesa.id, mesa.estado);
      await this.mesaService.ActualizarTipoDeUsoBD(
        mesa.id,
        TipoDeUsoMesa.Normal
      );
      await this.ActualizarEstadoReserva(reservaId, EstadoReserva.Completado);

      await this.alertService.MostrarMensajeOk(
        'Asignación de Mesa',
        'La mesa se ha asignado correctamente, La reserva ha sido completada'
      );
      const ordenDeserializada = await OrdenService.DeserializarUno(orden);

      if (!ordenDeserializada) return null;
      return ordenDeserializada;
    } catch (error: any) {
      this.alertService.MostrarError('Error', error.message);
      return null;
    }
  }

  static FiltrarPorEstado(reservas: Reserva[], estado: EstadoReserva) {
    return reservas.filter((reserva) => reserva.estado === estado);
  }

  static DeserializarUno(data: any): Reserva | undefined {
    let reserva: Reserva | undefined;
    if (data) {
      reserva = {
        id: data.id,
        fecha: new Date(data.fecha),
        idDeCliente: data.iddecliente,
        idDeMesa: data.iddemesa,
        hora: FechaService.StrConvertirDate(data.hora) as Date,
        estado: data.estado,
      };
    }
    return reserva;
  }

  static DeserializarLista(data: any[]): Reserva[] {
    const reservas: Reserva[] = [];
    for (let i = 0; i < data.length; i++) {
      const reserva = this.DeserializarUno(data[i]);
      if (reserva) {
        reservas.push(reserva);
      }
    }
    return reservas;
  }

  static FiltrarPorFecha(reservas: Reserva[], fecha: Date) {
    return reservas.filter((reserva) => 
      reserva.fecha.getDate() === fecha.getDate() &&
      reserva.fecha.getMonth() === fecha.getMonth() &&
      reserva.fecha.getFullYear() === fecha.getFullYear()
    );
  }

  static FiltrarPorHoraMayorOIgual(reservas: Reserva[], hora: Date) {
    const horaFiltro = hora.getHours();
  
    return reservas.filter((reserva) =>
      reserva.hora.getHours() >= horaFiltro
    );
  }

  static FiltrarPorMesa(listaReservas: Reserva[], idDeMesa: number) 
  {
    return listaReservas.filter((reserva) => reserva.idDeMesa === idDeMesa);
  }



  async ActualizarReservasMesas() {
    try {
      const reservas = await this.TraerLista();
      const reservasDeserializadas = ReservaService.DeserializarLista(reservas);
      console.log('reservasDeserializadas:', reservasDeserializadas);
      const reservasPendientes = ReservaService.FiltrarPorEstado(
        reservasDeserializadas,
        EstadoReserva.Pendiente
      );
      console.log('reservasPendientes:', reservasPendientes);
      const reservasActivas = ReservaService.FiltrarPorEstado(
        reservasDeserializadas,
        EstadoReserva.Pendiente
      );
      console.log('reservasActivas:', reservasActivas);

      const mesas = await this.mesaService.TraerLista();
      const mesasDeserializadas = await this.mesaService.DeserializarLista(
        mesas.data
      );

      for (const mesa of mesasDeserializadas) {
        if (
          mesa.estado === EstadoMesa.Disponible &&
          mesa.tipoDeUso === TipoDeUsoMesa.Reserva
        ) {
          const reservasActivasEnMesa = reservasActivas.filter(
            (reserva) => reserva.idDeMesa === mesa.id
          );
          if (
            !ReservaService.ReservaActivar(
              ReservaService.ReservaActiva(
                reservasActivasEnMesa[0].fecha,
                reservasActivasEnMesa[0].hora
              )
            )
          ) {
            await this.mesaService.ActualizarTipoDeUsoBD(
              mesa.id,
              TipoDeUsoMesa.Normal
            );
          }
        }
      }

      for (const reserva of reservasActivas) {
        const mesaDeserializada = mesasDeserializadas.find(
          (mesa) => mesa.id === reserva.idDeMesa
        );
        if (
          mesaDeserializada?.estado === EstadoMesa.Disponible &&
          mesaDeserializada?.tipoDeUso === TipoDeUsoMesa.Normal
        ) {
          if (
            ReservaService.ReservaActivar(
              ReservaService.ReservaActiva(reserva.fecha, reserva.hora)
            )
          ) {
            await this.mesaService.ActualizarTipoDeUsoBD(
              mesaDeserializada.id,
              TipoDeUsoMesa.Reserva
            );
          }
          if (
            ReservaService.ReservaArchivar(
              ReservaService.ReservaActiva(reserva.fecha, reserva.hora)
            )
          ) {
            await this.ActualizarEstadoReserva(
              reserva.id,
              EstadoReserva.Cancelado
            );
          }
        }}

        for (const reserva of reservasPendientes) {
          if (
            ReservaService.ReservaArchivar(
              ReservaService.ReservaActiva(reserva.fecha, reserva.hora)
            )
          ) {
            await this.ActualizarEstadoReserva(
              reserva.id,
              EstadoReserva.Cancelado
            );
          }
        }
      }
     catch (error: any) {
      await this.alertService.MostrarError('Error', error.message);
    }
  }
  static ReservaActiva(fecha: Date, hora: Date) {
    const fechaDate = new Date(fecha);
    const horaDate = new Date(hora);
    const timestampReserva: Date = new Date(
      fechaDate.getFullYear(),
      fechaDate.getMonth(),
      fechaDate.getDate(),
      horaDate.getHours(),
      horaDate.getMinutes(),
      horaDate.getSeconds()
    );

    const diff = new Date().getTime() - timestampReserva.getTime();
    return diff;
  }

  static ReservaActivar(diff: number) {
    console.log('Checkeando activacion de reserva:', diff / (1000 * 60));
    if (Math.abs(diff) < 45 * 60 * 1000) {
      return true;
    } else {
      return false;
    }
  }
  static ReservaArchivar(diff: number) {
    console.log('Checkeando archivacion de reserva:', diff / (1000 * 60));
    if (diff > 45 * 60 * 1000) {
      return true;
    } else {
      return false;
    }
  }

  static TraerUnoPorId(listaDeserializada: Reserva[], id: number)
  {
    let reserva:Reserva|undefined;

    if(listaDeserializada)
    {
      reserva = listaDeserializada.find(reserva => reserva.id === id);
    }

    return reserva;
  }

  static TraerElDeMayorId(listaDeReservas: Reserva[]) 
  {
    let rta:Reserva|undefined;
    let mayorId:number = 0;
    let flag = false;

    if(listaDeReservas)
    {
      for (let index = 0; index < listaDeReservas.length; index++) 
      {
        if(listaDeReservas[index].id > mayorId || !flag)
        {
          rta = listaDeReservas[index];
          mayorId = rta.id;
          flag = true;
        }
      }
    }

    return rta;
  }

  
}
