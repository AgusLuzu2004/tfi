
import { EstadoDeSolicitudDelivery } from "../enums/estado-de-solicitud-delivery";
import { Direccion } from "./direccion";

export interface SolicitudDePedidoDeDelivery {
    id: number;
    fecha: Date;
    idDeCliente: number;
    latitud: number;
    longitud: number;
    estado:EstadoDeSolicitudDelivery;
}