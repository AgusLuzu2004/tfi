import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { BtnCerrarComponent } from "../btn-cerrar/btn-cerrar.component";

import { TablaComponent } from '../tabla/tabla.component';


import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';

import { MostarUsuarioComponent } from "src/app/components/mostar-usuario/mostar-usuario.component";
import { Usuario } from 'src/app/class/usuario';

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

import { Pedido } from 'src/app/interface/pedido';
import { PedidosService } from 'src/app/services/pedidos-service';
import { Auth } from 'src/app/services/auth';
import { EstadoPedido } from 'src/app/enums/estado-pedido';
import { ProductoService } from 'src/app/services/producto';
import { Producto } from 'src/app/interface/producto';
import { TipoProductoService } from 'src/app/services/tipo-producto-service';
import { TipoProducto } from 'src/app/interface/tipo-producto';
import { MostrarPedidoComponent } from 'src/app/components/mostrar-pedido/mostrar-pedido.component';
import { PedidoDelivery } from 'src/app/interface/pedido-delivery';
import { PedidoDeDeliveryService } from 'src/app/services/pedido-de-delivery-service';
import { PedidoDeliveryEstado } from 'src/app/enums/pedido-delivery-estado';

@Component({
  selector: 'app-listado-de-pedidos-de-delibery-pop-up',
  templateUrl: './listado-de-pedidos-de-delibery-pop-up.component.html',
  styleUrls: ['./listado-de-pedidos-de-delibery-pop-up.component.scss'],
  imports: [BtnCerrarComponent, IonTitle,
    TablaComponent,MostrarPedidoComponent
  ],
})
export class ListadoDePedidosDeDeliberyPopUpComponent  implements OnInit {

  @Input() listaDePedidos:PedidoDelivery[] = [];
  listaDeDatosTabla: any;
  cabecerasTabla: string[] = ['Producto','Cantidad','Estado'];
  listaDeAtributosTabla: string[] = ['productoNombre','cantidad','estado'];
  canalTabla: string|undefined = 'pedido';
  pedidoSeleccionado: PedidoDelivery|undefined = undefined;
  popUpMostrarPedido: boolean = false;

  @Output() eventoActualizarTabla:EventEmitter<any> = new EventEmitter<any>();
  @Output() eventoClickElemento:EventEmitter<any> = new EventEmitter<any>();
  @Output() eventoBtnCerrar:EventEmitter<any> = new EventEmitter<any>();

  constructor(private pedidoService:PedidosService,
    private usuarioService:UsuarioService,private alertService:AlertService,
    private mesaService:MesaService,private ordenService:OrdenService,
    private tipoService:TipoEmpleadoService,
    private auth:Auth,private productoService:ProductoService,private tipoProductoService:TipoProductoService,
  ) { 

  }

  async ngOnInit() 
  {
    try 
    {
     
      this.listaDeDatosTabla = await this.CrearListaTabla(this.listaDePedidos);
      console.log("this.listaDeDatosTabla:",this.listaDeDatosTabla);
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }


  async onActualizarTabla($event: any) 
  {
    this.eventoActualizarTabla.emit($event);
    this.eventoBtnCerrar.emit();
  }

  async onClickElemento($event: any) 
  {
    this.pedidoSeleccionado = PedidoDeDeliveryService.TraerUnoPorId(this.listaDePedidos,$event.id) as PedidoDelivery;
    this.popUpMostrarPedido = true;
  }

  private async CrearListaTabla(listaDePedidos:any[])
  {
    let listaStr:any[] = [];
    let orden:any|undefined;
    let producto:any|undefined;

    if(listaDePedidos)
    {
      for (let i = 0; i < listaDePedidos.length; i++) 
      {
     
        producto = await this.TraerUnProductoPorId(listaDePedidos[i].idDeProducto as number) as Producto;

        listaStr.push(ListadoDePedidosDeDeliberyPopUpComponent.CrearUnObjetoTabla(listaDePedidos[i],producto));
      }
    }

    return listaStr;
  }

    
   static CrearUnObjetoTabla(unPedido:any,producto:any)
  {
    let unObjetoTabla:any;
    // listaDeAtributosTabla: string[] = ['productoNombre','cantidad','estado'];
    if(unPedido && producto)
    {
      unObjetoTabla = 
      {
        id: unPedido.id,
        productoNombre: producto.nombre,
        cantidad: unPedido.cantidad,
        estado: PedidoDeliveryEstado[unPedido.estado]
      }
    }

    return unObjetoTabla;
  }

  private async TraerListaDePedidos()
  {
    let lista:any[] = [];
    try 
    {
      const {data,error} = await this.pedidoService.TraerLista();
      lista = await PedidosService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de registro de espera " + error.message);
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

  async onClickBtnCerrar() 
  {
    this.eventoBtnCerrar.emit();
  }

  onClickBtnCerrarMostrarPedido() 
  {
    this.popUpMostrarPedido = false;
  }

}

 
