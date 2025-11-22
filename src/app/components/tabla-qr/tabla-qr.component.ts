import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TipoQr } from 'src/app/enums/tipo-qr';
import { Qr } from 'src/app/interface/qr';
import { AlertService } from 'src/app/services/alert';
import { QrService } from 'src/app/services/qr-service';
import { MostrarQrComponent } from "../mostrar-qr/mostrar-qr.component";
import { TablaComponent } from '../tabla/tabla.component';
import { IonButton, IonContent, IonTitle } from '@ionic/angular/standalone';
import { BotonesFlotantesComponent } from "../botones-flotantes/botones-flotantes.component";
import { SelectComponent } from "../select/select.component";
import { BtnCerrarComponent } from "../btn-cerrar/btn-cerrar.component";

@Component({
  selector: 'app-tabla-qr',
  templateUrl: './tabla-qr.component.html',
  styleUrls: ['./tabla-qr.component.scss'],
  imports: [MostrarQrComponent,
    TablaComponent, IonTitle, IonContent, BotonesFlotantesComponent, SelectComponent,
    IonButton, BtnCerrarComponent],
})
export class TablaQrComponent  implements OnInit {




  popUpAltaMesa: boolean = false;
  listaDeQr: Qr[] = [];
  qrSeleccionada: Qr|null = null;
  popUpMostrarProducto: boolean = false;
  public cabecerasTabla: string[] = [
    "Código",
    'Fecha',
    'Tipo',
  ];
  public listaDeAtributosTabla: string[] = [
    'codigo',
    'fecha',
    'tipo'
  ];
  public canalTabla: string | undefined = "mesa";
  public listaTabla:any[] = [];
  popUpMostrarQr: boolean = false;
  tipoDeQrSeleccionado: number = 0;

  public listaDeTiposDeQr: string[]|any[] = Object.values(TipoQr).filter(val => isNaN(Number(val)));
  listaSelectQr: { valor: any; nombre: string; }[] = [];
  
    constructor(private qrSer: QrService, private alertService:AlertService,
      private router:Router
    ) {}
  
    async ngOnInit() 
    {
      try 
      {
        this.listaSelectQr = await this.CrearListaSelect();
   
        this.listaDeQr = await this.TraerLista();
        this.listaTabla = await TablaQrComponent.CrearListaTabla(this.listaDeQr);
      } catch (error:any) 
      {
        this.alertService.MostrarError("Error",error.message);
      }
    }


  CrearListaSelect(): { valor: any; nombre: string; }[] | PromiseLike<{ valor: any; nombre: string; }[]> 
  {
    let lista:{ valor: any; nombre: string; }[] = [];
    let values = Object.values(TipoQr).filter(val => !isNaN(Number(val)));
    let nombres = Object.keys(TipoQr).filter(val => isNaN(Number(val)));
  
    if (values.length === nombres.length) {
      for (let i = 0; i < values.length; i++) {
        lista.push({
          valor: values[i],
          nombre: nombres[i]
        });
      }
    }
  
    return lista;
  }
  
  private async TraerLista() {
    let lista: Qr[] = [];

    try 
    {
      const data= await this.qrSer.TraerLista();
      const listaDeserializada = await QrService.DeserializarLista(data as any[]) as Qr[];
      lista = listaDeserializada;
    } catch (error: any) 
    {
      throw new Error(
        'Error al obtener la lista de clientes pendientes ' + error.message
      );
    }

    return lista;
  }

  onClickElemento($event: any) 
  {
    this.qrSeleccionada = QrService.TraerUnoPorId(this.listaDeQr,$event.id) as Qr;

    this.popUpMostrarQr = true;
  }

  onClickCerrarAltaMesa() 
  {
    this.popUpAltaMesa = false;
  }

  async onActualizarTabla(item: any)
  {
    this.listaDeQr = await this.TraerLista();
    this.listaTabla = await TablaQrComponent.CrearListaTabla(this.listaDeQr);
  }

  async onAgregarElemento(item: any)
  {
    this.listaDeQr = await this.TraerLista();
  }

  private static async CrearListaTabla(listaDeQr:Qr[])
  {
    let listaStr:any[] = [];

    if(listaDeQr)
    {
      for (let i = 0; i < listaDeQr.length; i++) 
      {
        listaStr.push(this.CrearUnObjetoTabla(listaDeQr[i])); 
      }
    }

    return listaStr;
  }
  
  private static CrearUnObjetoTabla(unaQr:Qr)
  {
    let unObjetoTabla:any;

    if(unaQr)
    {
      unObjetoTabla = 
      {
        id: unaQr.id,
        codigo: unaQr.codigo,
        tipo: TipoQr[unaQr.tipo],
        fecha: unaQr.fechaDeCreacion,
      }
    }

    return unObjetoTabla;
  }

  onClickBtnCrear() 
  {
    this.popUpAltaMesa = true;
  }

  onClickBtnCerrarMesa() 
  {
    this.popUpMostrarQr = false;
  }

  onSeleccionarTipoDeQr($event: any) 
  {
    this.tipoDeQrSeleccionado = $event.detail.value;
  }

  async onClickBtnCrearQr() 
  {
    try 
    {
      const qr = await this.qrSer.CrearUnQr(this.tipoDeQrSeleccionado);
      await this.alertService.MostrarMensajeOk(
        'QR creado',
        'El QR se ha creado correctamente'
      );
      await this.qrSer.CrearUnoBD(qr.codigo,qr.tipo,qr.fechaDeCreacion);
      this.onActualizarTabla(null);
      this.popUpAltaMesa = false;
    } catch (error) 
    {
      console.log("error:",error);
      this.alertService.MostrarError(
        'Error al crear el QR',
        'No se pudo crear el QR. Por favor, intente nuevamente más tarde.'
      );
    }
  }

  onClickCerrarAlta() 
  {
      this.popUpAltaMesa = false;
  }

}
