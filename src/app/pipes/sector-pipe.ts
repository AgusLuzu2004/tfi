import { Pipe, PipeTransform } from '@angular/core';
import { Sector } from '../enums/sector';

@Pipe({
  name: 'sector'
})
export class SectorPipe implements PipeTransform {

  transform(value: number): unknown {
    return Sector[value];
  }

}
