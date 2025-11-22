import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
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
import { environment } from 'src/environments/environment';
import { Roles } from 'src/app/enums/roles';

@Component({
  selector: 'app-listado-de-pedidos',
  templateUrl: './listado-de-pedidos.component.html',
  styleUrls: ['./listado-de-pedidos.component.scss'],
  imports:[
    IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, TablaComponent, MostrarPedidoComponent, ListadoMesasPage, MostarMesaComponent, BtnCerrarComponent
  ]
})
export class ListadoDePedidosComponent  implements OnInit {

  popUpMostrarPedido: any;
  pedidoSeleccionado: Pedido|undefined = undefined;
  public listaDePedidos:Pedido[] = [];
  public cabecerasTabla: string[] = ['Mesa','Producto','Cantidad','Estado'];
  public listaDeAtributosTabla: string[] = ['numeroMesa','productoNombre','cantidad','estado'];
  public canalTabla: string|undefined = "pedido";
  public listaDePedidosTabla:any[] = [];
  private ordenSeleccionada: Orden|null = null;
  private usuarioLogeado:Usuario|null = null;
  private tipoDeEmpleado:TipoEmpleado|null = null;

//   export interface Pedido {
//     id: number;
//     idDeOrden: number;
//     idDeProducto: number;
//     cantidad: number;
//     fecha: Date;
//     estado: EstadoPedido;
// }

  constructor(private pedidoService:PedidosService,
    private usuarioService:UsuarioService,private alertService:AlertService,
    private mesaService:MesaService,private ordenService:OrdenService,
    private tipoService:TipoEmpleadoService,private cd:ChangeDetectorRef,
    private auth:Auth,private productoService:ProductoService,private tipoProductoService:TipoProductoService,
  ) { 

  }

