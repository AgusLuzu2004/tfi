import { Pipe, PipeTransform } from '@angular/core';
import { EstadoOrdenDelivery } from '../enums/estado-orden-delivery';
import { PedidoDeliveryEstado } from '../enums/pedido-delivery-estado';

@Pipe({
  name: 'estadoPedidoDelivery'
})
export class EstadoPedidoDeliveryPipe implements PipeTransform {

  transform(value: number): unknown {
    return PedidoDeliveryEstado[value];
  }

}
