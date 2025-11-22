import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { InputComponent } from '../input/input.component';
import { Roles } from 'src/app/enums/roles';
import { FormControl, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FrmAuthService } from 'src/app/services/frm-auth';
import { TipoEmpleado } from 'src/app/interface/tipo-empleado';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';
import { BotonesFlotantesComponent } from '../botones-flotantes/botones-flotantes.component';
import { AndroidService } from 'src/app/services/android-service';
import { Usuario } from 'src/app/class/usuario';
import { AlertService } from 'src/app/services/alert';
import { Capacitor } from '@capacitor/core';
import { CapacitorBarcodeScannerTypeHint } from '@capacitor/barcode-scanner';
import { SelectComponent } from "../select/select.component";
import { IonButton } from '@ionic/angular/standalone';
import { NgStyle } from '@angular/common';
import { IonIcon } from '@ionic/angular/standalone';

@Component({
  selector: 'app-registro',
  templateUrl: './registro.component.html',
  styleUrls: ['./registro.component.scss'],
  imports: [
    InputComponent, BotonesFlotantesComponent,
    SelectComponent, IonButton, NgStyle, IonIcon,
    FormsModule,
    ReactiveFormsModule
]
})
export class RegistroComponent  implements OnInit {


  @Input() rol:Roles = Roles.Anonimo;
  @Input() evevntoAgregarFoto:EventEmitter<any> = new EventEmitter<any>();
  @Input() btnConfirmarTexto:string = 'Crear';
  @Input() estilosBtnConfirmar: { [klass: string]: any; }|null|undefined;
  @Input() btnQr:boolean = false;
  @Input() estilosIonItem: { [klass: string]: any; }|null|undefined = { 'margin-top': '5px', 'margin-bottom': '5px', 'margin-left': '1px', 'margin-right': '1px', 'width': '90vw' };;
  @Output() eventoRegistro:EventEmitter<FormGroup> = new EventEmitter<FormGroup>();
  yaAgregoFoto:boolean = false;
  frmRegistro: FormGroup;
  rolstr:string = Roles[this.rol];
  listaDeTiposDeEmpleados: TipoEmpleado[] = [];

  datosArray = [
    { key: 'cuil', value: '9876543210' },
    { key: 'apellido', value: 'Pedro' },
    { key: 'nombre', value: 'Juan' },
    { key: 'dni', value: '12345679' },
    { key: 'email', value: 'pedro@example.com' },
    { key: 'clave', value: '12345678' },
    { key: 'foto', value: 'http://foto.com/juan.jpg' }
  ]

  

  listaDeTiposDeEmpleadosStr: {valor:any,nombre:string}[] = [] ;

  constructor(private frmService:FrmAuthService,
    private tipoEmpleadoService:TipoEmpleadoService,
    private alertService:AlertService,
  )
  { 
    this.frmRegistro = new FormGroup({
      // cuil: frmService.cuil,
      apellido: frmService.apellido,
      nombre: frmService.nombre,
      // dni: frmService.dni,
      // email: frmService.email,
      // clave: frmService.clave,
      foto: frmService.fotoUrl, 
    });
    this.estilosIonItem = { 'margin-top': '5px', 'margin-bottom': '5px', 'margin-left': '1px', 'margin-right': '1px', 'width': '90vw' };

  }

