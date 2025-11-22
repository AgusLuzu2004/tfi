import { PedidoDeliveryEstado } from "../enums/pedido-delivery-estado";

export interface PedidoDelivery
{
  id:number;
  idDeSolicitudDePedidoDeDelivery:number;
  idDeProducto:number;
  cantidad:number;
  estado:PedidoDeliveryEstado;
}