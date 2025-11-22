import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { BtnCerrarComponent } from "../btn-cerrar/btn-cerrar.component";
import { IonButton, IonTitle } from "@ionic/angular/standalone";
import { Juego } from 'src/app/interface/juego';
import { JuegoService } from 'src/app/services/juego-service';
import { AlertService } from 'src/app/services/alert';
import { NgStyle, UpperCasePipe } from '@angular/common';
import { AdivinaElNumeroComponent } from "../adivinar-numero/adivina-el-numero.component";
import { PptJuegoComponent } from "../ppt-juego/ppt-juego.component";
import { MayorMenorJuegoComponent } from '../mayor-menor-juego/mayor-menor-juego.component';

@Component({
  selector: 'app-menu-juegos',
  templateUrl: './menu-juegos.component.html',
  styleUrls: ['./menu-juegos.component.scss'],
  imports: [BtnCerrarComponent, IonTitle, IonButton, NgStyle, AdivinaElNumeroComponent, PptJuegoComponent, MayorMenorJuegoComponent, UpperCasePipe],
})
export class MenuJuegosComponent  implements OnInit {


  colores: string[] = ['var(--green)','var(--yellow)','var(--red-bright)'];
  popUpAdivinarNumero: boolean = false;
  popUpPPT: boolean = false;
  popUpMayorMenor: boolean = false;
  listaJuegosView: any[] = [];;
  listaJuegos: Juego[] = [];
  @Output() eventoCerrar:EventEmitter<any> = new EventEmitter();


  constructor(private juegoService:JuegoService,
    private alertService:AlertService,
  ) {
    
  }

  async ngOnInit() 
  {
    try 
    {
      this.listaJuegos = await this.TraerListaDeJuegos();
      this.listaJuegosView = await this.CrearListaView(this.listaJuegos,this.colores);
  
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  onClickBtnJuego(unJuego: Juego) 
  {
    if(unJuego.nombre.toLocaleLowerCase() === 'piedra papel o tijera')
    {
      this.popUpPPT = true;
    }else if(unJuego.nombre.toLocaleLowerCase() === 'mayor o menor'){
      this.popUpMayorMenor = true;
    } else {
      this.popUpAdivinarNumero = true;
    }
  }

  onClickBtnCerrar() 
  {
    this.eventoCerrar.emit();
  }

  private async TraerListaDeJuegos()
  {
    let lista:Juego[] = [];

    try 
    {
      const {data,error} = await this.juegoService.TraerLista();
      lista = JuegoService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de juegos " + error.message);
    }

    return lista;
  }

  private async CrearListaView(lista:Juego[],colores:string[])
  {
    let listaView:Juego[] = [];

    if(lista)
    {
      for (let i = 0; i < lista.length; i++) 
      {
        listaView.push(this.CrearUnObjetoView(lista[i],colores[i]));
      }
    }

    return listaView;
  }

  CrearUnObjetoView(juego:Juego,color:string)
  {
    let unObjeto:any;

    if(juego)
    {
      unObjeto = 
      {
        id: juego.id,
        nombre: juego.nombre,
        fotoUrl: juego.fotoUrl,
        color: color
      }
    }

    return unObjeto;
  }

  onClickBtnCerrarPPT() 
  {
    this.popUpPPT = false;
  }

  onClickBtnCerrarAdivinar() 
  {
    this.popUpAdivinarNumero = false;
  }

  onClickBtnCerrarMayorMenor() 
  {
    this.popUpMayorMenor = false;
  }

}
