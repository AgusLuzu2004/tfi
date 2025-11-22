import { ChangeDetectorRef, Component, ElementRef, EventEmitter, NgZone, OnInit, Output, Renderer2, ViewChild } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { QRCodeComponent } from 'angularx-qrcode';
import { InputComponent } from "src/app/components/input/input.component";
import { SelectComponent } from "src/app/components/select/select.component";
import { Router } from '@angular/router';
import { FrmAuthService } from 'src/app/services/frm-auth';
import { AlertService } from 'src/app/services/alert';
import { MesaService } from 'src/app/services/mesa';
import { TipoMesa } from 'src/app/enums/tipo-mesa';
import { AndroidService } from 'src/app/services/android-service';
import { EstadoMesa } from 'src/app/enums/estado-mesa';
import { QrService } from 'src/app/services/qr-service';
import { TipoQr } from 'src/app/enums/tipo-qr';
import { Qr } from 'src/app/interface/qr';
import { BtnCerrarComponent } from "src/app/components/btn-cerrar/btn-cerrar.component";
import { LoaderComponent } from "src/app/components/loader/loader.component";
import { Mesa } from 'src/app/interface/mesa';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from 'src/app/services/supabase.service';
import { Filesystem } from '@capacitor/filesystem';
import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { BotonesFlotantesComponent } from "src/app/components/botones-flotantes/botones-flotantes.component";
import { TipoDeUsoMesa } from 'src/app/enums/tipo-de-uso-mesa';



@Component({
  selector: 'app-alta-mesa',
  templateUrl: './alta-mesa.component.html',
  styleUrls: ['./alta-mesa.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule, QRCodeComponent, InputComponent, SelectComponent,
    ReactiveFormsModule, BtnCerrarComponent, LoaderComponent, BotonesFlotantesComponent]
})
export class AltaMesaComponent implements OnInit {




  @Output() eventoBtnCerrar:EventEmitter<any> = new EventEmitter<any>();
  @Output() eventoBtnCrear:EventEmitter<any> = new EventEmitter<any>();
  @Output() eventoMostrarLoading:EventEmitter<any> = new EventEmitter<any>();
  @Output() eventoOcultarLoading:EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('divContenedor', { static: false }) divContenedor: ElementRef | undefined;
  qrData: Qr | null = null;
  mensajeError: string = '';
  frmMesa: FormGroup;
  listaDeTiposDeMesa: { valor: any; nombre: string; }[] = [];
  listaDeTiposDeUsoDeMesa: { valor: any; nombre: string; }[] = [];
  private yaAgregadoFoto:boolean = false;
  loader: boolean = false;
  private ftmContolCantidadComensales: FormControl = new FormControl('', [Validators.required, Validators.min(2), Validators.max(10)]);
  imagenMesa: any;

  constructor(
    private frmService:FrmAuthService,
    private alertService:AlertService,
    private mesaService:MesaService,
    private qrService:QrService,
    private renderer:Renderer2,
    private cd:ChangeDetectorRef,
    private zone: NgZone,
    private router:Router,
 

  )
  {
    this.frmMesa = new FormGroup({
      comensales: this.ftmContolCantidadComensales,
      tipo: new FormControl('', [Validators.required]),
      tipoDeUso: new FormControl('', [Validators.required]),
      foto: this.frmService.fotoUrl
    });

  
 
  }