  async ngOnInit() 
  {

    try 
    {
      this.usuarioLogeado = await this.ObtenerUsuario() as Usuario;

      this.tipoDeEmpleado = await this.TraerUnTipoDeEmpleado(this.usuarioLogeado?.idDeTipo as number) as TipoEmpleado;
      this.listaDePedidos = await this.TraerlistaDePedidos(this.tipoDeEmpleado);
      this.listaDePedidosTabla = await this.CrearListaTabla(this.listaDePedidos);
      this.cd.detectChanges();
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }


  private async TraerlistaDePedidos(tipoDeEmpleado:TipoEmpleado)
  {
    let lista:Pedido[] = [];
    let listaDeProductos:Producto[] = []; 
    let listaDeOrdenes:Orden[] = [];
    let listaDeTiposDeProducto:TipoProducto[] = [];
    let listaDeserializada:Pedido[] = [];
    try 
    {
      const {data,error} = await this.pedidoService.TraerLista();
      listaDeserializada = PedidosService.DeserializarLista(data);

      listaDeTiposDeProducto = await this.TraerListaDeTiposDeProductoDeUnSector(tipoDeEmpleado.sector);
      listaDeProductos = await this.TraerListaDeProductosPorTipo(listaDeTiposDeProducto);
      const listaDePedidosFiltradaPorEstado = PedidosService.TraerPedidosActivos(listaDeserializada) as Pedido[];
      lista = PedidosService.FiltrarPedidosPorListaDeProductos(listaDePedidosFiltradaPorEstado,listaDeProductos);
      

    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de registro de espera " + error.message);
    }

    return lista;
  }

  private async TraerListaDeOrdenes()
  {
    let lista:Orden[] = [];
    try 
    {
      const {data,error} = await this.ordenService.TraerLista();
      const listaDeserializada = OrdenService.DeserializarLista(data);
      lista = OrdenService.FiltrarPorEstado(listaDeserializada,EstadoOrden.Pendiente) as Orden[];
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de registro de espera " + error.message);
    }
    return lista;
  }

  private async TraerListaDeTiposDeProductoDeUnSector(sector:number)
  {
    let lista:TipoProducto[] = [];

    try 
    {
      const {data,error} = await this.tipoProductoService.FiltrarTipoProductosPorSector(sector);
      lista = TipoProductoService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de tipo de producto " + error.message);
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

  private async TraerUnTipoDeEmpleado(id:number)
  {
    let tipo:TipoEmpleado|undefined = undefined;

    if(id)
    {
      try 
      {
        const {data,error} = await this.tipoService.TraerUnoPorIdBD(id);
        const dataTipo = data as any[];
        tipo = TipoEmpleadoService.DeserializarUno(dataTipo[0]);
      } catch (error:any) 
      {
        throw new Error("Error al obtener el usuario " + error.message);
      }
    }

    return tipo; 
  }

  private async TraerListaDeProductosPorTipo(listaDeTiposDeProducto:TipoProducto[])
  {
    let lista:Producto[] = [];

    try 
    {
      const {data,error} = await this.productoService.TraerLista();
      lista = ProductoService.DeserializarLista(data);
      lista = ProductoService.FiltrarPorListaDeTiposProducto(lista,listaDeTiposDeProducto);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de productos " + error.message);
    }

    return lista;
  }

  private async TraerUnProductoPorId(id:number)
  {
    let producto:Producto|undefined;

    if(id)
    {
      try 
      {
        const {data,error} = await this.productoService.TraerUnoPorIdBD(id);
        const dataProducto = data as any[];
        producto = await ProductoService.DeserializarUno(dataProducto[0]);
      } catch (error:any) 
      {
        throw new Error("Error al obtener el usuario " + error.message);
      }
    }

    return producto;
  }
  
  private async ObtenerUsuario()
  {
    let usuario;
    try
    {
      const user = JSON.parse(localStorage.getItem(environment.usuarioLocalStorageKey) as string);

      if(user && user.perfil === Roles.Anonimo)
      {
        usuario = user;
      }else
      {
        const dataUser = await this.auth.getSesion();
        if(!dataUser?.data?.session?.user)
        {
          throw new Error("Error al obtener la session del usuario");
        }
        const {data, error} = await this.usuarioService.TraerUnoPorEmailBD(dataUser.data.session.user.email as string);
        const dataUsuario = data as any[];
        usuario = await this.usuarioService.DeserializarUno(dataUsuario[0]) as Usuario;
      }

    } catch (error)
    {
      throw error;
    }

    return usuario;
  }

  async onClickElemento($event: any) 
  {
    this.pedidoSeleccionado = await PedidosService.TraerUnoPorId(this.listaDePedidos,$event.idDePedido) as Pedido;
    this.popUpMostrarPedido = true;
  }

  async onActualizarTabla($event: any) 
  {
    this.listaDePedidos = await this.TraerlistaDePedidos(this.tipoDeEmpleado as TipoEmpleado);
    console.log("this.listaDePedidosTabla:",this.listaDePedidosTabla);

    this.listaDePedidosTabla = await this.CrearListaTabla(this.listaDePedidos);
    console.log("actualizar tabla:", this.listaDePedidosTabla);
  }

  onClickBtnCerrarMostrarPedido() 
  {
    this.popUpMostrarPedido = false;
  }

  private async CrearListaTabla(listaDePedido:Pedido[])
  {
    let listaStr:any[] = [];
    let orden:Orden|undefined;
    let mesa:Mesa|undefined;
    let producto:Producto|undefined;
    if(listaDePedido)
    {
      for (let i = 0; i < listaDePedido.length; i++) 
      {
        orden = await this.TraerUnaOrdenPorId(listaDePedido[i].idDeOrden as number) as Orden;
        mesa = await this.TraerUnoPorId(orden?.idDeMesa as number) as Mesa;
        producto = await this.TraerUnProductoPorId(listaDePedido[i].idDeProducto as number) as Producto;
        listaStr.push(this.CrearUnObjetoTabla(listaDePedido[i],orden,mesa,producto));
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


  private CrearUnObjetoTabla(unPedido:Pedido,unaOrden:Orden,mesa:Mesa,producto:Producto)
  {
    let unObjetoTabla:any;
    // public listaDeAtributosTabla: string[] = ['numeroMesa','productoNombre','cantidad','fecha','estado'];
    if(unPedido && unaOrden && mesa)
    {
      unObjetoTabla = 
      {
        idDePedido: unPedido.id,
        idDeUsuario: unaOrden.idDeCliente,
        idDeMesa: mesa.id,
        numeroMesa: mesa.numero,
        cantidad: unPedido.cantidad,
        productoNombre: producto.nombre,
        estado: EstadoPedido[unPedido.estado],
      }
    }

    return unObjetoTabla;
  }




  
  // private async TraerUnUsuarioPorId(id:number)
  // {
  //   let usuario:Usuario|null = null;
  //   try 
  //   {
  //     const {data,error} = await this.usuarioService.TraerUnoPorIdBD(id);
  //     const lista = data as any[]; 
  //     usuario = await this.usuarioService.DeserializarUno(lista[0]) as Usuario;
  //   } catch (error:any) 
  //   {
  //     throw new Error("Error al obtener el usuario " + error.message);
  //   }

  //   return usuario;
  // }

}
