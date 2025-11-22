import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'fechaReserva'
})
export class FechaReservaPipe implements PipeTransform {

  transform(value: string | Date | undefined, value2: string | Date | undefined, ...args: unknown[]): unknown {
    if (!value || !value2) return '';
    const fecha = new Date(value);
    const hora = new Date(value2);

    return `${fecha.getDate()}/${fecha.getMonth() + 1}/${fecha.getFullYear()} --- ${hora.getHours().toString().padStart(2, '0')}:${hora.getMinutes().toString().padStart(2, '0')}`
  }

}
