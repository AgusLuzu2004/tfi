import { EstadoPedido } from "../enums/estado-pedido";

export interface Pedido {
    id: number;
    idDeOrden: number;
    idDeProducto: number;
    cantidad: number;
    fecha: Date;
    estado: EstadoPedido;
}
