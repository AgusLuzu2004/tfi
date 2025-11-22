import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { EstadoUsuarioPipe } from "../../pipes/estado-usuario.pipe";
import { RolePipe } from "../../pipes/role.pipe";
import { DniPipe } from "../../pipes/dni.pipe";
import { FechaPipe } from "../../pipes/fecha.pipe";
import { NgStyle, TitleCasePipe } from '@angular/common';
import { Usuario } from 'src/app/class/usuario';
import { UsuarioService } from 'src/app/services/usuario';
import { EstadoUsuario } from 'src/app/enums/estado-usuario';
import { AlertService } from 'src/app/services/alert';
import { Auth } from 'src/app/services/auth';
import { environment } from 'src/environments/environment';
import { Roles } from 'src/app/enums/roles';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';
import { Router } from '@angular/router';
import { TipoEmpleado } from 'src/app/interface/tipo-empleado';
import { IonButton } from "@ionic/angular/standalone";
import { BtnCerrarComponent } from "../btn-cerrar/btn-cerrar.component";

import { SectorPipe } from "../../pipes/sector-pipe";
import { EmailJsService } from 'src/app/services/email-js-service';

@Component({
  selector: 'app-mostar-usuario',
  templateUrl: './mostar-usuario.component.html',
  styleUrls: ['./mostar-usuario.component.scss'],
  imports: [EstadoUsuarioPipe, RolePipe, DniPipe, FechaPipe,
    NgStyle, TitleCasePipe, IonButton, BtnCerrarComponent, SectorPipe],
})
export class MostarUsuarioComponent  implements OnInit {





  @Input() titulo: string = 'Usuario';
  @Input() usuario: Usuario|null|undefined = null;
  @Input() btnEditarEstado: boolean = false;
  @Input() btnAsignarMesa: boolean = false;
  @Input() estilosCard: { [klass: string]: any; }|null|undefined;
  @Output() eventoDesavilitar: EventEmitter<Usuario> = new EventEmitter();
  @Output() eventoActivar: EventEmitter<Usuario> = new EventEmitter();
  @Output() descargarExcel: EventEmitter<Usuario> = new EventEmitter();
  @Output() eventoEliminar: EventEmitter<Usuario> = new EventEmitter();
  @Output() mostrarIngresos: EventEmitter<Usuario> = new EventEmitter();
  @Output() eventoCerrarPopUp: EventEmitter<void> = new EventEmitter();
  @Output() eventoAsignarMesa: EventEmitter<Usuario> = new EventEmitter();
  @Output() eventoActualizar: EventEmitter<Usuario> = new EventEmitter();
  estadoUsuario: string|undefined;
  listaDeUsuarios: Usuario[] = [];
  listaTablaIngresos: any[]  = [];
  listaDeAtributosIngresos: string[]  = [];
  listaDeColumnasIngresos: string[] = [];
  rolUsuarioStr: string = '';
  listaDeTiposDeEmpleados: TipoEmpleado[] = [];
  tipoDeEmpleadoUsuario: TipoEmpleado|null = null;
  tipoDeEmpleadoStr: string = '';
  


  constructor(private usuarioSer:UsuarioService,
    private alertSer:AlertService,private auth:Auth,
    private router:Router,
    private tipoEmpleadoService:TipoEmpleadoService,
    private emailService: EmailJsService
    
  ) 
  { 

  }

  async ngOnInit() 
  {
    try
    {
     
     if(this.usuario)
     {
      
      this.rolUsuarioStr = Roles[this.usuario?.perfil].toLowerCase();

      if(this.usuario?.perfil === Roles.Empleado)
      {
        this.listaDeTiposDeEmpleados = await this.TraerListaDeTiposDeEmpleados();
        this.tipoDeEmpleadoUsuario = TipoEmpleadoService.TraerUnoPorId(this.listaDeTiposDeEmpleados,this.usuario.idDeTipo as number) as TipoEmpleado;
        this.tipoDeEmpleadoStr = this.tipoDeEmpleadoUsuario?.nombre;
      }
     }

     if(this.usuario?.perfil === Roles.Anonimo)
     {
       this.estilosCard = {'background-color':'var(--negro)','height':'60vh'};
     }
    } catch (error:any)
    {
      this.alertSer.MostrarError("Error",error.message);
    }
  }

  private async TraerListaDeTiposDeEmpleados()
  {
    let lista:TipoEmpleado[] = [];

    try 
    {
      const {data,error} = await this.tipoEmpleadoService.TraerLista();
      lista = TipoEmpleadoService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de tipo de empleados " + error.message);
    }

    return lista;
  }

  async onClickBtnActivar() 
  {
   
    try {
      await this.ActualizarEstadoDeUsuario(this.usuario as Usuario,EstadoUsuario.Activo);
      await this.emailService.EnviarEmailDeBienvenida(this.usuario as Usuario);
      this.eventoActualizar.emit(this.usuario as Usuario);
      this.btnEditarEstado = false;
      this.alertSer.MostrarMensajeOk('Exito','Se activo el usuario correctamente');
    } catch (error) 
    {
      this.alertSer.MostrarError('Error','No se pudo activar el usuario');
    }
  }

  async onClickBtnDesavilitar() 
  {
    try 
    {
      await this.ActualizarEstadoDeUsuario(this.usuario as Usuario,EstadoUsuario.Rechazado);
      await this.emailService.EnviarEmailDeRechazoDeCuenta(this.usuario as Usuario);
   
      this.eventoActualizar.emit(this.usuario as Usuario);
      this.btnEditarEstado = false;
      this.alertSer.MostrarMensajeOk('Exito','Se rechazó el usuario correctamente');
    } catch (error) 
    {
      this.alertSer.MostrarError('Error','No se pudo rechazar el usuario');
    }
  }



  private async ActualizarEstadoDeUsuario(clienteSeleccionado:Usuario,estado:EstadoUsuario)
  {
    if(clienteSeleccionado)
      {
        await this.usuarioSer.ActualizarEstado(clienteSeleccionado.id,estado);
      }
  }

  onClickCerrar() 
  {
    this.eventoCerrarPopUp.emit();
  }

  onClickBtnAsignarMesa() 
  {
    this.eventoAsignarMesa.emit(this.usuario as Usuario);
    
  }

  // private async ModificarEstado(usuario:Usuario,estado:EstadoUsuario)
  // {
  //   try 
  //   {
     
  //     if(usuario.estado != estado)
  //     {
  //       await this.userSer.ActualizarEstado(usuario.id,estado);
  //       await this.alertSer.MostrarMensajeOk('Modificado','El estado del usuario se ha modificado correctamente');
       
  //     }else{
  //       throw new Error('Estado igual');
  //     }      
  //   } catch (error) 
  //   {
  //      throw new Error('No se pudo modificar el estado del usuario');
  //   }
  // }


  

}
