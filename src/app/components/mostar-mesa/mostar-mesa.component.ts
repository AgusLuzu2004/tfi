import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { BtnCerrarComponent } from '../btn-cerrar/btn-cerrar.component';
import { FechaPipe } from 'src/app/pipes/fecha.pipe';
import { DniPipe } from 'src/app/pipes/dni.pipe';
import { RolePipe } from 'src/app/pipes/role.pipe';
import { IonButton } from '@ionic/angular/standalone';
import { NgStyle, TitleCasePipe } from '@angular/common';
import { MesaService } from 'src/app/services/mesa';
import { AlertService } from 'src/app/services/alert';
import { Auth } from 'src/app/services/auth';
import { Router } from '@angular/router';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';
import { TipoEmpleado } from 'src/app/interface/tipo-empleado';
import { Mesa } from 'src/app/interface/mesa';
import { TipoMesaPipe } from "../../pipes/tipo-mesa-pipe";
import { QrService } from 'src/app/services/qr-service';
import { Qr } from 'src/app/interface/qr';
import { EstadoMesa } from 'src/app/enums/estado-mesa';
import { EstadoMesaPipe } from "../../pipes/estado-mesa-pipe";
import { TipoUsoMesaPipe } from "../../pipes/tipo-uso-mesa-pipe";

@Component({
  selector: 'app-mostar-mesa',
  templateUrl: './mostar-mesa.component.html',
  styleUrls: ['./mostar-mesa.component.scss'],
  imports: [RolePipe, DniPipe, FechaPipe,
    NgStyle, TitleCasePipe, IonButton, BtnCerrarComponent, 
    TipoMesaPipe, EstadoMesaPipe, TipoUsoMesaPipe],
})
export class MostarMesaComponent  implements OnInit {


  @Input() titulo: string = 'mesa';
  @Input() mesa: Mesa|null = null;
  @Input() btnEditarEstado: boolean = false;
  @Input() btnDescargarQr: boolean = false;
  @Input() btnAsignarMesa: boolean = false;
  @Input() backgroundColor: string = 'var(--black)';
  @Output() eventoDesavilitar: EventEmitter<Mesa> = new EventEmitter();
  @Output() eventoActivar: EventEmitter<Mesa> = new EventEmitter();
  @Output() eventoCerrarPopUp: EventEmitter<void> = new EventEmitter();
  @Output() eventoDescargarQr: EventEmitter<Mesa> = new EventEmitter();
  @Output() eventoAsignarMesa: EventEmitter<Mesa> = new EventEmitter();
  estadomesa: string|undefined;
  listaDemesas: Mesa[] = [];
  listaTablaIngresos: any[]  = [];
  listaDeAtributosIngresos: string[]  = [];
  listaDeColumnasIngresos: string[] = [];
  rolmesaStr: string = '';
  tipoDeEmpleadoStr: string = '';
  estadoMesa: any;
  qr: Qr|null = null;



  constructor(private mesaSer:MesaService,
    private alertSer:AlertService,private auth:Auth,
    private qrService:QrService,

  ) 
  { 

  }

  onClickBtnAsignarMesa() 
  {
    this.eventoAsignarMesa.emit(this.mesa as Mesa);
    this.eventoCerrarPopUp.emit();
  }

  async ngOnInit() 
  {
    try
    {
      console.log("this.mesa:",this.mesa);
     if(this.mesa)
     {
      this.qr = await this.TraerQrCode();
      this.estadoMesa = EstadoMesa[this.mesa?.estado].toLowerCase();
     }
    } catch (error:any)
    {
      this.alertSer.MostrarError("Error",error.message);
    }
  }


  async onClickBtnActivar() 
  {
   
    try {
    
      this.eventoActivar.emit(this.mesa as Mesa); 
      this.btnEditarEstado = false;
    } catch (error) 
    {
      this.alertSer.MostrarError('Error','No se pudo deshabilitar el mesa');
    }
  }

  async onClickBtnDesavilitar() 
  {
    try 
    {
     
      this.eventoDesavilitar.emit(this.mesa as Mesa);
      this.btnEditarEstado = false;
    } catch (error) 
    {
      this.alertSer.MostrarError('Error','No se pudo deshabilitar el mesa');
    }
  }


  onClickCerrar() 
  {
    this.eventoCerrarPopUp.emit();
  }

  async onClickBtnDescargarQr() 
  {
    try 
    {
      if(!this.qr)
      {
        throw new Error("No se pudo obtener el QR");
      }
      const link = document.createElement('a');
      link.href = await this.qrService.generarQRImagen(this.qr?.codigo as string) ;
      link.download = 'qrcode.png'; // nombre del archivo
      this.eventoDescargarQr.emit(this.mesa as Mesa);
      link.click();  
    } catch (error) 
    {
      this.alertSer.MostrarError('Error','No se pudo obtener el QR');
    }

  
   ;
  }

  private async TraerQrCode()
  {
    let qrCode;
    try
    {
      const data= await this.qrService.TraerLista();
      const listaDeQr = QrService.DeserializarLista(data as any[]);
      qrCode = QrService.TraerUnoPorId(listaDeQr,this.mesa?.idDeQr as number) as Qr;
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de tipo de empleados " + error.message);
    }

    return qrCode;
  }
}
