import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  OnInit,
  Output,
  Renderer2,
  ViewChild,
} from '@angular/core';
import { CommonModule, } from '@angular/common';
import { FormArray, FormControl, FormGroup, FormsModule, ReactiveFormsModule, SelectControlValueAccessor, Validators } from '@angular/forms';
import { LoaderComponent } from 'src/app/components/loader/loader.component';
import { InputComponent } from 'src/app/components/input/input.component';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardContent,
  IonCardTitle,
  IonCardSubtitle,
  IonCardHeader,
  IonImg,
  IonText,
  IonButton,
  IonItem,
  IonLabel,
  IonSelect,
  IonInput,
  IonIcon,
  IonButtons,
  IonSelectOption,
} from '@ionic/angular/standalone';
import { AndroidService } from 'src/app/services/android-service';
import { FrmAuthService } from 'src/app/services/frm-auth';
import { AlertService } from 'src/app/services/alert';
import { ProductoService } from 'src/app/services/producto';
import { Router } from '@angular/router';
import { time } from 'ionicons/icons';
import { Photo } from '@capacitor/camera';
import { UsuarioService } from 'src/app/services/usuario';
import { Auth } from 'src/app/services/auth';
import { Usuario } from 'src/app/class/usuario';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';
import { TipoEmpleado } from 'src/app/interface/tipo-empleado';
import { TipoProducto } from 'src/app/interface/tipo-producto';
import { TipoProductoService } from 'src/app/services/tipo-producto-service';
import { BtnObtenerImagenComponent } from "src/app/components/btn-obtener-imagen/btn-obtener-imagen.component";
import { BotonesFlotantesComponent } from "src/app/components/botones-flotantes/botones-flotantes.component";
import { FotoProductoService } from 'src/app/services/foto-producto-service';
import { Producto } from 'src/app/interface/producto';
import { BtnCerrarComponent } from "src/app/components/btn-cerrar/btn-cerrar.component";
import { SelectComponent } from "src/app/components/select/select.component";
import { Roles } from 'src/app/enums/roles';
import { FotoProducto } from 'src/app/interface/foto-producto';
import { ChatRoomService } from 'src/app/services/chat-room-service';

@Component({
  selector: 'app-alta-producto',
  templateUrl: './alta-producto.page.html',
  styleUrls: ['./alta-producto.page.scss'],
  standalone: true,
  imports: [
    IonButton,
    IonContent,
    IonTitle,
    IonImg,
    CommonModule,
    ReactiveFormsModule,
    LoaderComponent,
    InputComponent,
    FormsModule,
    IonItem,
    IonLabel,
    IonIcon,
    IonButtons,
    IonSelect,
    IonSelectOption,
    BtnObtenerImagenComponent,
    BotonesFlotantesComponent,
    BtnCerrarComponent,
    SelectComponent
],
})
export class AltaProductoPage implements OnInit {

  @Output() eventoBtnCerrar:EventEmitter<any> = new EventEmitter<any>();
  @Output() eventoBtnCrear:EventEmitter<any> = new EventEmitter<any>();
  usuario: Usuario|null = null;
  productForm: FormGroup;
  loader: boolean = false;
  listaDeTiposDeProducto: TipoProducto[] = [];
  listaDeTiposDeEmpleados: TipoEmpleado[] = [];
  listaDeImagenes: Blob[] = [];
  tipoDeProducto: number|undefined = undefined;
  listaDeProductos: Producto[] = [];
  public limiteDeImagenes:number = 3;
  @ViewChild('divContenedor', { static: false }) divContenedor:
    | ElementRef
    | undefined;
  listaDeTipoStr: { valor: any; nombre: string; }[] = [];
  estilosIonItem: { [klass: string]: any; }|null|undefined = {'width': '90vw'};
  seAgregoFoto: boolean = false;


  constructor(
    private frmService: FrmAuthService,
    private alertService: AlertService,
    private cdr: ChangeDetectorRef,
    private productoService: ProductoService,
    private router: Router,
    private renderer: Renderer2,
    private userService:UsuarioService,
    private auth:Auth,
    private tipoDeEmpleadoService:TipoEmpleadoService,
    private tipoDeProductoService:TipoProductoService,
    private fotoProductoService:FotoProductoService,
    private chatRoomService:ChatRoomService,
  
  ) {
    this.productForm = new FormGroup({
      nombre: this.frmService.nombre,
      descripcion: this.frmService.descripcionProducto,
      tiempo: this.frmService.tiempo,
      precio: this.frmService.precio,
      imagenes: new FormControl<Blob[]>([], Validators.required)
    });

    

    
  }

