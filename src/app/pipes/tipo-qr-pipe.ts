import { Pipe, PipeTransform } from '@angular/core';
import { TipoQr } from '../enums/tipo-qr';

@Pipe({
  name: 'tipoQr'
})
export class TipoQrPipe implements PipeTransform {

  transform(value: number): unknown {
    return TipoQr[value];
  }

}
