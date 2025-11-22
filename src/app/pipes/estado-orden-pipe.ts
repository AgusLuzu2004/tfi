import { Pipe, PipeTransform } from '@angular/core';
import { EstadoOrden } from '../enums/estado-orden';

@Pipe({
  name: 'estadoOrden'
})
export class EstadoOrdenPipe implements PipeTransform {

  transform(value: number): unknown {
    return EstadoOrden[value];
  }

}
