import { EstadoReserva } from "../enums/estado-reserva";

export interface Reserva
{
  id:number;
  fecha:Date;
  idDeCliente:number;
  idDeMesa:number;
  hora:Date;
  estado:EstadoReserva;
}