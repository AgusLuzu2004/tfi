import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { TablaComponent } from "src/app/components/tabla/tabla.component";
import { MostarUsuarioComponent } from "src/app/components/mostar-usuario/mostar-usuario.component";
import { Usuario } from 'src/app/class/usuario';
import { ListadoMesasPage } from "../listado-mesas/listado-mesas.page";
import { MostarMesaComponent } from "src/app/components/mostar-mesa/mostar-mesa.component";
import { Mesa } from 'src/app/interface/mesa';
import { UsuarioService } from 'src/app/services/usuario';
import { TipoEmpleado } from 'src/app/interface/tipo-empleado';
import { AlertService } from 'src/app/services/alert';
import { MesaService } from 'src/app/services/mesa';
import { OrdenService } from 'src/app/services/orden-service';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';
import { Orden } from 'src/app/interface/orden';
import { EstadoOrden } from 'src/app/enums/estado-orden';
import { BtnCerrarComponent } from "src/app/components/btn-cerrar/btn-cerrar.component";
import { Pedido } from 'src/app/interface/pedido';
import { PedidosService } from 'src/app/services/pedidos-service';
import { Auth } from 'src/app/services/auth';
import { EstadoPedido } from 'src/app/enums/estado-pedido';
import { ProductoService } from 'src/app/services/producto';
import { Producto } from 'src/app/interface/producto';
import { TipoProductoService } from 'src/app/services/tipo-producto-service';
import { TipoProducto } from 'src/app/interface/tipo-producto';
import { MostrarPedidoComponent } from 'src/app/components/mostrar-pedido/mostrar-pedido.component';
import { MostrarOrdenComponent } from 'src/app/components/mostrar-orden/mostrar-orden.component';
import { TablaPedidosPopUpComponent } from 'src/app/components/tabla-pedidos-pop-up/tabla-pedidos-pop-up.component';

@Component({
  selector: 'app-lista-de-ordenes',
  templateUrl: './lista-de-ordenes.component.html',
  styleUrls: ['./lista-de-ordenes.component.scss'],
  imports:[TablaPedidosPopUpComponent,
    IonContent,MostrarOrdenComponent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, TablaComponent, MostrarPedidoComponent, ListadoMesasPage, MostarMesaComponent, BtnCerrarComponent
  ]
})
export class ListaDeOrdenesComponent  implements OnInit {


  public cabecerasTabla: string[] = ['Mesa','Fecha','Estado'];
  public listaDeAtributosTabla: string[] = ['numeroMesa','fecha','estado'];
  public canalTabla: string|undefined = "orden";
  public listaDeOrdenesTabla:any[] = [];
  public ordenSeleccionada: Orden|null = null;
  private usuarioLogeado:Usuario|null = null;
  popUpMostrarOrden: boolean = false;
  listaDeOrdenes: Orden[] = [];
  popUpMostrarListaDePedidos: boolean = false;

  constructor(private pedidoService:PedidosService,
    private usuarioService:UsuarioService,private alertService:AlertService,
    private mesaService:MesaService,private ordenService:OrdenService,
    private tipoService:TipoEmpleadoService,private cd:ChangeDetectorRef,
    private auth:Auth,private productoService:ProductoService,private tipoProductoService:TipoProductoService,
  ) 
  { 

  }

  async ngOnInit() {

    try 
    {
      this.usuarioLogeado = await this.ObtenerUsuario() as Usuario;
      this.listaDeOrdenes = await this.TraerListaDeOrdenes();
      this.listaDeOrdenesTabla = await this.CrearListaTabla(this.listaDeOrdenes);
      this.cd.detectChanges();
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  private async TraerListaDeOrdenes()
  {
    let lista:Orden[] = [];
    try 
    {
      const {data,error} = await this.ordenService.FiltrarIdDelEmpleadoBD(this.usuarioLogeado?.id as number);
      const listaDeserializada = OrdenService.DeserializarLista(data);
      lista = OrdenService.TraerOrdenesActiva(listaDeserializada) as Orden[];
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de registro de espera " + error.message);
    }
    return lista;
  }


  private async TraerUnaOrdenPorId(id:number)
  {
    let orden:Orden|undefined;

    if(id)
    {
      try 
      {
        const {data,error} = await this.ordenService.TraerUnoPorIdBD(id);
        const dataOrden = data as any[];
        orden = OrdenService.DeserializarUno(dataOrden[0]);
      } catch (error:any) 
      {
        throw new Error("Error al obtener el usuario " + error.message);
      }
    }

    return orden;
  }

  private async ObtenerUsuario()
  {
    let usuario;
    try
    {
      const user = await this.auth.getSesion();
      if(!user?.data?.session?.user)
      {
        throw new Error("Error al obtener la session del usuario");
      }
      const {data, error} = await this.usuarioService.TraerUnoPorEmailBD(user.data.session.user.email as string);
      const dataUsuario = data as any[];
      usuario = await this.usuarioService.DeserializarUno(dataUsuario[0]) as Usuario;
    } catch (error)
    {
      throw error;
    }

    return usuario;
  }

  async onClickElemento($event: any) 
  {
    this.ordenSeleccionada = await OrdenService.TraerUnoPorId(this.listaDeOrdenes,$event.id) as Orden;
    this.popUpMostrarOrden = true;
  }

  async onActualizarTabla($event: any) 
  {
    this.listaDeOrdenes = await this.TraerListaDeOrdenes();
    this.listaDeOrdenesTabla = await this.CrearListaTabla(this.listaDeOrdenes);
  }

  onClickBtnCerrarMostrarOrden() 
  {
    this.popUpMostrarOrden = false;
  }

  private async CrearListaTabla(listaDeOrdenes:Orden[])
  {
    let listaStr:any[] = [];
    let orden:Orden|undefined;
    let mesa:Mesa|undefined;
    let producto:Producto|undefined;
    if(listaDeOrdenes)
    {
      for (let i = 0; i < listaDeOrdenes.length; i++) 
      {
        orden = listaDeOrdenes[i];
        mesa = await this.TraerUnoPorId(orden?.idDeMesa as number) as Mesa;
        listaStr.push(this.CrearUnObjetoTablaOrden(orden,mesa));
      }
    }

    return listaStr;
  }

  async TraerUnoPorId(arg0: number): Promise<Mesa|undefined> 
  {
    let mesa: Mesa | undefined;
    try {
      const { data, error } = await this.mesaService.TraerUnoPorIdBD(arg0);
      const dataMesa = data as any[];
      mesa = await this.mesaService.DeserializarUno(dataMesa[0]) as Mesa;
    } catch (error:any) {
      throw new Error("Error al obtener el usuario " + error.message);
    }

    return mesa;
  }


  private CrearUnObjetoTablaOrden(unaOrden:Orden,mesa:Mesa)
  {
    let unObjetoTabla:any;
  
    if(unaOrden && mesa)
    {
      unObjetoTabla = 
      {
        id: unaOrden.id,
        numeroMesa: mesa.numero,
        fecha: unaOrden.fecha,
        estado: EstadoOrden[unaOrden.estado],
      }
    }

    return unObjetoTabla;
  }

  onClickBtnCerrarMostrarListaDePedidos() 
  {
    this.popUpMostrarListaDePedidos = false;
  }

}
