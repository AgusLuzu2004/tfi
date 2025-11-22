import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { BotonesFlotantesComponent } from 'src/app/components/botones-flotantes/botones-flotantes.component';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/services/alert';
import { TablaComponent } from 'src/app/components/tabla/tabla.component';
import { Roles } from 'src/app/enums/roles';
import { Usuario } from 'src/app/class/usuario';
import { EmpleadoService } from 'src/app/services/empleado-service';
import { EstadoUsuario } from 'src/app/enums/estado-usuario';
import { TipoEmpleado } from 'src/app/interface/tipo-empleado';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';
import { Sector } from 'src/app/enums/sector';
import { MostarUsuarioComponent } from "src/app/components/mostar-usuario/mostar-usuario.component";

@Component({
  selector: 'app-listado-empleado',
  templateUrl: './listado-empleado.page.html',
  styleUrls: ['./listado-empleado.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    BotonesFlotantesComponent,
    TablaComponent,

    MostarUsuarioComponent
],
})
export class ListadoEmpleadoPage implements OnInit {
  
  
  listaDeEmpleados: Usuario[] = [];
  listaDeTipos: TipoEmpleado[] = [];
  clienteSeleccionado: Usuario|null = null;
  popUpMostrarUsuario: boolean = false;
  public cabecerasTabla: string[] = [
    'Nombre Completo',
    'Foto',
    'Tipo',
    'Estado',
  ];
  public listaDeAtributosTabla: string[] = [
    'nombreCompleto',
    'fotoUrl',
    'tipo',
    'estado',

  ];
  public canalTabla: string | undefined = "usuario";
  public listaTabla:any[] = [];
  
    constructor(private empleadoService: EmpleadoService, private alertService:AlertService,
      private router:Router,private tipoService:TipoEmpleadoService,
      private cd:ChangeDetectorRef,
    ) {}
  
    async ngOnInit() 
    {
      try 
      {
        this.listaDeEmpleados = await this.TraerListaDePendientes();
        this.listaDeTipos = await this.TraerListaDeTipos();
        this.listaTabla = await ListadoEmpleadoPage.CrearListaTabla(this.listaDeEmpleados,this.listaDeTipos);
        this.cd.detectChanges();
      } catch (error:any) 
      {
        this.alertService.MostrarError("Error",error.message);
      }
    }
  
    private async TraerListaDePendientes() {
      let lista: Usuario[] = [];
  
      try 
      {
        const { data, error } =
        await this.empleadoService.TraerLista();
        const listaDeserializada = await this.empleadoService.DeserializarLista(data) as Usuario[];
        lista = listaDeserializada;
      } catch (error: any) 
      {
        throw new Error(
          'Error al obtener la lista de clientes pendientes ' + error.message
        );
      }
  
      return lista;
    }

    private async TraerListaDeTipos()
    {
      let lista:TipoEmpleado[] = [];

      try 
      {
        const {data,error} = await this.tipoService.TraerLista();
        lista = TipoEmpleadoService.DeserializarLista(data);
      } catch (error:any) 
      {
        throw new Error("Error al obtener la lista de tipo de empleados " + error.message);
      }

      return lista;
    }
  
    onClickElemento($event: any) 
    {
      this.clienteSeleccionado = EmpleadoService.TraerUnoPorId(this.listaDeEmpleados,$event.id) as Usuario;
      this.popUpMostrarUsuario = true;
    }
  
    onCerrarAccion() 
    {
      this.popUpMostrarUsuario = false;
    }

    async onActualizarTabla(item: any)
    {
      this.listaDeEmpleados = await this.TraerListaDePendientes();
    }
  
    async onAgregarElemento(item: any)
    {
      this.listaDeEmpleados = await this.TraerListaDePendientes();
    }

  
    private static async CrearListaTabla(listaDeUsuarios:Usuario[],listaDeTipos:TipoEmpleado[])
    {
      let listaStr:any[] = [];
      let tipo:TipoEmpleado;
      if(listaDeUsuarios)
      {
        for (let i = 0; i < listaDeUsuarios.length; i++) 
        {
          tipo = TipoEmpleadoService.TraerUnoPorId(listaDeTipos,listaDeUsuarios[i].idDeTipo as number) as TipoEmpleado;
          listaStr.push(this.CrearUnObjetoTabla(listaDeUsuarios[i],tipo)); 
        }
      }
  
      return listaStr;
    }
  
    private static CrearUnObjetoTabla(unUsuario:Usuario,tipo:TipoEmpleado)
    {
      let unObjetoTabla:any;

      if(unUsuario)
      {
        unObjetoTabla = 
        {
          id: unUsuario.id,
          nombreCompleto: unUsuario.nombreCompleto,
          fotoUrl: unUsuario.fotoUrl,
          dni: unUsuario.dni,
          cuil: unUsuario.cuil,
          email: unUsuario.mail,
          tipo:tipo.nombre,
          sector:Sector[tipo.sector],
          estado: EstadoUsuario[unUsuario.estado],
        }
      }

      return unObjetoTabla;
    }

    onClickBtnCrearEmpleado() {
      this.router.navigateByUrl('/alta-de-empleado');
    }
}
