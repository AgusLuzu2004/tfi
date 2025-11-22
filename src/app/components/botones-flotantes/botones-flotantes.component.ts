import { NgStyle } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { Capacitor } from '@capacitor/core';
import { IonFab, IonFabButton, IonIcon,IonFabList } from '@ionic/angular/standalone';
import OneSignal from 'onesignal-cordova-plugin';
import { AlertService } from 'src/app/services/alert';
import { Auth } from 'src/app/services/auth';


@Component({
  selector: 'app-botones-flotantes',
  templateUrl: './botones-flotantes.component.html',
  styleUrls: ['./botones-flotantes.component.scss'],
  imports: [
    IonIcon, IonFab, IonFabButton, IonFabList,
    NgStyle
]
})
export class BotonesFlotantesComponent  implements OnInit {




  // Contenedor de botones flotantes
  @Input()  sideList: 'start' | 'end' | 'top' | 'bottom' = 'bottom';
  @Input()  fabSlot: 'fixed' | 'bottom' | 'top' = 'fixed';
  @Input()  fabVertical: 'top' | 'bottom' | 'center' = 'bottom';
  @Input()  fabHorizontal: 'start' | 'end' | 'center' = 'end';
  
  // Botones
  @Input() btnCamara: boolean = false;
  @Input() btnQr: boolean = false;
  @Input() btnAccesoUsuarios: boolean = false;
  @Input() btnGaleria: boolean = false;
  @Input() btnEncuesta: boolean = false;
  @Input() btnOrden: boolean = false;
  @Input() btnAccesoJuegos: boolean = false;
  @Input() btnPedirProducto: boolean = false;
  @Input() btnAccesoChat: boolean = false;
  @Input() btnCrear: boolean = false;
  @Input() btnBack: boolean = false;
  @Input() btnCrearCliente: boolean = false;
  @Input() btnEstadisticas: boolean = false;
  @Input() btnListaDeEspera: boolean = false;
  @Input() btnAccesoMenu: boolean = false;
  @Input() btnCerrarSesion: boolean = false;
  @Input() btnAltaReserva: boolean = false;
  @Input() btnAltaDelivery: boolean = false;
  @Input() btnDescargar: boolean = false;
  @Input() btnSolicitud: boolean = false;
  @Input() btnMostrarPedidoDelivery: boolean = false;
  @Input() btnMostrarMapa: boolean = false;

  // Eventos
  @Output() camaraClick = new EventEmitter<void>();
  @Output() qrClick = new EventEmitter<void>();
  @Output() accesoUsuariosClick = new EventEmitter<void>();
  @Output() galeriaClick = new EventEmitter<void>();
  @Output() encuestaClick = new EventEmitter<void>();
  @Output() ordenClick = new EventEmitter<void>();
  @Output() accesoJuegosClick = new EventEmitter<void>();
  @Output() accesoChatClick = new EventEmitter<void>();
  @Output() crearClick = new EventEmitter<void>();
  @Output() pedirProductoClick = new EventEmitter<void>();
  @Output() backClick = new EventEmitter<void>();
  @Output() crearClienteClick = new EventEmitter<void>();
  @Output() estadisticasClick = new EventEmitter<void>();
  @Output() listaDeEsperaClick = new EventEmitter<void>();
  @Output() clickAccesoMenu: EventEmitter<void> = new EventEmitter<void>();
  @Output() cerrarSesionClick: EventEmitter<void> = new EventEmitter<void>();
  @Output() eventoAltaReserva: EventEmitter<void> = new EventEmitter<void>();
  @Output() eventoAltaDelivery: EventEmitter<void> = new EventEmitter<void>();
  @Output() eventoDescargar: EventEmitter<void> = new EventEmitter<void>();
  @Output() eventoAccesoSolicitudes: EventEmitter<void> = new EventEmitter<void>();
  @Output() eventoMostrarPedidoDelivery: EventEmitter<void> = new EventEmitter<void>();
  @Output() eventoMostrarMapa: EventEmitter<void> = new EventEmitter<void>();





 



  constructor(private auth:Auth,private router:Router,private alertService:AlertService) { }

  ngOnInit() 
  {
  }

  OnClickBtnCamara() { 
    this.camaraClick.emit(); 
  }
  
  OnClickBtnQr() { 
    this.qrClick.emit(); 
  }

  OnClickBtnAccesoUsuarios() { 
    this.accesoUsuariosClick.emit(); 
  }
  
  OnClickBtnGaleria() { 
    this.galeriaClick.emit(); 
  }
  
  OnClickBtnEncuesta() 
  { 
    this.encuestaClick.emit(); 
  }

  OnClickBtnOrden() 
  { 
    this.ordenClick.emit(); 
  }


  OnClickBtnAccesoJuegos() {
    this.accesoJuegosClick.emit();
  }

  OnClickBtnAccesoChat() {
    this.accesoChatClick.emit();
  }

  OnClickBtnCrear() 
  {
    this.crearClick.emit();
  }

  OnClickBtnPedirProducto() 
  {
    this.pedirProductoClick.emit();
  }

  OnClickBtnBack() 
  {
    this.backClick.emit();
  }

  OnClickBtnCrearCliente() 
  {
    this.crearClienteClick.emit();
  }

  OnClickBtnEstadisticas() 
  {
    this.estadisticasClick.emit();
  }

  OnClickBtnListaDeEspera() 
  {
    this.listaDeEsperaClick.emit();
  }

  OnClickBtnAccesoMenu() 
  {
    this.clickAccesoMenu.emit();
  }

  async cerrarSession()
  {
    let respuesta = null;
    try
    {
      respuesta = await this.alertService.MostrarQuestion(
        "Cerrar sesión",
        "¿Está seguro que desea cerrar la sesión?",
        'Cerrar sesión',
        'Cancelar');

      if(respuesta?.isConfirmed)
      {
        const error = await this.auth.signOut();
        console.log("error:",error);
        if (Capacitor.isNativePlatform())
        { 
          OneSignal.logout();
        }
        this.cerrarSesionClick.emit();
        await this.router.navigate(['/iniciar-secion']);
      }
    } catch (error)
    {
      this.alertService.MostrarError(
        "Error al cerrar sesión",
        'No se pudo cerrar la sesión. Por favor, intente nuevamente más tarde.');
    }
  }

  onClickBtnAltaReserva() 
  {
    this.eventoAltaReserva.emit();
  }

  onClickBtnDelivery() 
  {
    this.eventoAltaDelivery.emit();
  }

  onClickBtnDescargar() 
  {
    this.eventoDescargar.emit();
  }

  onClickBtnAccesoSolicitudes() 
  {
    this.eventoAccesoSolicitudes.emit();
  }

  onClickBtnMostrarPedidoDelivery() 
  {
    this.eventoMostrarPedidoDelivery.emit();
  }

  onClickBtnMostrarMapa() 
  {
    this.eventoMostrarMapa.emit();
  }

}
