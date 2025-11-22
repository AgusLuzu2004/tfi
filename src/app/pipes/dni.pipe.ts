import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'dni',
  standalone: true
})
export class DniPipe implements PipeTransform {

  transform(dni: string): unknown {

    let dniConPuntos: string = '';
    let primeraParteDni: string;
    let segundaParteDni: string;
    let terceraParteDni: string;

    if (dni && dni.length === 8)
    {
      primeraParteDni = dni.substring(0, 2);
      segundaParteDni = dni.substring(2, 5);
      terceraParteDni = dni.substring(5, 8);
      dniConPuntos = primeraParteDni + '.' + segundaParteDni + '.' + terceraParteDni;
    }
    return dniConPuntos;
  }

}