  async ngOnInit()
  {
    const tiposDeMesaNombres = Object.keys(TipoMesa).filter(key => isNaN(Number(key)));
    const tiposDeMesaValues = Object.values(TipoMesa).filter(key => !isNaN(Number(key)));
    const tiposDeUsoDeMesaNombres = Object.keys(TipoDeUsoMesa).filter(key => isNaN(Number(key)));
    const tiposDeUsoDeMesaValues = Object.values(TipoDeUsoMesa).filter(key => !isNaN(Number(key)));
    try
    {
      this.frmMesa.reset();
      this.listaDeTiposDeMesa = this.ConvertirEnDiccionario(tiposDeMesaNombres,tiposDeMesaValues);
      this.listaDeTiposDeUsoDeMesa = this.ConvertirEnDiccionario(tiposDeUsoDeMesaNombres,tiposDeUsoDeMesaValues);
      this.frmMesa.patchValue({tipo: this.listaDeTiposDeMesa[0].valor});
      this.frmMesa.patchValue({tipoDeUso: this.listaDeTiposDeUsoDeMesa[0].valor});
      
    } catch (error:any)
    {
      this.alertService.MostrarError('Error',error.message);
    }
  }


  async onBtnCrearMesa()
  {
    let qr:any = undefined;
    let mensaje = '';
    let numero = 0;

    try
    {
      // this.frmMesa.patchValue({foto: "h"});
    
      if(!this.frmMesa.valid)
      {
        mensaje = this.mensajeDeErrorCantidadComensales ??
        this.frmService.mensajeDeErrorFotoUrl  
        ?? 'Debe completar los campos obligatorios';
        throw new Error(mensaje);
      }
        this.qrData = this.qrService.CrearUnQr(TipoQr.Mesa);
        this.cd.detectChanges();
        await this.qrService.CrearUnoBD(this.qrData.codigo,this.qrData.tipo,this.qrData.fechaDeCreacion);
        console.log("lo creo");

        const listaDeQr = await this.TraerListaDeQr(); 

        

        qr = QrService.TraerUnoPorCodigo(listaDeQr,this.qrData.codigo) as Qr;
        console.log("qr:",qr);
        if(!qr)
        {
          throw new Error("Error al crear la mesa");
        }
        const imgName = await this.mesaService.GuardarImagen(this.frmMesa.value.foto);

        const listaDeMesas = (await this.TraerListaDeMesas()) as Mesa[];
        console.log("listaDeMesas:",listaDeMesas);
        const ultimaMesa = MesaService.TraerElDeMayorNumero(listaDeMesas);
        console.log("ultimaMesa:",ultimaMesa);


        if(!ultimaMesa)
        {
          throw new Error("Error al crear la mesa");
        }

        numero = ultimaMesa.numero + 1;

        await this.mesaService.CrearUno(
          this.frmMesa.value.tipo,
          qr.id,
          this.frmMesa.value.comensales,
          this.frmMesa.value.tipoDeUso,
          imgName,numero,
          EstadoMesa.Disponible,
        );
      
      
        await this.alertService.MostrarMensajeOk(
          'Mesa creada',
          'La mesa se ha creado correctamente'
        );

        this.cd.detectChanges();
        this.eventoBtnCerrar.emit();
    
    } catch (error:any)
    {
      this.alertService.MostrarError('Error',error.message);
    }
  }

  private async TraerListaDeMesas()
  {
    let lista:Mesa[] = [];
    try 
    {
      const {data,error} = await this.mesaService.TraerLista();
      lista = (await this.mesaService.DeserializarLista(data as any[])) as Mesa[];
    } catch (error) 
    {
      throw new Error("Error al obtener la lista de mesas ");
    }

    return lista;
  }

  async onBtnAgregarFoto()
  {
    let rta = undefined;
    let blob:Blob|undefined;

    if(this.yaAgregadoFoto)
    {
      rta = await this.alertService.MostrarQuestion(
        "Foto agregada",
        "Ya agregaste una foto, ¿quieres reemplazarla?",
        "Cambiar foto",
        "Cancelar"
      );
    }

    if(rta?.isConfirmed == true || this.yaAgregadoFoto == false)
    {
  
      const img = await AndroidService.ObtenerImagenDeCamera();

      try 
      {
        if(!img)
        {
          throw new Error("Error al obtener la imagen");
        }
        const response = await fetch(img.webPath!);
        blob = await response.blob();
        this.frmMesa.patchValue({foto: blob});
        this.imagenMesa = img.webPath;
        this.yaAgregadoFoto = true;
        this.cd.detectChanges();
        this.alertService.MostrarMensajeOk('Foto agregada','La foto se ha agregado correctamente');
       
      } catch (error:any) 
      {
        this.alertService.MostrarError('Error',error.message);
      }
    }
  }

