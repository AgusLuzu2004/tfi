import { Pipe, PipeTransform } from '@angular/core';
import { EstadoMesa } from '../enums/estado-mesa';

@Pipe({
  name: 'estadoMesa'
})
export class EstadoMesaPipe implements PipeTransform {

  transform(value: number): unknown {
    return EstadoMesa[value];
  }

}
