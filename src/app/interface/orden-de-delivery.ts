import { EstadoOrden } from "../enums/estado-orden";
import { EstadoOrdenDelivery } from "../enums/estado-orden-delivery";

export interface OrdenDeDelivery {
    id: number;
    idDeSolicitudDePedidoDeDelivery: number;
    idDeEmpleado: number;
    idDeChatRoom: number;
    estado:EstadoOrdenDelivery;
}