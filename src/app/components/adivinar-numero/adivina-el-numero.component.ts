import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonInput, IonButton } from '@ionic/angular/standalone';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { EstadoJuego } from 'src/app/enums/estado-juego';
import { OpcionPPT } from 'src/app/interface/opcion-ppt';
import { AlertService } from 'src/app/services/alert';
import { BtnCerrarComponent } from "../btn-cerrar/btn-cerrar.component";

import { Juego } from 'src/app/interface/juego';
import { JuegoService } from 'src/app/services/juego-service';
import { PartidaService } from 'src/app/services/partida';
import { environment } from 'src/environments/environment';
import { Roles } from 'src/app/enums/roles';
import { UsuarioService } from 'src/app/services/usuario';
import { Auth } from 'src/app/services/auth';
import { OrdenService } from 'src/app/services/orden-service';
import { Orden } from 'src/app/interface/orden';
import { Usuario } from 'src/app/class/usuario';
import { Partida } from 'src/app/interface/partida';
import { DescuentoService } from 'src/app/services/descuento-service';
import { Descuento } from 'src/app/interface/descunto';
import { InputComponent } from "../input/input.component";
@Component({
  selector: 'app-adivina-el-numero',
  templateUrl: './adivina-el-numero.component.html',
  styleUrls: ['./adivina-el-numero.component.scss'],
  imports: [FormsModule, IonContent, IonHeader, IonTitle, IonToolbar, 
    IonInput, IonButton, BtnCerrarComponent, InputComponent,
  ReactiveFormsModule]
})
export class AdivinaElNumeroComponent 
{

  jugadorUsuarioOpcionActual: OpcionPPT|null = null;
  resultadoDelJuego: EstadoJuego|null = null;
  @Output() eventoBtnCerrar: EventEmitter<void> = new EventEmitter<void>();
  juegoActual:Juego|undefined;
  usuario:Usuario|undefined;
  ordenActual:Orden|undefined;
  listaDePartidas:Partida[] = [];
  cantidadDeIntentos:number = 0;
  numeroElegido:FormControl = new FormControl('', [Validators.required, Validators.min(1), Validators.max(100)]);
  frmGroup: FormGroup = new FormGroup({
    numeroElegido: this.numeroElegido
  });
  
   constructor(private alertService: AlertService,private juegoSer: JuegoService,
      private partidaSer: PartidaService,private auth:Auth,private usuarioServ:UsuarioService,
      private ordenServ:OrdenService,private descuentoServ:DescuentoService,

    ) 
    {
  
    }

  async ngOnInit() 
  {
    try 
    {
      this.juegoActual = await this.TraerJuegoActual() as Juego;
      this.usuario = await this.TraerUsuario() as Usuario;
      this.ordenActual = await this.TraerOrdenActual() as Orden;
      this.listaDePartidas = await this.TraerListaDePartida() as Partida[];
      this.cantidadDeIntentos = this.listaDePartidas.length as number;
    } catch (error:any) 
    {
      this.alertService.MostrarError('Error','Error al obtener el juego');
    }
  }

  numeroSecreto = Math.floor(Math.random() * 100) + 1; // número del 1 al 100
  estadoJuego:EstadoJuego|null = null;
  mensaje = '';

  async verificar() 
  {
  


    if(this.numeroElegido.valid)
    {
      this.estadoJuego = EstadoJuego.Perdedor;
      if (this.numeroElegido.value === this.numeroSecreto) 
        {
    
          this.mensaje = '🎉 ¡Correcto! Adivinaste el número';
          await this.alertService.MostrarMensajeOk('Estado Juego',this.mensaje);
          this.estadoJuego = EstadoJuego.Ganador;
        } else if (this.numeroElegido.value < this.numeroSecreto) {
          this.mensaje = '🔼 El número es mayor';
          this.alertService.MostrarInfo('Estado Juego',this.mensaje);
          
        } else {
          this.mensaje = '🔽 El número es menor';
          this.alertService.MostrarInfo('Estado Juego',this.mensaje);
        }
    
        try 
        {
          this.listaDePartidas = await this.TraerListaDePartida() as Partida[];
          this.cantidadDeIntentos = this.listaDePartidas.length as number;

          await this.partidaSer.CrearUno(this.ordenActual?.id as number,
            this.juegoActual?.id as number,
            this.estadoJuego,new Date());
    
          if(this.cantidadDeIntentos > 0 && this.cantidadDeIntentos <= 1 && 
            this.estadoJuego === EstadoJuego.Ganador && this.usuario?.perfil === Roles.Cliente
          )
          {
            const porcentaje = await this.ObtenerDescuentos();
            if(porcentaje > 0)
            {
              await this.CrearUnDescuento(porcentaje);
              await this.alertService.MostrarMensajeOk(
                'Descuento Ganado',
                'Felicidades! Ganaste un descuento! de ' + porcentaje + '%'
              );
            }
          }
    
        } catch (error) 
        {
          this.alertService.MostrarError('Error','No se pudo guardar el juego');
        }
    }
    
  }

