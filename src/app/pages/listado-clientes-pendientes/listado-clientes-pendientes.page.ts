import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { TablaComponent } from 'src/app/components/tabla/tabla.component';

import { EstadoUsuario } from 'src/app/enums/estado-usuario';

import { AlertService } from 'src/app/services/alert';
import { Usuario } from 'src/app/class/usuario';
import { UsuarioService } from 'src/app/services/usuario';
import { ClienteService } from 'src/app/services/cliente-service';
import { MostarUsuarioComponent } from "src/app/components/mostar-usuario/mostar-usuario.component";
import { EmailJsService } from 'src/app/services/email-js-service';
import { NotificacionService } from 'src/app/services/notificacion-service';
import { OneSignalService } from 'src/app/services/one-signal-service';
import { UserOneSignal } from 'src/app/interface/user-one-signal';

@Component({
  selector: 'app-listado-clientes-pendientes',
  templateUrl: './listado-clientes-pendientes.page.html',
  styleUrls: ['./listado-clientes-pendientes.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    TablaComponent,
    MostarUsuarioComponent
],
})
export class ListadoClientesPendientesPage implements OnInit {


  
  listaDeClientesPendientes: Usuario[] = [];
  clienteSeleccionado: Usuario|null = null;
  popUpMostrarUsuario: boolean = false;
  public cabecerasTabla: string[] = [
    'Nombre Completo',
    'Foto',
    'Estado',
  ];
  public listaDeAtributosTabla: string[] = [
    
    'nombreCompleto',
    'fotoUrl',
    'estado',
  ];
  public canalTabla: string | undefined = "usuario";
  public listaTabla:any[] = [];

  constructor(private clienteService: ClienteService, private alertService:AlertService,
    private emailService: EmailJsService,private notificacionService:NotificacionService,
    private cd:ChangeDetectorRef,
  ) {}

  async ngOnInit() 
  {
    try 
    {
      this.listaDeClientesPendientes = await this.TraerListaDePendientes();
      this.listaTabla = await ListadoClientesPendientesPage.CrearListaTabla(this.listaDeClientesPendientes);
      this.cd.detectChanges();
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  private async TraerListaDePendientes() {
    let lista: Usuario[] = [];

    try {
      const { data, error } =
      await this.clienteService.TraerLista();
      const listaDeserializada = await this.clienteService.DeserializarLista(data) as Usuario[];
      lista = ClienteService.FiltrarPorEstado(listaDeserializada,EstadoUsuario.Pendiente);
    
    } catch (error: any) {
      throw new Error(
        'Error al obtener la lista de clientes pendientes ' + error.message
      );
    }

    return lista;
  }

  onClickElemento($event: any) 
  {
    this.clienteSeleccionado = UsuarioService.TraerUnoPorId(this.listaDeClientesPendientes,$event.id) as Usuario;
    this.popUpMostrarUsuario = true;
  }

  onClickCerrarPopUp() 
  {
    this.popUpMostrarUsuario = false;
  }

  async onActualizarTabla(item: any)
  {
    try 
    {
      this.listaDeClientesPendientes = await this.TraerListaDePendientes();
      this.listaTabla = await ListadoClientesPendientesPage.CrearListaTabla(this.listaDeClientesPendientes);  
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
    
  }

  async onAgregarElemento(item: any)
  {
    console.log("onAgregarElemento payload: ",item);
    this.onActualizarTabla(item);
  }

  private static async CrearListaTabla(listaDeUsuarios:Usuario[])
  {
    let listaStr:any[] = [];

    if(listaDeUsuarios)
    {
      for (let i = 0; i < listaDeUsuarios.length; i++) 
      {
        listaStr.push(this.CrearUnObjetoTabla(listaDeUsuarios[i])); 
      }
    }

    return listaStr;
  }

  private static CrearUnObjetoTabla(unUsuario:Usuario)
  {
    let unObjetoTabla:any;

    if(unUsuario)
    {
      unObjetoTabla = 
      {
        id: unUsuario.id,
        nombreCompleto: unUsuario.nombreCompleto,
        fotoUrl: unUsuario.fotoUrl,
        estado: EstadoUsuario[unUsuario.estado],
      }
    }

    return unObjetoTabla;
  }



  
}
