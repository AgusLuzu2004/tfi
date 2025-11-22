import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class FechaService {
 

  constructor() { }


  public static GenerarFechaEntre(inicio: Date, fin: Date): Date 
  {
    inicio.setHours(8, 30, 0, 0);
    fin.setHours(18,30 , 0, 0);

    const inicioMs = inicio.getTime();
    const finMs = fin.getTime();
    
    const fechaRandomMs = inicioMs + Math.random() * (finMs - inicioMs);
    return new Date(fechaRandomMs);
  }

  public static GenerarHoraEntre(horaInicio: string, horaFin: string): Date {
    const [hInicio, mInicio] = horaInicio.split(':').map(Number);
    const [hFin, mFin] = horaFin.split(':').map(Number);
  
    const inicio = new Date();
    inicio.setHours(hInicio, mInicio, 0, 0);
  
    const fin = new Date();
    fin.setHours(hFin, mFin, 0, 0);
  
    const randomMs = inicio.getTime() + Math.random() * (fin.getTime() - inicio.getTime());
    const horaAleatoria = new Date(randomMs);
  
    // Formato HH:mm (ej: 14:35)
    return horaAleatoria;
  }

  public static formatearFecha(fecha: Date): string 
  {
    const dia = fecha.getDate().toString().padStart(2, '0');
    const mes = (fecha.getMonth() + 1).toString().padStart(2, '0');
    const anio = fecha.getFullYear();
    return `${dia}/${mes}/${anio}`;
  }

  static formatearHora(horaDeInicio: Date): string 
  {
    const horas = horaDeInicio.getHours().toString().padStart(2, '0');
    const minutos = horaDeInicio.getMinutes().toString().padStart(2, '0');
    const segundos = horaDeInicio.getSeconds().toString().padStart(2, '0');
    return `${horas}:${minutos}:${segundos}`;
  }

  public static formatearFechaConHora(fecha: Date): string 
  {
    const dia = fecha.getDate().toString().padStart(2, '0');
    const mes = (fecha.getMonth() + 1).toString().padStart(2, '0');
    const anio = fecha.getFullYear();
    const horas = fecha.getHours().toString().padStart(2, '0');
    const minutos = fecha.getMinutes().toString().padStart(2, '0');
    const segundos = fecha.getSeconds().toString().padStart(2, '0');
    return `${dia}/${mes}/${anio} ${horas}:${minutos}:${segundos}`;
  }

  public static StrConvertirDate(horaString: string): Date|undefined
  {
    let horaComoDate = undefined;
    if(horaString)
    {
      const [horas, minutos, segundos] = horaString.split(':').map(Number);
      horaComoDate = new Date();
      horaComoDate.setHours(horas, minutos, segundos, 0);
    }
    
    return horaComoDate;
  }
}
