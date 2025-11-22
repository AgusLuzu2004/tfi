import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Usuario } from 'src/app/class/usuario';
import { Pedido } from 'src/app/interface/pedido';
import { AlertService } from 'src/app/services/alert';
import { Auth } from 'src/app/services/auth';
import { PedidosService } from 'src/app/services/pedidos-service';
import { UsuarioService } from 'src/app/services/usuario';
import { InputComponent } from '../input/input.component';
import { BtnCerrarComponent } from "../btn-cerrar/btn-cerrar.component";
import { Orden } from 'src/app/interface/orden';
import { OrdenService } from 'src/app/services/orden-service';
import { EstadoOrden } from 'src/app/enums/estado-orden';
import { EstadoPedido } from 'src/app/enums/estado-pedido';
import { Producto } from 'src/app/interface/producto';
import { IonTitle, IonButton } from '@ionic/angular/standalone';

@Component({
  selector: 'app-alta-pedido',
  templateUrl: './alta-pedido.component.html',
  styleUrls: ['./alta-pedido.component.scss'],
  imports: [
    ReactiveFormsModule, FormsModule, InputComponent,
    BtnCerrarComponent, IonTitle,
    IonButton
]
})
export class AltaPedidoComponent  implements OnInit {


  @Input() producto:Producto|undefined;
  @Output() eventoAltaPedido:EventEmitter<any> = new EventEmitter();
  @Output() eventoCerrar:EventEmitter<any> = new EventEmitter();
  ordenDelUsuario:Orden|undefined;
  cantidadFormControl: FormControl = new FormControl('', [Validators.required, Validators.min(1), Validators.max(20),
    Validators.pattern('^[0-9]+$')]);
  public cantidad: number = 1;
  frmGroupPedido: FormGroup = new FormGroup({cantidad: this.cantidadFormControl});
  private userLog:Usuario|undefined;

  constructor(private pedidoServ:PedidosService,private alertService:AlertService,
    private authService:Auth,private usuarioServ:UsuarioService,
    private ordenServ:OrdenService
  )
  { 

  }

  async ngOnInit() 
  {
    try 
    {
      this.userLog = await this.ObtenerUsuarioLog() as Usuario;

    } catch (error) 
    {
      
    }
  }

  onClickBtnCerrar() 
  {
    this.eventoCerrar.emit();
  }

  private async ObtenerUsuarioLog()
  {
    let email:string|undefined;
    let usuario:Usuario|undefined;
    try 
    {
      const {data,error} = await this.authService.getSesion();
      email = data?.session?.user?.email;
      const respuesta = await this.usuarioServ.TraerUnoPorEmailBD(email as string);
      const dataUsuario = respuesta.data as any[];
      usuario = await this.usuarioServ.DeserializarUno(dataUsuario[0]) as Usuario;

    } catch (error) 
    {
      throw new Error("Error al obtener los datos del usuario");
    }

    return usuario;
  }

  private async TraerOrdenDelUsuario(usuario:Usuario)
  {
    let rta:Orden|undefined;

    try 
    {
      const {data,error} = await this.ordenServ.FiltrarIdDelClienteBD(usuario.id as number);
      const dataOrden = data as any[];
      const listaDeserializada = await OrdenService.DeserializarLista(dataOrden) as Orden[];
      rta = OrdenService.FiltrarPorEstado(listaDeserializada,EstadoOrden.Pendiente)?.[0] as Orden;
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }

    return rta;
  }


  async onClickBtnAgregar() 
  {
    let pedido:Pedido|undefined;
    try 
    {

      if(!this.frmGroupPedido.valid)
      {
        throw new Error(this.mensajeDeErrorCantidad);
      }

      pedido = 
      {
        id: 0,
        idDeOrden: this.ordenDelUsuario?.id as number,
        idDeProducto: this.producto?.id as number,
        cantidad: this.cantidadFormControl.value,
        fecha: new Date(),
        estado: EstadoPedido.Pendiente
      }
      this.eventoAltaPedido.emit(pedido);
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }
  
    private get mensajeDeErrorCantidad(): string | undefined {
      if (this.cantidadFormControl.errors) {
        return this.cantidadFormControl.errors['required']
          ? 'La cantidad es obligatoria'
          : this.cantidadFormControl.errors['min']
          ? 'La cantidad debe ser mayor o igual a 1'
          : this.cantidadFormControl.errors['max']
          ? 'La cantidad no puede ser mayor a 20'
          : this.cantidadFormControl.errors['pattern']
          ? 'La cantidad solo puede contener números'
          : '';
      }
      return undefined;
    }

}
