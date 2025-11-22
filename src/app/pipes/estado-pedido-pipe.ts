import { Pipe, PipeTransform } from '@angular/core';
import { EstadoPedido } from '../enums/estado-pedido';

@Pipe({
  name: 'estadoPedido'
})
export class EstadoPedidoPipe implements PipeTransform {

  transform(value: number): unknown {
    return EstadoPedido[value];
  }

}