  async ngOnInit() 
  {
    try 
    {
      this.productForm.reset();
      this.usuario = await this.ObtenerUsuario() as Usuario;

      if(this.usuario)
      {
        this.listaDeTiposDeProducto = await this.TraerListaDeTiposDeProducto();
        this.listaDeTiposDeEmpleados = await this.TraerListaDeTiposDeEmpleados();
        const listaFiltrada = this.ObtenerListaDeTipoDeProducto(this.usuario.idDeTipo as number) as TipoProducto[];
       
        if(this.usuario.perfil === Roles.Empleado)
        {
          this.listaDeTipoStr = this.ConvertirListaDeTipoDeProductoEnStr(listaFiltrada);
        }else{
          this.listaDeTipoStr =this.ConvertirListaDeTipoDeProductoEnStr(this.listaDeTiposDeProducto);
        }
       
        
      }
    } catch (error: any) {
      this.alertService.MostrarError('Error', error.message);
    }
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
      const {data, error} = await this.userService.TraerUnoPorEmailBD(user.data.session.user.email as string);
      const dataUsuario = data as any[];
      usuario = await this.userService.DeserializarUno(dataUsuario[0]) as Usuario;
    } catch (error)
    {
      throw error;
    }

    return usuario;
  }

  private ObtenerListaDeTipoDeProducto(tipoDeEmpleadoId:number)
  {
    let tipoDeProductos:TipoProducto[]|undefined;
    let tipoDeEmpleado:TipoEmpleado|undefined;

    if(tipoDeEmpleadoId)
    {
      tipoDeEmpleado = TipoEmpleadoService.TraerUnoPorId(this.listaDeTiposDeEmpleados,tipoDeEmpleadoId);
      tipoDeProductos = TipoProductoService.FiltrarPorSector(this.listaDeTiposDeProducto,tipoDeEmpleado?.sector);
    }



    return tipoDeProductos;
  }

  private ConvertirListaDeTipoDeProductoEnStr(listaDeTipoDeProducto:TipoProducto[])
  {
    let lista:{valor:any,nombre:string}[] = [];

    if(listaDeTipoDeProducto)
    {
      listaDeTipoDeProducto.forEach(element => {
        lista.push({valor:element.id,nombre:element.nombre});
      });
    }

    return lista;
  }

  private async TraerListaDeTiposDeProducto()
  {
    let lista:TipoProducto[] = [];

    try 
    {
      const {data,error} = await this.tipoDeProductoService.TraerLista();
      lista = TipoProductoService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de tipo de empleados " + error.message);
    }

    return lista;
  }

  private async TraerListaDeTiposDeEmpleados()
  {
    let lista:TipoEmpleado[] = [];

    try 
    {
      const {data,error} = await this.tipoDeEmpleadoService.TraerLista();
      lista = TipoEmpleadoService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de tipo de empleados " + error.message);
    }

    return lista;
  }


  async onBtnCrear() {
    let nombre = null;
    let descripcion = null;
    let tiempo = null;
    let precio = null;
    let mensaje:string;

    try 
    {
      console.log("this.listaDeImagenes.length:",this.listaDeImagenes.length);

     
      if(this.listaDeImagenes.length == this.limiteDeImagenes)
      {
        this.productForm.patchValue({imagenes: this.listaDeImagenes});
      }else{
        throw new Error('Debes subir 3 fotos para el producto');
      }
      this.productForm.markAllAsTouched();

      if(!this.productForm.valid)
      {
        mensaje = this.frmService.mensajeDeErrorNombreCompleto ?? 
        this.frmService.mensajeDeErrorDescripcionProducto ?? 
        this.frmService.mensajeDeErrorTiempo ?? 
        this.frmService.mensajeDeErrorPrecio ?? 'Datos inválidos';
        throw new Error(mensaje);
      }

      nombre = this.productForm.value.nombre.trim();
      descripcion = this.productForm.value.descripcion.trim();
      tiempo = this.productForm.value.tiempo;
      precio = this.productForm.value.precio;
      await this.productoService.CrearUno(nombre, descripcion, precio, tiempo, this.tipoDeProducto as number);
      this.listaDeProductos = await this.TraerListaDeProductos();
      const producto = ProductoService.BuscarProductoConMayorId(this.listaDeProductos) as Producto;

      await this.CrearFotosDeProducto(producto,this.listaDeImagenes);

      await this.alertService.MostrarMensajeOk('Producto creado', 'El producto se ha creado correctamente');
      this.productForm.reset();
      this.eventoBtnCrear.emit();
      this.eventoBtnCerrar.emit();

    } catch (error: any) 
    {
      this.cdr.detectChanges();
      this.alertService.MostrarError('Error', error.message);
    }
  }


  get mensajeDeErrorFotoUrl(): string | undefined 
  {
    if (this.productForm.value.imagenes.errors) 
    {
      return this.productForm.value.imagenes.errors['required']
        ? 'Debes subir 3 fotos para el producto'
        : '';
    }
    return undefined;
  
  }

  private async TraerListaDeProductos()
  {
    let lista:Producto[] = [];

    try 
    {
      const {data,error} = await this.productoService.TraerLista();
      lista = ProductoService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de productos " + error.message);
    }

    return lista;
  }

  async onPedirImagenGaleria($event: any) 
  {
   
    const listaDeImagenes = await AndroidService.seleccionarMultiples(this.limiteDeImagenes-this.listaDeImagenes.length);

    if(listaDeImagenes)
    {
      try 
      {
        if(this.listaDeImagenes.length === this.limiteDeImagenes 
          || listaDeImagenes.photos.length > this.limiteDeImagenes
        )
        {
          throw new Error("Error al agregar la foto, el limite de fotos es de " + this.limiteDeImagenes);
        }

        this.listaDeImagenes = await this.ConvertirListaDeImagenesEnBlob(listaDeImagenes.photos);
        this.alertService.MostrarMensajeOk(
          'Foto Agregada',
          'Tu foto se agregó correctamente'
        );
      } catch (error:any) 
      {
        this.alertService.MostrarError('Error',error.message);
      }
    }
    
  
  }

  async onPedirImagenCamara($event: any) 
  {
    const img = await AndroidService.ObtenerImagenDeCamera();


    if(img)
    {
      try 
      {
        if(this.listaDeImagenes.length === this.limiteDeImagenes)
        {
          throw new Error("Error al agregar la foto, el limite de fotos es de " + this.limiteDeImagenes);
        }

        const blob = await this.ConvertirUnaImagenEnBlob(img) as Blob;
        this.listaDeImagenes.push(blob);
        this.alertService.MostrarMensajeOk(
          'Foto Agregada',
          'Tu foto se agregó correctamente'
        );
        this.seAgregoFoto = true;

      } catch (error:any) 
      {
        this.alertService.MostrarError('Error',error.message);
      }
    }
  }

  private async ConvertirUnaImagenEnBlob(imagen:any)
  {
    let blob:Blob|undefined;

    if(imagen)
    {
      const response = await fetch(imagen.webPath!);
      blob = await response.blob();
    }

    return blob;
  }

  private async ConvertirListaDeImagenesEnBlob(listaDeImagenes:any)
  {
    let blobs:Blob[] = [];

    if(listaDeImagenes)
    {
      for (let index = 0; index < listaDeImagenes.length; index++) 
      {
        const blob = await this.ConvertirUnaImagenEnBlob(listaDeImagenes[index]) as Blob;
        blobs.push(blob);
      }
    }

    return blobs;
  }

  private async CrearFotosDeProducto(producto:Producto,listaDeImagenes:Blob[])
  {
    let rta = undefined;
    let imgName = undefined;

    if(listaDeImagenes)
    {
      for (let index = 0; index < listaDeImagenes.length; index++) 
      {
        try 
        {
          imgName = await this.productoService.GuardarImagen(producto,listaDeImagenes[index]);
          const data = await this.fotoProductoService.CrearUno(producto.id,imgName);  
        } catch (error:any) 
        {
          throw new Error(error.message);
        }
      }
    }

    return rta;
  }

  private async MostarLoading(callback: () => void,duracion:number)
  {
    try {
      
      this.renderer.setStyle(this.divContenedor?.nativeElement,'display','none');
      this.loader = true;

      await Promise.all([
        Promise.resolve(callback()), // Acción que querés ejecutar
        new Promise(resolve => setTimeout(resolve, duracion)) // Esperar al menos `duracion`
      ]);
  
      // Ocultar el loading
      this.loader = false;

      this.renderer.setStyle(this.divContenedor?.nativeElement,'display','flex');
    } catch (error) 
    {
      throw new Error('Error al intentar mostrar el loading');
    }
  }

  
 

  async onClickBtnBack() 
  {
    this.router.navigate(['/listado-de-productos']);

    if(this.seAgregoFoto)
    {
      setTimeout(() => {
        location.reload(); // última opción, pero asegura reconexión
      }, 2000);
    }
  }

  onClickBtnCerrar() 
  {
    this.eventoBtnCerrar.emit();
  }

  onSeleccionarTipo($event: any) 
  {
    this.tipoDeProducto = $event.detail.value;
  }

}
