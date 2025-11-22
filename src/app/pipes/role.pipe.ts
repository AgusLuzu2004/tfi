import { Pipe, PipeTransform } from '@angular/core';
import { Roles } from '../enums/roles';

@Pipe({
  name: 'role',
  standalone: true
})
export class RolePipe implements PipeTransform {

  transform(value: Roles): unknown {
    return Roles[value];
  }

}