  async ngOnInit() 
  {
    try 
    {
      this.frmRegistro.reset();
     
      if(this.rol !== Roles.Anonimo)
      {
        this.frmRegistro.addControl('cuil',this.frmService.cuil);
        this.frmRegistro.addControl('dni',this.frmService.dni);
        this.frmRegistro.addControl('email',this.frmService.email);
        this.frmRegistro.addControl('clave',this.frmService.clave);
      }

      if(this.rol == Roles.Cliente)
      {
        this.frmRegistro.addControl('repetirClave',this.frmService.repetirClave);
        this.frmRegistro.addValidators(FrmAuthService.VerificarQueSeanIguales('clave','repetirClave'));
      }

      if(this.rol === Roles.Empleado)
      {
        this.frmRegistro.addControl('idDeTipo',this.frmService.tipoEmpleado);
      }
      
      this.listaDeTiposDeEmpleados = await this.TraerListaDeTiposDeEmpleados();
      this.listaDeTiposDeEmpleadosStr = await this.ObtenerListaDeTiposDeEmpleadosStr(this.listaDeTiposDeEmpleados);
    
      this.rolstr = Roles[this.rol];
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
   
  }

  onBtnRegistroClick()
  {
    let mensaje:string;
    
    if(this.frmRegistro.valid)
    {
      this.eventoRegistro.emit(this.frmRegistro);
    }else{
      mensaje = this.frmService.mensajeDeErrorApellido ?? this.frmService.mensajeDeErrorNombreCompleto  
      ?? this.frmService.mensajeDeErrorFotoUrl ?? this.frmService.mensajeDeErrorEmail ??
       this.frmService.mensajeDeErrorClave 
      ??  this.frmService.mensajeDeErrorCuil
      ?? this.frmService.mensajeDeErrorDni ?? this.frmService.mensajeDeErrorFotoUrl ?? 
      this.frmService.mensajeDeErrorRepetirClave
      ?? 'Datos inválidos';

      console.log("this.frmRegistro.valid:",this.frmRegistro.valid);
      console.log("this.frmRegistro controls:",this.frmRegistro.controls);
      console.log("this.frmRegistro errors:",this.frmRegistro.errors);
      Object.keys(this.frmRegistro.controls).forEach(key => {
        console.log(key, this.frmRegistro.get(key)?.errors);
      });
      this.alertService.MostrarError("Error",mensaje);
    }
  }

  async btnAniadirFotoDeCamaraClick() 
  {
    let rta = null;

    if(this.yaAgregoFoto)
    {
      rta = await this.alertService.MostrarQuestion(
        "Foto agregada",
        "Ya agregaste una foto, ¿quieres reemplazarla?",
        "Cambiar foto",
        "Cancelar"
      );
    }

    if(rta?.isConfirmed == true || this.yaAgregoFoto == false)
    {
      

      try {

        const image = await AndroidService.ObtenerImagenDeCamera();

        if(!image)
        {
          throw new Error("Error al obtener la imagen");
        }

        const response = await fetch(image.webPath!);
        const blob = await response.blob();
        // const rta = await this.alertService.ConfirmarImagen(image);
        this.frmRegistro.patchValue({foto: blob});
        this.alertService.MostrarMensajeOk(
          "Foto Agregada",
          "Tu foto se agregó correctamente"
        );
        this.yaAgregoFoto = true;
        this.evevntoAgregarFoto.emit();
      
        
      } catch (error:any) 
      {
        this.alertService.MostrarError('Error',error.message);
      }
    }
  }


  async btnQrClick() 
  {
    let rta = await AndroidService.LeerQr();
    let datos = undefined;

    if(rta && rta.format === CapacitorBarcodeScannerTypeHint.PDF_417)
    {
      datos = this.ObtenerDatosPorQrKeyValue(rta.ScanResult);
      this.CompletarDatosPorKeyValue(datos);
    }
  }

 

  private async TraerListaDeTiposDeEmpleados()
  {
    let lista:TipoEmpleado[] = [];

    try 
    {
      const {data,error} = await this.tipoEmpleadoService.TraerLista();
      lista = TipoEmpleadoService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de tipo de empleados " + error.message);
    }

    return lista;
  }

  private async ObtenerListaDeTiposDeEmpleadosStr(listaDeTiposDeEmpleados:TipoEmpleado[])
  {
    let lista:{valor:any,nombre:string}[] = [];

    if(this.listaDeTiposDeEmpleados)
    {
      listaDeTiposDeEmpleados.forEach(element => {
        lista.push({valor:element.id,nombre:element.nombre});
      });
    }

    return lista;
  }

  private ObtenerDatosPorQrKeyValue(scanResult: string) {
    let rta: { key: string; value: string }[] = [];
    let keys: string[]  = [
      "cuil",
      "apellido",
      "nombre",
      "sexo",
      "dni",
      "clase",
      "fechaNacimiento",
      "fechaEmision",
      "tramite",
    ];
  
    if (scanResult) {
      const valores = scanResult.split("@");
  
      keys.forEach((key, index) => {
        rta.push({ key: key, value: valores[index] ?? "" });
      });
    }
  
    return rta;
  }

  async onClickBtnCompletarDatos()
  {
    let rta = undefined;

    if(this.datosArray)
    {
      this.CompletarDatosPorKeyValue(this.datosArray);
    }
  }

  onSeleccionarTipoDeEmpleado($event: any) 
  {
    try 
    {
      const idDeTipo = $event.detail.value;
    
      if(TipoEmpleadoService.TraerUnoPorId(this.listaDeTiposDeEmpleados,idDeTipo) !== undefined)
      {
        this.frmRegistro.patchValue({idDeTipo:$event.detail.value});
        // console.log("idDeTipo:",idDeTipo);
      }  
    } catch (error:any) 
    {
      this.alertService.MostrarError('Error',error.message);
    }
  }

  private async CompletarDatosPorKeyValue(datos:{key:string,value:string}[])
  {
    let rta = undefined;

    if(datos)
    {
      for (let index = 0; index < datos.length; index++)
      {
        this.frmRegistro.patchValue({[datos[index].key]:datos[index].value});
       
      }
    }

    return rta;
  }


  

  





}
