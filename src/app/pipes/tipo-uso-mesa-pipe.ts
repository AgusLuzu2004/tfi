import { Pipe, PipeTransform } from '@angular/core';
import { TipoDeUsoMesa } from '../enums/tipo-de-uso-mesa';

@Pipe({
  name: 'tipoUsoMesa'
})
export class TipoUsoMesaPipe implements PipeTransform {

  transform(value: number): unknown {
    return TipoDeUsoMesa[value];
  }

}
