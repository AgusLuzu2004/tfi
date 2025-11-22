import { NgStyle } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonInput,IonItem,IonIcon } from '@ionic/angular/standalone';

@Component({
  selector: 'app-input',
  templateUrl: './input.component.html',
  styleUrls: ['./input.component.scss'],
  imports: [
    IonInput,FormsModule,ReactiveFormsModule,
    IonItem,IonIcon,NgStyle
  ]
})
export class InputComponent  implements OnInit {

  @Input() type: string;
  @Input() frmControlName: string|number|null;
  @Input() label: string = '';
  @Input() icon: string|undefined;
  @Input() eyeIcon: boolean;
  @Input() autocomplete: string|undefined;
  @Input() frmGrupo: any;
  @Input() placeholder: any;
  

  isPasswordVisible : boolean;
  @Input() estilosIonItem: { [klass: string]: any; }|null|undefined;
  @Input() estilosIonInput: { [klass: string]: any; }|null|undefined;
  @Input() estilosFrm: { [klass: string]: any; }|null|undefined;
  
  
  constructor() 
  { 
    this.eyeIcon = false;
    this.isPasswordVisible  = false;
    this.type = 'text';
    this.frmControlName = null;
    this.frmGrupo = null;
   
  }

  Mostrar() 
  {
    this.isPasswordVisible  = !this.isPasswordVisible ;

    this.type = 'password';
    if(this.isPasswordVisible )
    {
      this.type = 'text';
    }
  }

  ngOnInit() {
    console.log("this.frmGrupo:",this.frmGrupo?.controls);
  }

}
