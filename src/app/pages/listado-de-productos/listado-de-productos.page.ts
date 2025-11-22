import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, EventEmitter, OnDestroy, OnInit, QueryList, Renderer2, ViewChildren } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonIcon, IonSearchbar, IonSpinner, IonText, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { BotonesFlotantesComponent } from "src/app/components/botones-flotantes/botones-flotantes.component";
import { Router } from '@angular/router';
import { AltaProductoPage } from "../alta-producto/alta-producto.page";
import { Producto } from 'src/app/interface/producto';
import { TipoEmpleado } from 'src/app/interface/tipo-empleado';
import { ProductoService } from 'src/app/services/producto';
import { AlertService } from 'src/app/services/alert';
import { TipoProductoService } from 'src/app/services/tipo-producto-service';
import { AppComponent } from 'src/app/app.component';
import { TablaComponent } from 'src/app/components/tabla/tabla.component';
import { CardProductoComponent } from "src/app/components/card-producto/card-producto.component";
import { IonicModule } from "@ionic/angular";
import { SelectComponent } from "src/app/components/select/select.component";
import { TipoProducto } from 'src/app/interface/tipo-producto';
import { FotoProducto } from 'src/app/interface/foto-producto';
import { FotoProductoService } from 'src/app/services/foto-producto-service';
import { RealtimeChannel, Subscription, SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from 'src/app/services/supabase.service';
import { Auth } from 'src/app/services/auth';
import { UsuarioService } from 'src/app/services/usuario';
import { Usuario } from 'src/app/class/usuario';
import { Roles } from 'src/app/enums/roles';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';
import { environment } from 'src/environments/environment';
import { SensorService } from 'src/app/services/sensor-service';
import { Ocasion } from 'src/app/enums/ocasion';

import { Posicion } from 'src/app/enums/posicion';



@Component({
  selector: 'app-listado-de-productos',
  templateUrl: './listado-de-productos.page.html',
  styleUrls: ['./listado-de-productos.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, TablaComponent, IonIcon,
    IonTitle, IonToolbar, CommonModule, FormsModule, BotonesFlotantesComponent, 
    AltaProductoPage, CardProductoComponent, SelectComponent,IonSearchbar,IonSpinner,
  IonText]
})
export class ListadoDeProductosPage implements OnInit,AfterViewInit,OnDestroy {


  popUpCrearProducto: boolean = false;
  listaDeProductos: Producto[] = [];
  lsitaDeProductosView: Producto[] = [];
  listaDeTipos: TipoEmpleado[] = [];
  listaDeTiposDeProducto: TipoProducto[] = [];
  clienteSeleccionado: Producto|null = null;
  popUpMostrarProducto: boolean = false;
  canal: RealtimeChannel|undefined;
  public canalTabla: string | undefined = "producto";
  public listaTabla:any[] = [];
  unProducto: Producto|null = null;
  indexActual: number = 0;
  listaDeTiposDeProductoSelect: { valor: any; nombre: string; }[] = [];
  supabaseInstance:SupabaseClient;
  @ViewChildren('divProducto') divs!: QueryList<ElementRef<HTMLDivElement>>;
  eventoActulizarProducto: EventEmitter<Producto> = new EventEmitter<Producto>();
  loader: boolean;
  tipoDeProductoSelect: TipoProducto|undefined = undefined;
  btnAltaProducto: boolean = false;
  public usuarioLog: Usuario|null = null;
  private subscription: RealtimeChannel|undefined;
  public ocacionDelDispositivo:Ocasion = Ocasion.Indeterminado;
  public posicionDelDispositivo:Posicion = Posicion.Indeterminado;
  public eventoActualizarPosicion:EventEmitter<Posicion> = new EventEmitter<Posicion>();

  
    constructor(private productoSer: ProductoService, private alertService:AlertService,
      private router:Router,private tipoService:TipoProductoService,
      private renderer:Renderer2,private fotoProductoSer:FotoProductoService,
      private auth:Auth,private userService:UsuarioService,
      private tipoDeEmpleadoService:TipoEmpleadoService,
      private sensorService:SensorService,
      private cd:ChangeDetectorRef
    ) {
      this.loader = false;
      this.supabaseInstance = SupabaseService.supabaseClient;
    }

    async ngOnDestroy()
    {
      this.subscription?.unsubscribe();
      this.sensorService.RemoverEvento();
    }

    async ngOnInit() 
    {
      let tipoDeEmpleado = undefined;
      try 
      {
        this.sensorService.AniadirEvento(this.ActualizarOcasion.bind(this));
       
        if(this.canalTabla)
        {
          this.canal =  this.supabaseInstance.channel('schema-db-changes');
          this.canal.on('postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: this.canalTabla 
            },
            async (payload: any) => 
            {
              if(payload.eventType === 'INSERT')
              {
                this.onActualizarTabla(payload);
              }else{
                if(payload.eventType === 'DELETE')
                {
                  this.onActualizarTabla(payload);
                }else{
                  if(payload.eventType === 'UPDATE')
                  {
                    this.onActualizarTabla(payload);
                  }
                }
              }
      
            }
          );
          this.subscription = this.canal.subscribe();
        }

        this.usuarioLog = await this.ObtenerUsuario() as Usuario;
       
        this.listaDeProductos = await this.TraerLista();
        this.listaDeTipos = await this.TraerListaDeTipos();
        tipoDeEmpleado = TipoEmpleadoService.TraerUnoPorId(this.listaDeTipos,this.usuarioLog.idDeTipo as number) as TipoEmpleado;


        if(this.usuarioLog.perfil === Roles.Empleado  
          && (tipoDeEmpleado.nombre.toLowerCase() === 'bartender'.toLowerCase()
          || tipoDeEmpleado.nombre.toLowerCase() === 'cocinero'.toLowerCase()) )
          {
            this.btnAltaProducto = true;
          }
        
        this.listaDeTiposDeProducto = await this.TraerListaDeTiposDeProducto();
        this.tipoDeProductoSelect = TipoProductoService.TraerUnoPorNombre(this.listaDeTiposDeProducto,'Plato') as TipoProducto;
        this.lsitaDeProductosView = ProductoService.FiltrarPorTipo(this.listaDeProductos, this.tipoDeProductoSelect.id);
        this.listaDeTiposDeProductoSelect = this.CrearListaDeTiposDeProductoSelect(this.listaDeTiposDeProducto);
        this.listaTabla = await ListadoDeProductosPage.CrearListaTabla(this.listaDeProductos,this.listaDeTipos);
        this.cd.detectChanges();
      } catch (error:any) 
      {
        this.alertService.MostrarError("Error",error.message);
      }
    }

      async ngAfterViewInit() 
      {
        try 
        {
          // console.log("this.divs:",this.divs);
          // this.renderer.setStyle(this.divs.toArray()[this.indexActual].nativeElement,'display','flex');
        } catch (error:any) 
        {
          this.alertService.MostrarError("Error",error.message);
        }
      }

      private ActualizarOcasion(ocasion:Ocasion)
      {
        this.ocacionDelDispositivo = ocasion;
        this.posicionDelDispositivo = this.sensorService.PosicionDelDispositivo;
        const ultimoIndex = this.divs.toArray().length-1;
       

        if(this.posicionDelDispositivo !== Posicion.Indeterminado 
          && this.posicionDelDispositivo !== Posicion.Derecha
          && this.posicionDelDispositivo !== Posicion.Izquierda)
        {
        
          if( this.posicionDelDispositivo === 
            Posicion.Arriba && this.indexActual != 0
          )
          {
            this.OnClickBtnSubir() 
            
          }else{
            if(this.posicionDelDispositivo === 
              Posicion.Abajo && this.indexActual != ultimoIndex
            )
            {
              this.OnClickBtnBajar();
            }
          }
         
          this.cd.detectChanges();
        }
      

        this.eventoActualizarPosicion.emit(this.posicionDelDispositivo);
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
          const user = await this.auth.getSesion();
          if(!user?.data?.session?.user)
          {
            throw new Error("Error al obtener la session del usuario");
          }
          const {data, error} = await this.userService.TraerUnoPorEmailBD(user.data.session.user.email as string);
          const dataUsuario = data as any[];
          usuario = await this.userService.DeserializarUno(dataUsuario[0]) as Usuario;
        }
      } catch (error)
      {
        throw error; 
      }

      return usuario;
    }
      
  
  
    private async TraerListaDeTiposDeProducto(): Promise<TipoProducto[]> 
    {
      let lista:TipoProducto[] = [];
  
      try 
      {
        const {data,error} = await this.tipoService.TraerLista();
        lista = TipoProductoService.DeserializarLista(data);
      } catch (error:any) 
      {
        throw new Error("Error al obtener la lista de tipo de empleados " + error.message);
      }
  
      return lista;
    }

    private CrearListaDeTiposDeProductoSelect(listaDeTiposDeProducto: TipoProducto[])
    {
      let lista:{valor:any,nombre:string}[] = [];

      if(listaDeTiposDeProducto)
      {
        listaDeTiposDeProducto.forEach(element => {
          lista.push({valor:element.id,nombre:element.nombre});
        });
      }

      return lista;
    }
  
    private async TraerLista() {
      let lista: Producto[] = [];
  
      try 
      {
        const { data, error } =
        await this.productoSer.TraerLista();
        const listaDeserializada = ProductoService.DeserializarLista(data) as Producto[];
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
        const {data,error} = await this.tipoDeEmpleadoService.TraerLista();
        lista = TipoEmpleadoService.DeserializarLista(data);
      } catch (error:any) 
      {
        throw new Error("Error al obtener la lista de tipo de empleados " + error.message);
      }

      return lista;
    }
  
    onClickElemento($event: any) 
    {
      this.clienteSeleccionado = $event;
    }
  
    onCerrarAccion() 
    {
      this.popUpMostrarProducto = false;
    }

    async onActualizarTabla(item: any)
    {
      this.listaDeProductos = await this.TraerLista();
      this.lsitaDeProductosView = this.listaDeProductos;
    }
  
    async onAgregarElemento(item: any)
    {
      this.listaDeProductos = await this.TraerLista();
      this.listaTabla = await ListadoDeProductosPage.CrearListaTabla(this.listaDeProductos,this.listaDeTipos);
    }

    private static async CrearListaTabla(listaDeProductos:Producto[],listaDeTipos:TipoEmpleado[])
    {
      let listaStr:any[] = [];
      let tipo:TipoEmpleado;
      if(listaDeProductos)
      {
        for (let i = 0; i < listaDeProductos.length; i++) 
        {
          tipo = TipoProductoService.TraerUnoPorId(listaDeTipos,listaDeProductos[i].idDeTipo as number) as TipoEmpleado;
          listaStr.push(this.CrearUnObjetoTabla(listaDeProductos[i],tipo)); 

        }
      }
  
      return listaStr;
    }
  
    private static CrearUnObjetoTabla(unProducto:Producto,tipo:TipoEmpleado)
    {
      let unObjetoTabla:any;

      if(unProducto)
      {
        unObjetoTabla = 
        {
          id: unProducto.id,
          nombre: unProducto.nombre,
          descripcion: unProducto.descripcion,
          precio: unProducto.precio,
          tiempoEstimado: unProducto.tiempoEstimado,
          tipo: tipo.nombre,
        }
      }

      return unObjetoTabla;
    }

  onClickCerrarAltaProducto() 
  {
    this.popUpCrearProducto = false;
  }

  onClickBtnCrear() 
  {
    this.router.navigate(['/alta-producto']);
  }

  OnClickBtnBajar() 
  {
    const indexSiguiente = this.indexActual+1;
    const indexAnterior = this.indexActual;
    console.log("this.indexActual:",this.indexActual);
    console.log("indexAnterior:",indexAnterior);
    console.log("indexSiguiente:",indexSiguiente);
    console.log("this.listaDeProductos.length:",this.lsitaDeProductosView.length);
    if(this.indexActual >= 0 && indexSiguiente < this.lsitaDeProductosView.length)
    {
      console.log("indexSiguiente:",indexSiguiente);
      console.log("Bajo:",this.indexActual);
      this.renderer.setStyle(this.divs.toArray()[indexAnterior].nativeElement,'display','none');
      this.renderer.setStyle(this.divs.toArray()[indexSiguiente].nativeElement,'display','auto');
      this.indexActual = indexSiguiente;
    }
  }

  OnClickBtnSubir() 
  {
    const indexAnterior = this.indexActual-1;
    
    if(this.indexActual > 0 && indexAnterior >= 0)
    {
      console.log("indexAnterior:",indexAnterior);
      console.log("Subio:",this.indexActual);
      this.renderer.setStyle(this.divs.toArray()[this.indexActual].nativeElement,'display','none');
      this.renderer.setStyle(this.divs.toArray()[indexAnterior].nativeElement,'display','auto');
      this.indexActual = indexAnterior;
    }
  }

  private MoveCardToIndex(index:number)
  {
    const indexAnterior = this.indexActual;
    if(index >= 0 && index < this.divs.toArray().length && this.indexActual != index)
    {
      console.log("index:",index);
    
      this.renderer.setStyle(this.divs.toArray()[indexAnterior].nativeElement,'display','none');
      this.renderer.setStyle(this.divs.toArray()[index].nativeElement,'display','flex');
      this.indexActual = index;
      console.log("this.indexActual:",this.indexActual);
      
    }
  }

  AniadirElemento(_t12: Producto) 
  {
  //  console.log("this.divs:",this.divs);
  }

  async onSeleccionarTipo($event: any) 
  {
    this.tipoDeProductoSelect = TipoProductoService.TraerUnoPorId(this.listaDeTiposDeProducto,$event.detail.value as number) as TipoProducto;
    this.loader = true;
    await new Promise(resolve => setTimeout(resolve, 3000));
    this.loader = false;
    this.lsitaDeProductosView = [];
    this.lsitaDeProductosView = ProductoService.FiltrarPorTipo(this.listaDeProductos,$event.detail.value as number);
    ;
  }
  
  onClickProducto($event: Producto) 
  {
    this.router.navigateByUrl('/producto/' + $event.id);
  }

  async onAltaProducto() 
  {
    this.listaDeProductos = await this.TraerLista();
    this.listaTabla = await ListadoDeProductosPage.CrearListaTabla(this.listaDeProductos,this.listaDeTipos);
  }
}
