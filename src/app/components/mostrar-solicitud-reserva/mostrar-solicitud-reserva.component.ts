import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { IonButton, IonTitle } from '@ionic/angular/standalone';
import { BtnCerrarComponent } from '../btn-cerrar/btn-cerrar.component';
import { SolicitudReserva } from 'src/app/interface/solicitud-reserva';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { MostarUsuarioComponent } from '../mostar-usuario/mostar-usuario.component';
import { Usuario } from 'src/app/class/usuario';
import { UsuarioService } from 'src/app/services/usuario';
import { AlertService } from 'src/app/services/alert';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';
import { EmailJsService } from 'src/app/services/email-js-service';
import { ReservaService } from 'src/app/services/reserva';
import { Auth } from 'src/app/services/auth';
import { OneSignalService } from 'src/app/services/one-signal-service';
import { SolicitudReservaService } from 'src/app/services/solicitud-de-reserva-service';
import { EstadoDeSolicitudReserva } from 'src/app/enums/estado-de-solicitud-reserva';
import { ListadoDeMesasPopUpComponent } from '../listado-de-mesas-pop-up/listado-de-mesas-pop-up.component';
import { Mesa } from 'src/app/interface/mesa';
import { MesaService } from 'src/app/services/mesa';
import { TipoDeUsoMesa } from 'src/app/enums/tipo-de-uso-mesa';
import { EstadoReserva } from 'src/app/enums/estado-reserva';
import { EstadoMesa } from 'src/app/enums/estado-mesa';
import { Reserva } from 'src/app/interface/reserva';
import { NotificacionService } from 'src/app/services/notificacion-service';
import { Roles } from 'src/app/enums/roles';
import { Router } from '@angular/router';
import { FormControl, Validators } from '@angular/forms';
import { AltaComentarioComponent } from '../alta-comentario/alta-comentario.component';

@Component({
  selector: 'app-mostrar-solicitud-reserva',
  templateUrl: './mostrar-solicitud-reserva.component.html',
  styleUrls: ['./mostrar-solicitud-reserva.component.scss'],
  imports: [IonTitle,BtnCerrarComponent,IonButton,DatePipe,
    MostarUsuarioComponent,ListadoDeMesasPopUpComponent,
    TitleCasePipe,AltaComentarioComponent
  ]
})
export class MostrarSolicitudReservaComponent  implements OnInit {


  @Input() solicitudDeReserva: SolicitudReserva|null|undefined = null;
  mostrarUsuario: boolean = false;
  mostrarListaDeMesas: boolean = false;
  usuario: Usuario|null|undefined = null;
  listaDeMesas: Mesa[] = [];
  listaDeReservas: Reserva[] = [];
  mostrarAltaComentario: boolean = false;
  comentarioControl: FormControl<any> = new FormControl("", [Validators.required,
    Validators.minLength(5),Validators.maxLength(100),
  ]);
  @Output() eventoAsignarMesaReserva: EventEmitter<Usuario> = new EventEmitter();
  @Output() eventoActualizarSolicitudes: EventEmitter<void> = new EventEmitter();
  @Output() eventoCerrarPopUp: EventEmitter<void> = new EventEmitter();


  constructor(private usuarioService:UsuarioService,
    private alertService:AlertService,private authService:Auth,
    private routerService:Router,
    private tipoEmpleadoService2:TipoEmpleadoService,private solicitudReservaService:SolicitudReservaService,
    private emailService2: EmailJsService, 
    private reservaService:ReservaService, private oneSignalService:OneSignalService,
    private mesaService: MesaService,private cd:ChangeDetectorRef,
  )
  {
    
  }

  async ngOnInit() 
  {
    try 
    {
      this.usuario = await this.TraerUsuarioPorId(this.solicitudDeReserva?.idDeCliente as number) as Usuario;
      this.listaDeReservas = await this.TraerListaDeReservas();
      this.listaDeMesas = await this.TraerListaDeMesas();
      this.cd.detectChanges();
    } catch (error:any) 
    {
      this.alertService.MostrarError('Error',error.message);
    }
  }


  onClickCerrar() 
  {
    this.eventoCerrarPopUp.emit();
  }

  private async TraerUsuarioPorId(id:number)
  {
    let usuario:Usuario|undefined;

    try
    {
      const {data,error} = await this.usuarioService.TraerUnoPorIdBD(id);
      const dataArr = data as any[];
      usuario = await this.usuarioService.DeserializarUno(dataArr[0]);
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario");
    }

    return usuario;
  }

  private async TraerListaDeMesas()
  {
    let lista:Mesa[] = [];

    try
    {
      const {data,error} = await this.mesaService.FiltrarPorTipoDeUsoBD(TipoDeUsoMesa.Reserva);
      const mesasDeReservas = await this.mesaService.DeserializarLista(data);

      lista = MesaService.TraerMesasDisponiblesParaReserva(mesasDeReservas,this.listaDeReservas);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de mesas " + error.message);
    }

    return lista;
  }

  private async TraerListaDeReservas()
  {
    let lista:Reserva[] = [];

    try
    {
      const fecha = this.solicitudDeReserva?.fechaDeReserva as Date;
      const data = await this.reservaService.TraerLista();
      const listaDeserializada = await ReservaService.DeserializarLista(data);
      const listaFiltradaPorFecha = ReservaService.FiltrarPorFecha(listaDeserializada,fecha);
      const listaFiltradaPorHora = ReservaService.FiltrarPorHoraMayorOIgual(listaFiltradaPorFecha,fecha);
      lista = ReservaService.FiltrarPorEstado(listaFiltradaPorHora,EstadoReserva.Pendiente);

    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de reservas " + error.message);
    }

    return lista;
  }

