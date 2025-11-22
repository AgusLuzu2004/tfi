import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'estadoOrdenDelivery'
})
export class EstadoOrdenDeliveryPipe implements PipeTransform {

  transform(value: number): unknown {
    return 1;
  }

}
