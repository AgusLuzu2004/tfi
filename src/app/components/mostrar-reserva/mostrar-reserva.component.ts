import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MostarUsuarioComponent } from '../mostar-usuario/mostar-usuario.component';
import { DatePipe, NgStyle, TitleCasePipe } from '@angular/common';
import { DniPipe } from 'src/app/pipes/dni.pipe';
import { EstadoUsuarioPipe } from 'src/app/pipes/estado-usuario.pipe';
import { FechaPipe } from 'src/app/pipes/fecha.pipe';
import { RolePipe } from 'src/app/pipes/role.pipe';
import { SectorPipe } from 'src/app/pipes/sector-pipe';
import { BtnCerrarComponent } from '../btn-cerrar/btn-cerrar.component';
import { IonButton, IonTitle } from '@ionic/angular/standalone';
import { Reserva } from 'src/app/interface/reserva';
import { Mesa } from 'src/app/interface/mesa';
import { FechaReservaPipe } from 'src/app/pipes/fecha-reserva-pipe';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/services/alert';
import { Auth } from 'src/app/services/auth';
import { EmailJsService } from 'src/app/services/email-js-service';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';
import { UsuarioService } from 'src/app/services/usuario';
import { ReservaService } from 'src/app/services/reserva';
import { EstadoReserva } from 'src/app/enums/estado-reserva';
import { Usuario } from 'src/app/class/usuario';
import { OneSignalService } from 'src/app/services/one-signal-service';
import { Roles } from 'src/app/enums/roles';
import { NotificacionService } from 'src/app/services/notificacion-service';
import { MesaService } from 'src/app/services/mesa';
import { AltaMesaComponent } from 'src/app/pages/alta-mesa/alta-mesa.component';
import { MostarMesaComponent } from '../mostar-mesa/mostar-mesa.component';

@Component({
  selector: 'app-mostrar-reserva',
  templateUrl: './mostrar-reserva.component.html',
  styleUrls: ['./mostrar-reserva.component.scss'],
  imports: [EstadoUsuarioPipe, RolePipe, DniPipe, FechaPipe,
    NgStyle, TitleCasePipe, IonButton, BtnCerrarComponent, SectorPipe, FechaReservaPipe,
  IonTitle,DatePipe,MostarUsuarioComponent,MostarMesaComponent]
})
export class MostrarReservaComponent implements OnInit{




  @Input() reserva: Reserva|null|undefined;
  @Input() mesa: Mesa|null = null;
  @Output() eventoAsignarMesaReserva: EventEmitter<Usuario> = new EventEmitter();
  @Output() eventoActualizarReservas: EventEmitter<void> = new EventEmitter();
  @Output() eventoCerrarPopUp: EventEmitter<void> = new EventEmitter();
  
  usuario: Usuario|null|undefined = null;
  btnMarcarComoCompletado: any;
  btnCancelar: any;

  popUpMostrarMesa: boolean = false;
  popUpMostrarUsuario: boolean = false;

  constructor(private usuarioService:UsuarioService,
    private alertService:AlertService,private cd:ChangeDetectorRef,
    private reservaService:ReservaService, 
    private oneSignalService:OneSignalService,
    private mesaService: MesaService
  ) 
  { 
    
  }

  async ngOnInit(): Promise<void> 
  {
    try 
    {
      console.log("this.reserva:",this.reserva);
      this.mesa = (await this.TraerMesaPorId(this.reserva?.idDeMesa as number)) as Mesa;
      console.log("this.mesa:",this.mesa);
      this.usuario = await this.TraerUsuarioPorId(this.reserva?.idDeCliente as number) as Usuario;
      console.log("this.usuario:",this.usuario);
      this.cd.detectChanges();
      this.btnMarcarComoCompletado = this.reserva?.estado === EstadoReserva.Pendiente;
      this.btnCancelar = this.reserva?.estado === EstadoReserva.Pendiente;
    } catch (error:any) 
    {
      this.alertService.MostrarError('Error',error.message);
    }
  }

  async onClickBtnCancelar() 
  {
    try 
    {

      await this.reservaService.ActualizarEstadoReserva(this.reserva?.id as number,EstadoReserva.Cancelado);
      await this.alertService.MostrarMensajeOk('Exito','Reserva cancelada correctamente');
      this.eventoActualizarReservas.emit();
      this.eventoCerrarPopUp.emit();
    } catch (error) 
    {
      this.alertService.MostrarError('Error','No se pudo cancelar la reserva');
    }
  }


  onClickBtnMarcarCompletado() 
  {

  }

  private async TraerMesaPorId(id:number)
  {
    let mesa:Mesa|undefined;

    try
    {
      const {data,error} = await this.mesaService.TraerUnoPorIdBD(id);
      const dataArr = data as any[];
      mesa = await this.mesaService.DeserializarUno(dataArr[0]);
    } catch (ersror:any) 
    {
      throw new Error("Error al obtener el usuario");
    }

    return mesa;
  }

  private async TraerUsuarioPorId(id:number)
  {
    let usuario:Usuario|undefined;
    try
    {
      const {data,error} = await this.usuarioService.TraerUnoPorIdBD(id);
      const dataArr = data as any[];
      usuario = await this.usuarioService.DeserializarUno(dataArr[0]);
    } catch (ersror:any) 
    {
      throw new Error("Error al obtener el usuario");
    }
    return usuario;
  }

  public onClickBtnCerrar() 
  {
    this.eventoCerrarPopUp.emit();
  }

  onClickBtnVerMesa() 
  {
    this.popUpMostrarMesa = true;
  }

  onClickBtnVerUsuario() 
  {
    this.popUpMostrarUsuario = true;
  }

  onClickCerrarPopUpUsuario() 
  {
    this.popUpMostrarUsuario = false;
  }


  onClickBtnCerrarMostrarMesa() 
  {
    this.popUpMostrarMesa = false;
  }






 

  
}
