import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, OnInit, Output, Renderer2 } from '@angular/core';
//import { DatePickerModule } from 'primeng/datepicker';
import {IonTitle, IonDatetime, IonLabel, IonItem, IonDatetimeButton, IonModal, IonButton} from '@ionic/angular/standalone';
import { BtnCerrarComponent } from '../btn-cerrar/btn-cerrar.component';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AlertService } from 'src/app/services/alert';
import { ReservaService } from 'src/app/services/reserva';
import { Usuario } from 'src/app/class/usuario';
import { Auth } from 'src/app/services/auth';
import { UsuarioService } from 'src/app/services/usuario';
import { NgStyle } from '@angular/common';
import { InputComponent } from '../input/input.component';
import { SolicitudReservaService } from 'src/app/services/solicitud-de-reserva-service';

@Component({
  selector: 'app-alta-reserva',
  templateUrl: './alta-reserva.component.html',
  styleUrls: ['./alta-reserva.component.scss'],
  imports:[NgStyle ,InputComponent,
    IonTitle, BtnCerrarComponent, IonDatetime, IonLabel, IonItem, IonDatetimeButton, IonModal, IonButton, ReactiveFormsModule
  ]
})
export class AltaReservaComponent  implements OnInit,AfterViewInit {

  @Output() eventoCerrar:EventEmitter<any> = new EventEmitter();
 
  formularioReserva!:FormGroup;
  dateTimeMin!: string
  maxDate: string;

  constructor(private renderer:Renderer2,private cd:ChangeDetectorRef,
    private fb : FormBuilder, 
    private alertService:AlertService,private solicitudReservaService:SolicitudReservaService,
    private reservaService:ReservaService, private usuarioService:UsuarioService, private authService:Auth) 
    { 
      const hoy = new Date();
      const max = new Date();

      max.setDate(hoy.getDate() + 15); // +15 días

    // Ionic espera formato ISO (AAAA-MM-DD)
      this.maxDate = max.toISOString().split('T')[0];

    }

  ngOnInit() {
    const now = new Date(Date.now());
    if (now.getMinutes() < 30) now.setMinutes(30);
    else now.setMinutes(60);
    now.setHours(now.getHours() - now.getTimezoneOffset() / 60);
    now.setSeconds(0);
    now.setMilliseconds(0);

   
    this.dateTimeMin = now.toISOString();
    console.log(this.dateTimeMin);
    this.formularioReserva = this.fb.group({
      fechaHora: [this.dateTimeMin, [Validators.required]],
      // cantidadDePersonas: [1, [Validators.required]],
    });
  }

  ngAfterViewInit() {

    try 
    {
      const datePicker = document.getElementById("picker") as any;
      console.log("datePicker:",datePicker);
      setTimeout(() => {
        const time = datePicker
          ?.shadowRoot.children[3];

          const headerTime = time.children[0];
          console.log("headerTime:",headerTime);
          const slot = headerTime.children[0];
          console.log("slot:",slot);
          slot.textContent = 'Hora';
          this.cd.detectChanges();

          // this.renderer.setAttribute(slot,'textContent','Hora');
          // this.cd.detectChanges();

    
     
        },300);
    } catch (error) 
    {
      console.log("error:",error);
      
    }
  


  }



  async onSubmit() {
    try {

      if (this.formularioReserva.invalid)
        {
          throw new Error('Selecciona una fecha válida');
        } 

      const fecha = new Date(this.formularioReserva.value.fechaHora);
      console.log("fecha:",fecha.toTimeString().slice(0, 8));


      const usuario = await this.ObtenerUsuarioLog();
      await this.solicitudReservaService.CrearUno(usuario.id,fecha,fecha);
      this.cd.detectChanges();
      await this.alertService.MostrarMensajeOk(
        'Éxito',
        'La solicitud de reserva se ha registrado correctamente. Recibirá un mail una vez que sea confirmada.'
      );
      this.eventoCerrar.emit();
    } catch (error: any) {
      await this.alertService.MostrarError('Error', error.message);
    }
  }

  onClickBtnCerrar() {
    this.eventoCerrar.emit();
  }

  private async ObtenerUsuarioLog()
    {
      let email:string|undefined;
      let usuario:Usuario|undefined;
      try 
      {
        const {data,error} = await this.authService.getSesion();
        email = data?.session?.user?.email;
        const respuesta = await this.usuarioService.TraerUnoPorEmailBD(email as string);
        const dataUsuario = respuesta.data as any[];
        usuario = await this.usuarioService.DeserializarUno(dataUsuario[0]) as Usuario;
  
      } catch (error) 
      {
        throw new Error("Error al obtener los datos del usuario");
      }
  
      return usuario;
    }
}
