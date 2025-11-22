import { Pipe, PipeTransform } from '@angular/core';
import { Dias } from '../enums/dias';
import { Meses } from '../enums/meses';

@Pipe({
  name: 'fecha',
  standalone: true
})
export class FechaPipe implements PipeTransform {

  transform(value: Date|undefined): unknown {
    if (value) {
      const dia = value.getDate();
      const diaDeLaSemana = value.getDay();
      const mes = value.getMonth();
      const anio = value.getFullYear();
      const horas = value.getHours().toString().padStart(2, '0');
      const minutos = value.getMinutes().toString().padStart(2, '0');
      const segundos = value.getSeconds().toString().padStart(2, '0');


      return FechaPipe.ObtenerDiaDeLaSemana(diaDeLaSemana) + ' ' + dia + ' ' + 
      FechaPipe.ObtenerMes(mes) + ' de ' + anio + ' ' + horas + ':' + minutos + ':' + segundos;
    }

    return null;
  }

  private static ObtenerDiaDeLaSemana(dia: number)
  {
    return Dias[dia];
  }

  private static ObtenerMes(mes: number)
  {
    return Meses[mes];
  }

}