  private base64ToBlob(base64: string, mime: string) {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mime });
  }

  // private async PedirFotoCamaraConCordova()
  // {
  //   const options: CameraOptions = {
  //     quality: 90,
  //     destinationType: this.camara.DestinationType.DATA_URL, // Base64
  //     encodingType: this.camara.EncodingType.JPEG,
  //     mediaType: this.camara.MediaType.PICTURE,
  //     sourceType: this.camara.PictureSourceType.CAMERA // o PHOTOLIBRARY
  //   };

  //   const image = await this.camara.getPicture(options);

  //   return image;
  // }

 


  private ConvertirEnDiccionario(keys:any[],values:any[])
  {
    let lista:{valor:any,nombre:string}[] = [];

    if(keys && values)
    {
      keys.forEach((key, index) => {
        lista.push({valor:values[index],nombre:key});
      });
    }

    return lista;
  }

  private async TraerListaDeQr()
  {
    let lista:Qr[] = [];

    try
    {
      const data = await this.qrService.TraerLista();
      lista = QrService.DeserializarLista(data as any[]);
    } catch (error:any)
    {
      throw new Error("Error al obtener la lista de qr " + error.message);
    }

    return lista;
  }

  public onSeleccionarTipoMesa($event:any)
  {
    this.frmMesa.patchValue({tipo: $event.detail.value});
  }

  onSeleccionarTipoDeUsoDeMesa($event: any) 
  {
    this.frmMesa.patchValue({tipoDeUso: $event.detail.value});
  }

  get mensajeDeErrorCantidadComensales(): string | undefined {
    if (this.ftmContolCantidadComensales.errors) {

      return this.ftmContolCantidadComensales.errors['required']
        ? 'la cantidad de comensales es obligatoria'
        : this.ftmContolCantidadComensales.errors['min']
        ? 'la cantidad de comensales debe ser mayor o igual a 2'
        : this.ftmContolCantidadComensales.errors['max']
        ? 'la cantidad de comensales debe ser menor o igual a 10'
        : this.ftmContolCantidadComensales.errors['pattern']
        ? 'la cantidad de comensales debe ser un número': '';
    }
    return undefined;
  }

  get mensajeDeErrorTipoMesa(): string | undefined {
    if (this.frmMesa.value.tipo.errors) {
      return this.frmMesa.value.tipo.errors['required']
        ? 'Por favor, selecciona un tipo de mesa'
        : '';
    }
    return undefined;
  }

  onClickBtnCerrar()
  {
    this.eventoBtnCerrar.emit();
  }

  private async MostarLoading(callback: () => void,duracion:number)
  {
    try {
      
      this.renderer.setStyle(this.divContenedor?.nativeElement,'display','none');
      // this.renderer.setStyle(this.menuDeNavegacion?.nativeElement,'display','none');
      this.loader = true;

      await Promise.all([
        Promise.resolve(callback()), // Acción que querés ejecutar
        new Promise(resolve => setTimeout(resolve, duracion)) // Esperar al menos `duracion`
      ]);
  
      // Ocultar el loading
      this.loader = false;
      this.renderer.setStyle(this.divContenedor?.nativeElement,'display','flex');
      // this.renderer.setStyle(this.menuDeNavegacion?.nativeElement,'display','flex');
    } catch (error) 
    {
      throw new Error('Error al intentar mostrar el loading');
    }
  }

  onClickBtnBack() 
  {
    this.router.navigate(['/listado-de-mesas']);

    if(this.yaAgregadoFoto)
      {
        setTimeout(() => {
          window.location.reload(); // última opción, pero asegura reconexión
          }, 2000);
      }
  }
}
