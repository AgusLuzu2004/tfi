import { Pipe, PipeTransform } from '@angular/core';
import { TipoMesa } from '../enums/tipo-mesa';

@Pipe({
  name: 'tipoMesa'
})
export class TipoMesaPipe implements PipeTransform {

  transform(value: number): unknown {
    return TipoMesa[value];
  }

}
