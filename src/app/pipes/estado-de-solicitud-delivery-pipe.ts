import { Pipe, PipeTransform } from '@angular/core';
import { EstadoDeSolicitudDelivery } from '../enums/estado-de-solicitud-delivery';

@Pipe({
  name: 'estadoDeSolicitudDelivery'
})
export class EstadoDeSolicitudDeliveryPipe implements PipeTransform {

  transform(value: number): unknown {
    return EstadoDeSolicitudDelivery[value];
  }

}
