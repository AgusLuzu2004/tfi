import { Pipe, PipeTransform } from '@angular/core';
import { EstadoUsuario } from '../enums/estado-usuario';

@Pipe({
  name: 'estadoUsuario',
  standalone: true
})
export class EstadoUsuarioPipe implements PipeTransform {

  transform(value: EstadoUsuario): unknown {
    return EstadoUsuario[value];
  }

}
