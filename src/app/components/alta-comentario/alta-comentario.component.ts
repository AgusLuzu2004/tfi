import { NgStyle } from '@angular/common';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonButton, IonTextarea, IonTitle } from '@ionic/angular/standalone';
import { BtnCerrarComponent } from '../btn-cerrar/btn-cerrar.component';

@Component({
  selector: 'app-alta-comentario',
  templateUrl: './alta-comentario.component.html',
  styleUrls: ['./alta-comentario.component.scss'],
  imports: [ReactiveFormsModule,FormsModule,IonTextarea,NgStyle,IonButton,
    IonTitle,BtnCerrarComponent
  ],
})
export class AltaComentarioComponent  implements OnInit,OnDestroy {




  @Input() titulo:string = "Alta de comentario";
  @Input() btnCerrar:Boolean = true;
  @Input() comentarioControl:FormControl = new FormControl("", [Validators.required]);
  @Input() placeholder:string = "Escribe aquí tu comentario";
  @Input() estilosIonTextarea:{[klass:string]:any}|null|undefined;

  @Output() enviarComentarioEvent = new EventEmitter<string>();
  @Output() errorDeEnvioComentarioEvent = new EventEmitter<string>();
  @Output() cerrarComponenteEvent = new EventEmitter<string>();
  @Output() comentarioInvalidoEvent = new EventEmitter<any>();
  @Output() eventoCancelar = new EventEmitter<string>();

  form:FormGroup = new FormGroup({
    comentario: this.comentarioControl
  });


  constructor() { }

  ngOnInit() 
  {
    console.log("comentarioControl:",this.comentarioControl);
  }

  ngOnDestroy() 
  {

  }


  enviarComentario() 
  {
    try 
    {
      console.log("comentarioControl:",this.form.value.comentario);
      if(!this.form.valid)
      {
        this.comentarioInvalidoEvent.emit(this.form.value.comentario);
        return;
      }
      
      this.enviarComentarioEvent.emit(this.form.value.comentario);
    
    } catch (error:any) 
    {
      this.errorDeEnvioComentarioEvent.emit(error);
    }
  }

  onClickCerrar() 
  {
    this.cerrarComponenteEvent.emit();
  }

  onClickBtnCancelar() 
  {
    this.eventoCancelar.emit();
  }

}
