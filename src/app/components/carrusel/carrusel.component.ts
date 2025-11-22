import { NgStyle } from '@angular/common';
import { Component, ElementRef, HostListener, Input, OnInit, ViewChild } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';


@Component({
  selector: 'app-carrusel',
  templateUrl: './carrusel.component.html',
  styleUrls: ['./carrusel.component.scss'],
  imports: [NgStyle,
    IonIcon,IonContent
  ],
})
export class CarruselComponent  implements OnInit {

  private startX = 0;
  private startY = 0;
  private threshold = 50;

  @Input() listaDeFotos:any[] = [];
  @Input() titulo:string = 'Carrusel';
  @Input()  estilos: { [klass: string]: any; }|null|undefined;
  @Input() idCarrusel:string = 'carrusel' + '-' + this.RandomString(10);
  @Input() estilosImg: { [klass: string]: any; }|null|undefined;

  @ViewChild('nextBtn', { static: false }) nextBtn!: ElementRef<HTMLButtonElement>;
  @ViewChild('prevBtn', { static: false }) prevBtn!: ElementRef<HTMLButtonElement>;
  
  @HostListener('touchstart', ['$event']) async onTouchStart(event: any)
  {
 this.startX = event.touches[0].clientX;
    this.startY = event.touches[0].clientY;
  }

  @HostListener('touchend', ['$event']) onTouchEnd(event: any)
  {
    const endX = event.changedTouches[0].clientX;
    const endY = event.changedTouches[0].clientY;

      // Diferencias
      const diffX = endX - this.startX;
      const diffY = endY - this.startY;
  
      // Si el movimiento fue más horizontal que vertical
      if (Math.abs(diffX) > Math.abs(diffY)) {
        if (diffX > this.threshold) {
          console.log('👉 Deslizó hacia la derecha');
          this.onSwipeRight();
        } else if (diffX < -this.threshold) {
          console.log('👈 Deslizó hacia la izquierda');
          this.onSwipeLeft();
        }
      }
  }
  
  public attDataBsTarget = '#' + this.idCarrusel;
  


  constructor() { 
    console.log("this.idCarrusel:",this.idCarrusel);
  }

  ngOnInit() {
    console.log("this.idCarrusel:",this.idCarrusel);
  }

  private RandomString(length: number): string {
    let result = '';
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
  }

  onSwipeLeft() 
  {
    this.nextBtn.nativeElement.click();
  }

  onSwipeRight() {
    
    this.prevBtn.nativeElement.click();
  }

}
