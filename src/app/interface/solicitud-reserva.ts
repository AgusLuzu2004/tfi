import { EstadoDeSolicitudReserva } from "../enums/estado-de-solicitud-reserva";

export interface SolicitudReserva
{
    id:number;
    fechaDeCreacion:Date;
    idDeCliente:number;
    // cantidadDePersonas:number;
    fechaDeReserva:Date;
    horaDeReserva:Date;
    estado:EstadoDeSolicitudReserva;
}