import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, EventEmitter, HostListener, Input, OnDestroy, OnInit, Output, QueryList, Renderer2, ViewChild, ViewChildren } from '@angular/core';
import { IonCard, IonButton,IonIcon, IonLabel, IonBadge, IonCardHeader, IonCardContent, IonCardTitle, IonCardSubtitle, IonImg } from '@ionic/angular/standalone';

import { Producto } from 'src/app/interface/producto';
import { Gesture, GestureController } from '@ionic/angular';

import { FotoProductoService } from 'src/app/services/foto-producto-service';
import { FotoProducto } from 'src/app/interface/foto-producto';
import { CurrencyPipe, DecimalPipe, TitleCasePipe } from '@angular/common';
import { Subscription } from 'rxjs';
import { Ocasion } from 'src/app/enums/ocasion';
import { Posicion } from 'src/app/enums/posicion';

@Component({
  selector: 'app-card-producto',
  templateUrl: './card-producto.component.html',
  styleUrls: ['./card-producto.component.scss'],
  standalone: true,
  imports: [
    IonCard, IonButton, IonIcon, IonLabel, IonBadge,
    IonCardHeader,IonCardContent,IonCardTitle,IonCardSubtitle,
    IonImg,TitleCasePipe,CurrencyPipe,DecimalPipe
]
})
export class CardProductoComponent  implements OnInit,AfterViewInit,OnDestroy {

  private startX = 0;
  private startY = 0;
  private threshold = 50;

  @ViewChild('nextBtn', { static: false }) nextBtn!: ElementRef<HTMLButtonElement>;
  @ViewChild('prevBtn', { static: false }) prevBtn!: ElementRef<HTMLButtonElement>;

  @ViewChild('card', { read: ElementRef }) card: ElementRef|undefined;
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

  @Input() producto: Producto|null = null;
  @Input() ActualizarPosicion!: EventEmitter<Posicion>;
  @Input() listaDeImages: FotoProducto[] = [];
  @Input() ocasion: Ocasion = Ocasion.Indeterminado;
  @Input() eventoActualizar: EventEmitter<Producto> = new EventEmitter<Producto>();
  @Output() eventoError: EventEmitter<any> = new EventEmitter<any>();
  @Output() eventoClickCard: EventEmitter<Producto> = new EventEmitter<Producto>();
  @ViewChildren('carouselItem') carouselItem!: QueryList<ElementRef<HTMLElement>>;
  subcipcion: Subscription;
  subEvento: Subscription|undefined;
  indexActual: number = 0;
  posicionDelDispositivo:Posicion = Posicion.Indeterminado;

  @Input() idCarrusell: string = 'carouselExampleAutoplaying' + Math.floor(Math.random() * 1000);
  attDataBsTarget: string = '#' + this.idCarrusell;


  constructor(private fotoProductoSer:FotoProductoService,
    private renderer:Renderer2,
    private cd:ChangeDetectorRef,
    private gestureCtrl: GestureController
  ) 
  { 
    console.log("this.idCarrusell:",this.idCarrusell);
    this.subcipcion = this.eventoActualizar.subscribe((data: Producto) => {
    
      this.ActualizarProducto(data);

    });
  }

  async ngOnInit() 
  {
    try 
    {
      this.subEvento = this.ActualizarPosicion.subscribe(this.ActualizarEventoPosicion.bind(this));
      this.listaDeImages = [];
      setTimeout(async () => {
        this.listaDeImages = await this.TraerListaDeFotos(this.producto as Producto);
      }, 0);
      
    } catch (error) 
    {
      
    }
  }

  async ngOnDestroy() 
  {
    this.subEvento?.unsubscribe();
    this.subcipcion?.unsubscribe();
  }

  private async ActualizarEventoPosicion(posicion:Posicion)
  {
    // this.ocasion = ocasion;
    this.posicionDelDispositivo = posicion;
    // console.log("ActualizarEvento card:",this.ocasion);

    if(this.posicionDelDispositivo === Posicion.Derecha)
    {
      this.onSwipeRight();
      // console.log("Derecha");
    }else{
      if(this.posicionDelDispositivo === Posicion.Izquierda)
      {
        this.onSwipeLeft();
        // console.log("Izquierda");
      }
    }
  }
  
  async ngAfterViewInit() 
  {
    try 
    {

      this.listaDeImages = await this.TraerListaDeFotos(this.producto as Producto);
    } catch (error:any) 
    {
      
    }
  }

  async ActualizarProducto(unProducto:Producto)
  {

    try 
    {
      console.log("this.carouselItem:",this.carouselItem);
      this.listaDeImages = await this.TraerListaDeFotos(unProducto);
     
      
      this.cd.detectChanges();
    } catch (error) 
    {
      // console.log("error:",error);
      this.eventoError.emit(error);
    }
  }
  private async TraerListaDeFotos(unProducto:Producto)
  {
    let lista:FotoProducto[] = [];

    try 
    {
  
        const {data,error} = await this.fotoProductoSer.FiltrarPorIdProductoBD(unProducto.id as number);
        lista = await this.fotoProductoSer.DeserializarLista(data) as FotoProducto[];
        console.log("this.listaDeImages:",lista);
    } catch (error:any) 
    {
      console.log("error:",error);
      throw new Error("Error al obtener la lista de fotos " + error.message);
    }

    return lista;
  }

  OnClickCard() 
  {
    this.eventoClickCard.emit(this.producto as Producto);
  }


  async OnClickBtnNext() 
  {
    const indexSiguiente = this.indexActual+1;
    const indexAnterior = this.indexActual;
    console.log("this.indexActual:",this.indexActual);
    console.log("indexAnterior:",indexAnterior);
    console.log("indexSiguiente:",indexSiguiente);
    console.log("this.carouselItem.toArray():",this.carouselItem.toArray());
    if(this.indexActual >= 0 && indexSiguiente < this.listaDeImages.length)
    {
      console.log("indexSiguiente:",indexSiguiente);
      console.log("Bajo:",this.indexActual);
      this.renderer.setStyle(this.carouselItem.toArray()[indexAnterior].nativeElement,'visibility','hidden');
      //Animacio de la imagen

      await setTimeout(() => {
        // Fade in la imagen siguiente
        this.renderer.setStyle(this.carouselItem.toArray()[indexSiguiente].nativeElement,'visibility','visible');
        this.indexActual = indexSiguiente;
      }, 500);

      this.indexActual = indexSiguiente;
    }
  }

  OnClickBtnBack() 
  {
    const indexAnterior = this.indexActual-1;
    
    if(this.indexActual > 0 && indexAnterior >= 0)
    {
      
        console.log("Entoreeeeeeeeeeeeeeeeeeeeeeee");
        this.renderer.setStyle(this.carouselItem.toArray()[indexAnterior].nativeElement,'visibility','hidden');
        this.renderer.setStyle(this.carouselItem.toArray()[this.indexActual].nativeElement,'visibility','visible');
        this.indexActual = indexAnterior;
    }
  }

  onSwipeLeft() 
  {
    this.nextBtn.nativeElement.click();
  }

  onSwipeRight() {
    
    this.prevBtn.nativeElement.click();
  }
    

}
