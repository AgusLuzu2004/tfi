import { Injectable } from '@angular/core';
import * as L from 'leaflet'

@Injectable({
  providedIn: 'root'
})
export class MapaService 
{
  private map!: L.Map;
  private marcadores: L.Marker[] = [];


  constructor()
  {
  
  }

  CrearMapa(elementId: string, lat: number, lng: number, zoom: number = 13) 
  {
    let map: L.Map;
    map = L.map(elementId).setView(L.latLng(lat, lng), zoom);
    this.CargarTiles(map); // por defecto mapa claro
    this.map = map;



    return map;
  }

  MacarLinea(
    map: L.Map,
    listaDeMarcadores: [[number, number]],
    color: string = 'red',
    weight: number = 5,
    opacity: number = 0.5,
    mensaje: string = 'Ruta de entrega'
  )
  {
    L.polyline(listaDeMarcadores, { color: color, weight: weight, opacity: opacity })
    .addTo(map)
    .bindPopup(mensaje);
  }
  

  

//   {s}	- Subdominio - (a, b, c)	a 
// {z}	- Nivel de zoom	- 12
// {x} -	Coordenada - X (columna)	2233
// {y} -	Coordenada - Y (fila)	1345

  CargarTiles(map: L.Map)
  {
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
  }

  CargarTilesDark(map: L.Map)
  {
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CartoDB',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(map);
  }

  AgendarMarcador(map: L.Map, lat: number, lng: number)
  {
    const marker = L.marker([lat, lng]).addTo(map);
    this.marcadores.push(marker);
  }



  async obtenerDireccion(lat: number, lng: number): Promise<string> {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`;

    try {
      const respuesta = await fetch(url);
      const data = await respuesta.json();
      return data.display_name || 'Dirección desconocida';
    } catch (error) {
      console.error('Error al obtener dirección:', error);
      return 'Dirección no disponible';
    }
  }

  MostrarMarcador(marker: L.Marker,mensaje:string)
  {
    marker.bindPopup(mensaje
    ).openPopup();
  }

  CentrarEn(map:L.Map,lat: number, lng: number, zoom: number = 15) {
    map.setView([lat, lng], zoom);
  }

  LimpiarMarkers(map:L.Map) {
    this.marcadores.forEach(m => map.removeLayer(m));
    this.marcadores = [];
  }

  
  public get Mapa(): L.Map  
  {
    return this.map;
  }

  public get IdMapa(): string
  {
    return this.map.getContainer().id;
  }

  public get ListaDeMarcadores(): L.Marker[]
  {
    return this.marcadores;
  }

  public get UltimoMarcador(): L.Marker|undefined
  {
    let rta:L.Marker|undefined;

    if(this.marcadores.length > 0)
    {
      rta = this.marcadores[this.marcadores.length - 1];
    }
    
    return rta;
  }

  get UbicacionBuenosAires():{latitude: number, long: number}
  {
    return {latitude: -34.6037, long: -58.3816};
  }

  get UbicacionAvellaneda(): { lat: number; lng: number } {
    return { lat: -34.6637, lng: -58.3647 }; // coordenadas reales aproximadas de Avellaneda
  }

  get UbicacionAvellanedaMitre750(): { latitude: number; long: number } {
    return { latitude: -34.6623, long: -58.3658 };
  }


  
}