  reiniciar() {
    this.numeroSecreto = Math.floor(Math.random() * 100) + 1;
    this.frmGroup.reset();
    this.mensaje = '';
  }

  
  private async TraerJuegoActual()
  {
    let juego:Juego|undefined;
    try
    {
      const {data,error} = await this.juegoSer.TraerUnoPorNombreBD("adivina el numero");
      const dataJuego = data as any[];
      juego = await JuegoService.DeserializarUno(dataJuego[0]) as Juego;

    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return juego;
  }

  private async TraerOrdenActual()
  {
    let rta:Orden|undefined;

    try 
    {
      if(!this.usuario)
      {
        throw new Error("Error al obtener el usuario");
      }
      
      const {data,error} = await this.ordenServ.FiltrarIdDelClienteBD(this.usuario?.id);
      const dataOrden = data as any[];
      const listaDeserializada = await OrdenService.DeserializarLista(dataOrden) as Orden[];
      rta = OrdenService.TraerOrdenActiva(listaDeserializada) as Orden;
    } catch (error:any) 
    {
      console.log("error:",error);
      throw new Error("Error al obtener el usuario " + error.message);
    }

    return rta;
  }

  private async TraerUsuario()
  {
    let usuario;
    try
    {
      const dataUser = await this.auth.getSesion();
      if(!dataUser?.data?.session?.user)
      {
        throw new Error("Error al obtener la session del usuario");
      }
      const {data, error} = await this.usuarioServ.TraerUnoPorEmailBD(dataUser.data.session.user.email as string);
      const dataUsuario = data as any[];
      usuario = await this.usuarioServ.DeserializarUno(dataUsuario[0]) as Usuario;
    } catch (error)
    {
      throw error;
    }

    return usuario;
  }

  private async TraerListaDePartida()
  {
    let lista:Partida[] = [];
    try
    {
      const {data,error} = await this.partidaSer.FiltrarIdDeOrdenBD(this.ordenActual?.id as number);
      const dataPartida = data as any[];
      const listaDeserializada = await PartidaService.DeserializarLista(dataPartida) as Partida[];
      lista = PartidaService.FiltrarPorJuego(listaDeserializada,this.juegoActual?.id as number) as Partida[];
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de partidas " + error.message);
    }

    return lista;
  }

  private async ObtenerDescuentos()
  {
    let porcentaje:number = 0;
    let cantidadDeIntentos:number = (await this.TraerListaDePartida())?.length as number;
    let cantidadDePartidasGanadas = 0;
    cantidadDePartidasGanadas = PartidaService.FiltrarPorEstado(this.listaDePartidas,EstadoJuego.Ganador)?.length as number;
  
    if(cantidadDePartidasGanadas > 0 && cantidadDeIntentos <= 1)
    {
      porcentaje = 0.15;
    }
    
    

    return porcentaje;
  }

  private async CrearUnDescuento(porcentaje:number)
  {
    let descuento:Descuento|undefined;
    try
    {
      await this.descuentoServ.CrearUno(this.ordenActual?.id as number,
        this.juegoActual?.id as number,
        porcentaje);
      
      
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }

    return descuento;
  }

  onClickBtnCerrar() 
  {
      this.eventoBtnCerrar.emit();
  }
}
