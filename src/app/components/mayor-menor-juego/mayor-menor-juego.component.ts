import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Usuario } from 'src/app/class/usuario';
import { EstadoJuego } from 'src/app/enums/estado-juego';
import { Juego } from 'src/app/interface/juego';
import { Orden } from 'src/app/interface/orden';
import { Partida } from 'src/app/interface/partida';
import { AlertService } from 'src/app/services/alert';
import { Auth } from 'src/app/services/auth';
import { DescuentoService } from 'src/app/services/descuento-service';
import { JuegoService } from 'src/app/services/juego-service';
import { OrdenService } from 'src/app/services/orden-service';
import { PartidaService } from 'src/app/services/partida';
import { UsuarioService } from 'src/app/services/usuario';
import { IonButton, IonTitle } from '@ionic/angular/standalone';
import { BtnCerrarComponent } from '../btn-cerrar/btn-cerrar.component';
import { NgStyle } from '@angular/common';
import { Descuento } from 'src/app/interface/descunto';
import { Roles } from 'src/app/enums/roles';

@Component({
  selector: 'app-mayor-menor-juego',
  templateUrl: './mayor-menor-juego.component.html',
  styleUrls: ['./mayor-menor-juego.component.scss'],
  imports: [IonButton, IonTitle, BtnCerrarComponent, NgStyle],
})
export class MayorMenorJuegoComponent implements OnInit {
  numeroActual: number = 0;
  numeroNuevo: number | null = null;
  resultadoDelJuego: EstadoJuego | null = null;

  opciones = [
    { nombre: 'Mayor', color: 'var(--green)' },
    { nombre: 'Menor', color: 'var(--red-bright)' },
  ];

  @Output() eventoBtnCerrar = new EventEmitter<void>();

  juegoActual!: Juego;
  usuario!: Usuario;
  ordenActual!: Orden;
  listaDePartidas: Partida[] = [];
  cantidadDeIntentos: number = 0;
  cantidadDeAciertos: number = 0;

  constructor(
    private alertService: AlertService,
    private juegoSer: JuegoService,
    private partidaSer: PartidaService,
    private auth: Auth,
    private usuarioServ: UsuarioService,
    private ordenServ: OrdenService,
    private descuentoServ: DescuentoService
  ) {}

  async ngOnInit() {
    try {
      this.juegoActual = (await this.TraerJuegoActual()) as Juego;
      this.usuario = (await this.TraerUsuario()) as Usuario;
      this.ordenActual = (await this.TraerOrdenActual()) as Orden;
      this.listaDePartidas = (await this.TraerListaDePartida()) as Partida[];

      this.numeroActual = this.GenerarNumero();
    } catch (e) {
      this.alertService.MostrarError('Error', 'Error al iniciar el juego');
    }
  }

  GenerarNumero(): number {
    return Math.floor(Math.random() * 13) + 1; // 1–13
  }

  async onClickOpcion(eleccion: string) {
    this.numeroNuevo = this.GenerarNumero();

    let resultado = EstadoJuego.Empate;
    if (this.numeroNuevo !== this.numeroActual) {
      const acierto =
        (eleccion === 'Mayor' && this.numeroNuevo > this.numeroActual) ||
        (eleccion === 'Menor' && this.numeroNuevo < this.numeroActual);

      resultado = acierto ? EstadoJuego.Ganador : EstadoJuego.Perdedor;
    }

    this.resultadoDelJuego = resultado;

    if (resultado === EstadoJuego.Ganador) {
      await this.alertService.MostrarMensajeOk(
        'Correcto',
        '¡Adivinaste correctamente!'
      );
      this.cantidadDeAciertos++;
    } else if (resultado === EstadoJuego.Perdedor) {
      await this.alertService.MostrarError('Incorrecto', 'Fallaste esta vez.');
    } else {
      await this.alertService.MostrarInfo(
        'Intenta de Nuevo',
        'Los números fueron iguales.'
      );
    }
    this.numeroActual = this.numeroNuevo;
    this.numeroNuevo = null;

    try 
    {
      await this.partidaSer.CrearUno(
        this.ordenActual?.id as number,
        this.juegoActual?.id as number,
        resultado,
        new Date()
      );

      if(this.usuario?.perfil === Roles.Cliente )
      {
        const porcentaje = await this.ObtenerDescuentos();
        if (porcentaje > 0) 
        {
          await this.descuentoServ.CrearUno(this.ordenActual?.id as number,
            this.juegoActual?.id as number,
            porcentaje);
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

  onClickBtnCerrar() {
    this.eventoBtnCerrar.emit();
  }

  private async TraerJuegoActual() {
    let juego: Juego | undefined;
    try {
      const { data, error } = await this.juegoSer.TraerUnoPorNombreBD(
        'mayor o menor'
      );
      const dataJuego = data as any[];
      juego = (await JuegoService.DeserializarUno(dataJuego[0])) as Juego;
    } catch (error: any) {
      throw new Error('Error al obtener el usuario ' + error.message);
    }
    return juego;
  }

  private async TraerOrdenActual() {
    let rta: Orden | undefined;

    try {
      if (!this.usuario) {
        throw new Error('Error al obtener el usuario');
      }

      const { data, error } = await this.ordenServ.FiltrarIdDelClienteBD(
        this.usuario?.id
      );
      const dataOrden = data as any[];
      const listaDeserializada = (await OrdenService.DeserializarLista(
        dataOrden
      )) as Orden[];
      rta = OrdenService.TraerOrdenActiva(listaDeserializada) as Orden;
    } catch (error: any) {
      console.log('error:', error);
      throw new Error('Error al obtener el usuario ' + error.message);
    }

    return rta;
  }

  private async TraerUsuario() {
    let usuario;
    try {
      const dataUser = await this.auth.getSesion();
      if (!dataUser?.data?.session?.user) {
        throw new Error('Error al obtener la session del usuario');
      }
      const { data, error } = await this.usuarioServ.TraerUnoPorEmailBD(
        dataUser.data.session.user.email as string
      );
      const dataUsuario = data as any[];
      usuario = (await this.usuarioServ.DeserializarUno(
        dataUsuario[0]
      )) as Usuario;
    } catch (error) {
      throw error;
    }

    return usuario;
  }

  private async TraerListaDePartida() {
    let lista: Partida[] = [];
    try {
      const { data, error } = await this.partidaSer.FiltrarIdDeOrdenBD(
        this.ordenActual?.id as number
      );
      const dataPartida = data as any[];
      const listaDeserializada = (await PartidaService.DeserializarLista(
        dataPartida
      )) as Partida[];
      lista = PartidaService.FiltrarPorJuego(
        listaDeserializada,
        this.juegoActual?.id as number
      ) as Partida[];
    } catch (error: any) {
      throw new Error('Error al obtener la lista de partidas ' + error.message);
    }

    return lista;
  }

  private async ObtenerDescuentos() {
    let porcentaje: number = 0;
    let cantidadDeIntentos: number = (await this.TraerListaDePartida())?.length as number;
    let cantidadDePartidasGanadas = 0;
    cantidadDePartidasGanadas = PartidaService.FiltrarPorEstado(this.listaDePartidas,EstadoJuego.Ganador)?.length as number;


    if (cantidadDePartidasGanadas > 0 && cantidadDeIntentos <= 1) 
    {
      porcentaje = 0.20;
    }

    return porcentaje;
  }

 
}