  onClickCerrarPopUpUsuario() 
  {
    this.mostrarUsuario = false;
  }

  OnClickVerUsuario() 
  {
    this.mostrarUsuario = true;
  }

  async OnClickAsignarMesa() 
  {
    this.listaDeMesas = await this.TraerListaDeMesas();
    console.log("listaDeMesas:",this.listaDeMesas);
    this.mostrarListaDeMesas = true;
  }

  onClickBtnCerrarListadoDeMesas() 
  {
    this.mostrarListaDeMesas = false;
  }

  async onClickRechazar() 
  {
    try 
    {
      this.mostrarAltaComentario = true;
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  async onClickAsignarMesa($event: Mesa) 
  {
    try 
    {
      if(!$event)
      {
        throw new Error("Error al asignar la mesa");
      }
      const fecha = this.solicitudDeReserva?.fechaDeReserva as Date;
      const hora = this.solicitudDeReserva?.horaDeReserva as Date;
      const idDeUsuario = this.solicitudDeReserva?.idDeCliente as number;
     await this.solicitudReservaService.ActualizarEstadoBD(this.solicitudDeReserva?.id,EstadoDeSolicitudReserva.Confirmado);


      await this.reservaService.CrearUno(
        fecha,
        idDeUsuario,
        $event.id,
        hora,
        EstadoReserva.Pendiente
      );

      const listaDeReservas = await this.TraerTodaLaListaDeReservas();
      const ultimaReserva = ReservaService.TraerElDeMayorId(listaDeReservas) as Reserva;

      this.alertService.MostrarMensajeOk("Exito","Reserva creada correctamente");
      await this.emailService2.EnviarEmailDeConfirmacionDeReserva(this.usuario as Usuario,ultimaReserva);

      

      const usuariosDeOneSignal = await this.oneSignalService.TraerLista();
      const supervisores = await this.TraerUsuariosPorRol(Roles.Supervisor) as Usuario[];
      const dueños = await this.TraerUsuariosPorRol(Roles.Dueño) as Usuario[];
      const usuariosNotificados = [...supervisores,...dueños];
      const notificacion = NotificacionService.CrearUnaNotificacion("Reserva creada","Un cliente ha realizado una reserva",{router:'/listado-de-reservas'});
      const usuariosNotificadosOneSignal = await OneSignalService.FiltrarUsuariosPorListaDeUsuarios(usuariosDeOneSignal,usuariosNotificados);
      await OneSignalService.EnviarNotificacionListaDeUsuarios(usuariosNotificadosOneSignal,notificacion);
    
      this.eventoActualizarSolicitudes.emit();
      this.mostrarListaDeMesas = false;
      
      this.eventoCerrarPopUp.emit();
    } catch (error:any) {
      this.alertService.MostrarError("Error",error.message);
    }
  
  }

  private async TraerUsuariosPorRol(rol: Roles) 
  {
    let listaDeUsuarios:Usuario[]|undefined;

    try
    {
      const {data,error} = await this.usuarioService.FiltrarUsuariosPorRol(rol);
      const dataArr = data as any[];
      listaDeUsuarios = await this.usuarioService.DeserializarLista(dataArr);
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario");
    }

    return listaDeUsuarios;
  }

  private async TraerTodaLaListaDeReservas() 
  {
    let lista:Reserva[] = [];

    try
    {
      const data = await this.reservaService.TraerLista();
      lista = ReservaService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de reservas " + error.message);
    }

    return lista;
  }

  async onClickBtnEnviarComentario($event: string) 
  {
    try 
    {
     const usuario = this.usuario as Usuario;
    //  usuario.mail = "auguso0115@gmail.com";
    //  console.log("$event:",$event);
     await this.emailService2.EnviarEmailDeRechazoDeReserva(usuario,$event);
     await this.solicitudReservaService.ActualizarEstadoBD(this.solicitudDeReserva?.id,EstadoDeSolicitudReserva.Rechazado);
     await this.alertService.MostrarMensajeOk("Exito","Solicitud de Reserva Rechazada");  
     this.eventoActualizarSolicitudes.emit();
     this.mostrarAltaComentario = false;
     this.eventoCerrarPopUp.emit();
    } catch (error) 
    {
      this.alertService.MostrarError("Error","No se pudo rechazar la solicitud");
    }

  }


  onClickBtnCerrarMostrarAltaComentario() 
  {
    this.mostrarAltaComentario = false;
  }

  onComentarioInvalidoEvent($event: any) 
  {

    try 
    {
      console.log("evento:",$event.value);
      console.log("this.comentarioControl:",this.comentarioControl.value);

      const rta = this.mensajeDeErrorComentario;
      if(rta)
      {
        throw new Error(rta);
      }
    } catch (error:any) 
    {
      this.alertService.MostrarError('Error',error.message);
    }
   
  }

  get mensajeDeErrorComentario(): string | undefined {
    if (this.comentarioControl.errors) {
      return this.comentarioControl.errors['required']
        ? 'El comentario es obligatorio'
        : this.comentarioControl.errors['minlength']
        ? 'El comentario debe tener al menos 10 caracteres'
        : this.comentarioControl.errors['maxlength']
        ? 'El comentario no puede tener más de 100 caracteres'
        : '';
    }
    return undefined;
  }

    

}
