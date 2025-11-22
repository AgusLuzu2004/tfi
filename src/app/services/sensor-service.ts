import { EventEmitter, Injectable } from '@angular/core';
import { Ocasion } from '../enums/ocasion';
import { Subscription } from 'rxjs';
import { SituacionTelefono } from '../enums/situacion-telefono';
import { Posicion } from '../enums/posicion';

@Injectable({
  providedIn: 'root'
})
export class SensorService {

  umbral = 8; // Sensibilidad para detectar movimiento (X e Y)
  umbralZ = 8; // Límite para saber si el teléfono está apoyado o levantado
  umbralY = 11; // Sensibilidad para detectar movimiento (Y)
  umbralX = 8; // Sensibilidad para detectar movimiento (X)
  aceleracion:any;
  rotacion:DeviceMotionEventRotationRate | null = null;
  derecha:number;
  izquierda:number;
  ocacion:Ocasion;
  eventoActualizar:EventEmitter<Ocasion> = new EventEmitter<Ocasion>();
  subscription: Subscription | undefined;
  situacionTelefono:SituacionTelefono = SituacionTelefono.Apoyado;
  posicionDelDispositivo:Posicion = Posicion.Indeterminado;

  constructor() 
  { 
    this.aceleracion = null;
    this.rotacion = null;
    this.derecha = 0;
    this.izquierda = 0;
    this.ocacion = Ocasion.Indeterminado;
  }
  
  
  public AniadirEvento(pFunc: (ocasion: Ocasion) => void)
  {
    // Suscribís la función pasada al EventEmitter
    this.subscription = this.eventoActualizar.subscribe(pFunc);
  
    // Agregás el listener del movimiento
    window.addEventListener('devicemotion', (event) => {
      const ocasion = this.DetectarMovimiento(event);
      this.eventoActualizar.emit(ocasion); // Emitís el evento
    });
  }

  public RemoverEvento()
  {
    window.removeEventListener('devicemotion', this.DetectarMovimiento.bind(this));
    this.subscription?.unsubscribe();
  }

  // accelHandler = await Motion.addListener('accel', event => {
  //   console.log('Device motion event:', event);
  // });

  // window.addEventListener('devicemotion', this.alarmaService.DetectarMovimiento.bind(this.alarmaService));
  // window.removeEventListener('devicemotion', this.alarmaService.DetectarMovimiento.bind(this.alarmaService));
  
  public DetectarMovimiento(event: DeviceMotionEvent)
  {
    this.posicionDelDispositivo = Posicion.Indeterminado;
    if(event)
    {
      this.rotacion = event.rotationRate;
      this.aceleracion = event.accelerationIncludingGravity;
      const aceleracionNormal = event.acceleration;
      const x = aceleracionNormal?.x as number;
      const y = aceleracionNormal?.y as number;
      const z = aceleracionNormal?.z as number;
      const xAccel = this.aceleracion?.x as number;
      const yAccel = this.aceleracion?.y as number;
      const zAccel = this.aceleracion?.z as number;
      // console.log("aceleracionNormal x:",aceleracionNormal?.x);
      // console.log("aceleracionNormal y:",aceleracionNormal?.y);
      // console.log("aceleracionNormal z:",aceleracionNormal?.z);

      if(y > x)
      {
        if(y > 5)
        {
          console.log("y:",y);
          if(yAccel > this.umbralY)
          {
            this.posicionDelDispositivo = Posicion.Arriba;
            console.log("Hacia arriba");
          }else{
            this.posicionDelDispositivo = Posicion.Abajo;
            console.log("abajo");
          }
        }

      }else{
        if(x > y)
        {
          if(x > 5)
          {
            console.log("x:",x);
            if(xAccel > this.umbralX)
            {
              this.posicionDelDispositivo = Posicion.Derecha;
              console.log("Hacia la derecha");
            }else{
              this.posicionDelDispositivo = Posicion.Izquierda;
              console.log("Hacia la izquierda");
            }
             
          }
        }
      }
    }

    return this.ocacion;
  }

  public DeterminarOcasion(x:any,y:any,z:any)
  {
    let ocacion:Ocasion = Ocasion.Indeterminado;
    this.posicionDelDispositivo = Posicion.Indeterminado;

    console.log("aca: ");
    if(y && x  && z)
    {
        if(z < this.umbralZ)
        {
          console.log('esta levantado');
          this.situacionTelefono = SituacionTelefono.Levantado;

          
        }else{
          console.log('esta apoyado');
          this.situacionTelefono = SituacionTelefono.Apoyado;
        }

        if(this.situacionTelefono == SituacionTelefono.Levantado)
        {

          if((x > this.umbral || x < -this.umbral) || (y > this.umbral || y < -this.umbral))
          {
            if(x > y)
            {
              if(x > this.umbralX)
                {
                  this.posicionDelDispositivo = Posicion.Izquierda;
                }else{

                  console.log("-this.umbralX:",-this.umbralX);
                  if(x < -this.umbralX)
                  {
                    this.posicionDelDispositivo = Posicion.Derecha;
                  }
                }
            }else{
              if(y > this.umbralY)
                {
                  this.posicionDelDispositivo = Posicion.Arriba;
                }

                // if(y )
                //   {
                //     this.posicionDelDispositivo = Posicion.Abajo;
                //   }
            }
          }
        }

        if(x > this.umbral || y > this.umbral)
        {
          // if(y > x )
          // {
          //   ocacion = Ocasion.Vertical;
          //   console.log('vertical');
          // }else{
          //   ocacion = Ocasion.Horizontal;
          //   console.log('horizontal');
          // }
          

        }
        console.log("X:",x);
        console.log("Y:",y);
        console.log("Z:",z);
        console.log("this.posicionDelDispositivo:",this.posicionDelDispositivo);
        console.log("this.situacionTelefono:",this.situacionTelefono);
    }

    return ocacion;
  }

  public get OcacionDelDispositivo()
  {
    return this.ocacion;
  }

  public get SituacionTelefono()
  {
    return this.situacionTelefono;
  }

  public get PosicionDelDispositivo()
  {
    return this.posicionDelDispositivo;
  }
}
