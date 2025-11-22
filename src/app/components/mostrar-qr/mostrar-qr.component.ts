import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Qr } from 'src/app/interface/qr';
import { AlertService } from 'src/app/services/alert';
import { QrService } from 'src/app/services/qr-service';


import { BtnCerrarComponent } from '../btn-cerrar/btn-cerrar.component';
import { FechaPipe } from 'src/app/pipes/fecha.pipe';
import { DniPipe } from 'src/app/pipes/dni.pipe';
import { RolePipe } from 'src/app/pipes/role.pipe';
import { IonButton } from '@ionic/angular/standalone';
import { NgStyle, TitleCasePipe } from '@angular/common';
import { MesaService } from 'src/app/services/mesa';
import { Auth } from 'src/app/services/auth';
import { Router } from '@angular/router';
import { TipoEmpleadoService } from 'src/app/services/tipo-empleado';
import { TipoEmpleado } from 'src/app/interface/tipo-empleado';
import { Mesa } from 'src/app/interface/mesa';
import { TipoMesaPipe } from "../../pipes/tipo-mesa-pipe";
import { EstadoMesa } from 'src/app/enums/estado-mesa';
import { EstadoMesaPipe } from "../../pipes/estado-mesa-pipe";
import { TipoQrPipe } from "../../pipes/tipo-qr-pipe";
import { TipoQr } from 'src/app/enums/tipo-qr';
import { IEstadoDeSatisfaccion } from 'src/app/interface/estado-de-satisfaccion';
import { IEstadoDeSatisfaccionService } from 'src/app/services/estado-de-satisfaccion-service';

@Component({
  selector: 'app-mostrar-qr',
  templateUrl: './mostrar-qr.component.html',
  styleUrls: ['./mostrar-qr.component.scss'],
  imports: [RolePipe, DniPipe, FechaPipe,
    NgStyle, TitleCasePipe, IonButton, BtnCerrarComponent, TipoMesaPipe, EstadoMesaPipe, TipoQrPipe]
})
export class MostrarQrComponent  implements OnInit {


  @Input() titulo: string = 'mesa';
  @Input() qr: Qr|null = null;
  @Input() btnEditarEstado: boolean = false;
  @Input() btnDescargarQr: boolean = false;
  @Input() btnAsignarMesa: boolean = false;
  @Input() backgroundColor: string = 'var(--black)';
  @Output() eventoDesavilitar: EventEmitter<any> = new EventEmitter();
  @Output() eventoActivar: EventEmitter<any> = new EventEmitter();
  @Output() eventoCerrarPopUp: EventEmitter<void> = new EventEmitter();
  @Output() eventoDescargarQr: EventEmitter<any> = new EventEmitter();
  @Output() eventoAsignarMesa: EventEmitter<any> = new EventEmitter();
  estadomesa: string|undefined;
  listaTablaIngresos: any[]  = [];
  listaDeAtributosIngresos: string[]  = [];
  listaDeColumnasIngresos: string[] = [];
  rolmesaStr: string = '';
  tipoDeEmpleadoStr: string = '';
  estadoMesa: any;
  mesaQr: Mesa|null = null;
  esDeMesaQr: boolean = false;
  listaDeMesas: Mesa[] = [];
  estadoDeSactisfaccionQr: IEstadoDeSatisfaccion|null = null;



  constructor(private qrService:QrService,private alertSer:AlertService,private mesaService:MesaService,
    private estadoDeSatisfaccionService:IEstadoDeSatisfaccionService

  ) 
  { 

  }

  onClickBtnAsignarMesa() 
  {
    this.eventoAsignarMesa.emit(this.qr);
  }

  async ngOnInit() 
  {
    try
    {
      this.esDeMesaQr = this.qr?.tipo === TipoQr.Mesa;

      if(this.esDeMesaQr)
      {
        const {data,error} = await this.mesaService.TraerUnoPorQrCodeBD(this.qr?.id as number);
        const lista = data as any[];
        this.mesaQr = await this.mesaService.DeserializarUno(lista[0]) as Mesa;
      }else
      {
        if(this.qr?.tipo === TipoQr.Propina)
        {
          const {data,error} = await this.estadoDeSatisfaccionService.TraerUnoPorIdDeQrBD(this.qr?.id as number);
          const lista = data as any[];
          console.log("lista:",lista);
          this.estadoDeSactisfaccionQr = await IEstadoDeSatisfaccionService.DeserializarUno(lista[0]) as IEstadoDeSatisfaccion;
        }
      }

      
    } catch (error:any)
    {
      this.alertSer.MostrarError("Error",error.message);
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
      this.eventoDescargarQr.emit(this.qr);
      link.click();  
    } catch (error) 
    {
      this.alertSer.MostrarError('Error','No se pudo obtener el QR');
    }

  
   ;
  }

  private async TraerListaDeMesas()
  {
    let lista:Mesa[] = [];
    try 
    {
      const {data,error} = await this.mesaService.TraerLista();
      const listaDeserializada = await this.mesaService.DeserializarLista(data);
      lista = MesaService.FiltrarPorEstado(listaDeserializada,EstadoMesa.Disponible);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de mesas " + error.message);
    }
    return lista;
  }

  async onClickBtnEliminarQr() 
  {
    try 
    {
      await this.qrService.EliminarUno(this.qr?.id as number);
      this.alertSer.MostrarMensajeOk("Eliminacion Completada",'Se ha eliminado el QR');
    } catch (error:any) 
    {
      this.alertSer.MostrarError("Error",error.message);
    }
   
  }



}
