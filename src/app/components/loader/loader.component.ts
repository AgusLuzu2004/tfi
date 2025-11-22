import { Component, Input, OnInit } from '@angular/core';

import { IonTitle,IonText } from '@ionic/angular/standalone';

@Component({
  selector: 'app-loader',
  templateUrl: './loader.component.html',
  styleUrls: ['./loader.component.scss'],
  imports: [
    IonTitle,IonText
  ]
})
export class LoaderComponent  implements OnInit {

  constructor() { }

  ngOnInit() {}

  @Input() message: string = 'Cargando';
  @Input() visible: boolean = false;

  // private async MostarLoading(callback: () => void,duracion:number)
  // {
  //   try {
      
  //     this.renderer.setStyle(this.divContenedor?.nativeElement,'display','none');
  //     this.loader = true;
  //     this.cd.detectChanges();

  //     await Promise.all([
  //       Promise.resolve(callback()), // Acción que querés ejecutar
  //       new Promise(resolve => setTimeout(resolve, duracion)) // Esperar al menos `duracion`
  //     ]);
  
  //     // Ocultar el loading
  //     this.loader = false;
  //     this.cd.detectChanges();
  //     this.renderer.setStyle(this.divContenedor?.nativeElement,'display','flex');
  //   } catch (error) 
  //   {
  //     throw new Error('Error al intentar mostrar el loading');
  //   }
  // }


}
