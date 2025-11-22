import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { IonButton, IonTitle } from '@ionic/angular/standalone';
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
import { NgStyle } from '@angular/common';

@Component({
  selector: 'app-ppt-juego',
  templateUrl: './ppt-juego.component.html',
  styleUrls: ['./ppt-juego.component.scss'],
  imports: [
    IonButton,
    BtnCerrarComponent, IonTitle,
    NgStyle
]
})
export class PptJuegoComponent  implements OnInit {


  jugadorUsuarioOpcionActual: OpcionPPT|null = null;
  jugadorRivalOpcionActual:  OpcionPPT|null = null;
  listaDeOpciones: OpcionPPT[] = [
    {id:1,nombre: 'Papel', fotoUrl: '../../../assets/opcion/papel.jpg'},
    {id:2,nombre: 'Tijera', fotoUrl: '../../../assets/opcion/tijera.jpg'},
    {id:3,nombre: 'Piedra', fotoUrl: '../../../assets/opcion/piedra.jpg'}
  ];;
  listaDeOpcionesView: any[] = [];
  colores: string[] = ['var(--green)','var(--yellow)','var(--red-bright)'];
  resultadoDelJuego: EstadoJuego|null = null;
  @Output() eventoBtnCerrar: EventEmitter<void> = new EventEmitter<void>();
  juegoActual:Juego|undefined;
  usuario:Usuario|undefined;
  ordenActual:Orden|undefined;
  listaDePartidas:Partida[] = [];
  cantidadDeIntentos:number = 0;


  constructor(private aletrtService: AlertService,private juegoSer: JuegoService,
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
      this.listaDeOpcionesView = await this.CrearListaView(this.listaDeOpciones,this.colores);
      
    } catch (error:any) 
    {
      this.aletrtService.MostrarError('Error','Error al obtener el juego');
    }
  }

  async onClickOpcion(opcionElegida: OpcionPPT) 
  {
    let porcentaje:number = 0;
    let estadoJuego:EstadoJuego;
    try 
    {
      if(opcionElegida)
      {
        this.jugadorUsuarioOpcionActual = opcionElegida;
        this.jugadorRivalOpcionActual = PptJuegoComponent.SimularJugadorMaquina(this.listaDeOpcionesView);
        this.resultadoDelJuego = PptJuegoComponent.ObtenerResultadoDelJuego
        (this.jugadorUsuarioOpcionActual, this.jugadorRivalOpcionActual);
        this.listaDePartidas = await this.TraerListaDePartida() as Partida[];
        this.cantidadDeIntentos = this.listaDePartidas.length as number;
        
      

        if(this.resultadoDelJuego == EstadoJuego.Ganador)
        {
          if(this.cantidadDeIntentos > 0 && this.cantidadDeIntentos <= 1 
            && this.usuario?.perfil === Roles.Cliente )
          {
            porcentaje = await this.ObtenerDescuentos();
            if(porcentaje > 0)
            {
              await this.CrearUnDescuento(porcentaje);
              await this.aletrtService.MostrarMensajeOk(
                'Descuento Ganado',
                'Felicidades! Ganaste un descuento! de ' + porcentaje + '%'
              );
            }
          }else{
            await this.aletrtService.MostrarMensajeOk(
              'Ganaste!',
              '¡Felicidades! ¡Ganaste!'
            );
          }

        }

        if(this.resultadoDelJuego == EstadoJuego.Perdedor)
        {
          await this.aletrtService.MostrarError(
            'Perdiste',
            '¡Perdiste!'
          );
        }else{
          if(this.resultadoDelJuego == EstadoJuego.Empate)
            {
              await this.aletrtService.MostrarInfo(
                'Empate',
                '¡Empate!'
              );
            }
        }

        await this.partidaSer.CrearUno(this.ordenActual?.id as number,
          this.juegoActual?.id as number,
          this.resultadoDelJuego,new Date());
      }
    } catch (error:any) 
    {
      await this.aletrtService.MostrarError(
        'Error',
        error.message
      );
    }
  }


  private static SimularJugadorMaquina(lista: OpcionPPT[])
  {
    let unaOpcion = this.TraerUnaOpcionRandom(lista);
    return unaOpcion;
  }

  private static TraerUnaOpcionRandom(lista: OpcionPPT[]): OpcionPPT
  {
    let numeroAleatorio = Math.floor(Math.random() * lista.length);
    return lista[numeroAleatorio];
  }

  private static ObtenerResultadoDelJuego(opcionUsuario: OpcionPPT, opcioRival: OpcionPPT)
  {
    let resultado: EstadoJuego;
    let resultadoDeLafuncion = null;

    resultado = EstadoJuego.Empate;

    if(opcionUsuario.nombre !== opcioRival.nombre)
    {
      resultadoDeLafuncion = this.ObtenerGanador(opcionUsuario, opcioRival);
      resultado = EstadoJuego.Perdedor;
      if(resultadoDeLafuncion)
      {
        resultado = EstadoJuego.Ganador;
      }
    }

    return resultado;
  }

  private static ObtenerGanador(opcionUno: OpcionPPT, opcionDos: OpcionPPT)
  {
    return (opcionUno.nombre.toLocaleLowerCase() == 'tijera' 
    && opcionDos.nombre.toLocaleLowerCase() == 'papel')  
   || (opcionUno.nombre.toLocaleLowerCase() == 'papel' 
    && opcionDos.nombre.toLocaleLowerCase() == 'piedra') 
    || (
      opcionUno.nombre.toLocaleLowerCase() == 'piedra' 
      && opcionDos.nombre.toLocaleLowerCase() == 'tijera'
    );
  }

  onClickBtnCerrar() 
  {
    this.eventoBtnCerrar.emit();
  }

  private async TraerJuegoActual()
  {
    let juego:Juego|undefined;
    try
    {
      const {data,error} = await this.juegoSer.TraerUnoPorNombreBD("piedra papel o tijera");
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
      porcentaje = 0.10;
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

  private async CrearListaView(lista:OpcionPPT[],colores:string[])
  {
    let listaView:any[] = [];

    if(lista)
    {
      for (let i = 0; i < lista.length; i++) 
      {
        listaView.push(this.CrearUnObjetoView(lista[i],colores[i]));
      }
    }

    return listaView;
  }

  CrearUnObjetoView(opcion:OpcionPPT,color:string)
  {
    let unObjeto:any;

    if(opcion)
    {
      unObjeto = 
      {
        id: opcion.id,
        nombre: opcion.nombre,
        fotoUrl: opcion.fotoUrl,
        color: color
      }
    }

    return unObjeto;
  }

  private TraerUnaOpcionPorId(lista:OpcionPPT[],id:number)
  {
    let rta:OpcionPPT|undefined;

    if(lista)
    {
      rta = lista.find(opcion => opcion.id === id);
    }

    return rta;
  }

  

}
