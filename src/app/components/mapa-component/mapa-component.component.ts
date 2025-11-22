import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnInit, Output, Renderer2, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormsModule } from '@angular/forms';
import { IonButton, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { RegistroComponent } from "src/app/components/registro/registro.component";
import { Roles } from 'src/app/enums/roles';
import { EstadoUsuario } from 'src/app/enums/estado-usuario';
import { AlertService } from 'src/app/services/alert';
import { UsuarioService } from 'src/app/services/usuario';
import { Router } from '@angular/router';
import { Auth } from 'src/app/services/auth';
import { Usuario } from 'src/app/class/usuario';
import { BotonesFlotantesComponent } from "src/app/components/botones-flotantes/botones-flotantes.component";
import { LoaderComponent } from "src/app/components/loader/loader.component";
import { InputComponent } from 'src/app/components/input/input.component';
import { MapaService } from 'src/app/services/mapa-api-service';
import L from 'leaflet';
import { BtnCerrarComponent } from '../btn-cerrar/btn-cerrar.component';
@Component({
  selector: 'app-mapa-component',
  templateUrl: './mapa-component.component.html',
  styleUrls: ['./mapa-component.component.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, 
    FormsModule, RegistroComponent, BotonesFlotantesComponent, LoaderComponent,
  InputComponent,IonButton,BtnCerrarComponent]
})
export class MapaComponentComponent  implements OnInit {

  @Input() idDeMapa:string = "mapa";
  @Input() marcadores:[[number, number]] = [[-34.6037, -58.3816]];
  @Input() agendarMarcador = this.AgendarMarcador;
  @Input() btnMarcarUbicacion = true;


  loader: Boolean = false;
  ubicacionBuenosAires: {latitude: number, long: number}|undefined;
  mapa: L.Map|undefined;
  ubicacionMarcada: L.LatLng|undefined;


  @Output() eventoClickMapa: EventEmitter<any> = new EventEmitter();
  @Output() eventoClickBotonMarcarUbicacion: EventEmitter<any> = new EventEmitter();
  @Output() eventoBtnCerrar: EventEmitter<any> = new EventEmitter();

  @ViewChild('divContenedor',{static:true}) divContenedor: ElementRef|undefined;
  estiloContenedor: { [klass: string]: any; }|null|undefined;
  

  
  constructor(private usuarioService: UsuarioService, 
    private router: Router, private alertService: AlertService, 
    private auth: Auth, private renderer: Renderer2, 
  private mapaService:MapaService ) { 

  }

  async ngOnInit() 
  {
    if(!this.btnMarcarUbicacion)
    {
      this.estiloContenedor = {'width': '95vw','height': '85vh'};
    }

    if(this.marcadores && this.marcadores.length > 0)
    {
      this.marcadores.forEach(async (element:[number, number]) => 
        {
          const lat = element[0];
          const lng = element[1];
          this.mapaService.AgendarMarcador(this.mapa as L.Map,lat,lng);
          const lugar = await  this.mapaService.obtenerDireccion(lat,lng);
          console.log("lugar:",lugar);
          this.mapaService.MostrarMarcador(this.mapaService.UltimoMarcador as L.Marker,lugar);
          this.mapaService.MacarLinea(this.mapa as L.Map,this.marcadores,'red',5,0.5,'Ruta de entrega');
        });
    }
  }

  ngAfterViewInit() 
  {
    
    const modal = document.getElementById(this.idDeMapa);
    const coords = this.mapaService.UbicacionAvellanedaMitre750;
    this.mapa = this.mapaService.CrearMapa(this.idDeMapa, 
      this.mapaService.UbicacionBuenosAires.latitude,this.mapaService.UbicacionBuenosAires.long) as L.Map;
      
      this.mapa?.on('click', async (e: L.LeafletMouseEvent) => {
        await this.agendarMarcador(this.mapa as L.Map, e.latlng.lat, e.latlng.lng);
      });
      
    console.log("modal:",modal);
    modal?.addEventListener('shown.bs.modal',  () => {
      // Forzar una actualización del mapa al mostrar el modal
      setTimeout(() => {
        this.mapa?.invalidateSize();
      }, 1);
    });
  }

  private async AgendarMarcador(map: L.Map, lat: number, lng: number)
  {
    this.mapaService.LimpiarMarkers(map);
    this.mapaService.AgendarMarcador(map, lat, lng);
    this.ubicacionMarcada = L.latLng(lat, lng);
    const lugar = await  this.mapaService.obtenerDireccion(lat,lng);
    console.log("lugar:",lugar);
    this.mapaService.MostrarMarcador(this.mapaService.UltimoMarcador as L.Marker,lugar);
    
  }

  onClickBtnMarcarUbicacion() 
  {
    this.eventoClickBotonMarcarUbicacion.emit(this.ubicacionMarcada);
  }

  onBtnCerrarClick() 
  {
    this.eventoBtnCerrar.emit();
  }

  get map():L.Map|undefined
  {
    return this.mapa;
  }

 

}