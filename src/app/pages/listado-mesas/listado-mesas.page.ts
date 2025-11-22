import { ChangeDetectorRef, Component, ElementRef, OnInit, Renderer2 } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonButtons,IonButton, IonContent, IonHeader, IonModal, IonTitle, IonToolbar, IonList, IonItem, IonLabel, IonAvatar } from '@ionic/angular/standalone';
import { BotonesFlotantesComponent } from "src/app/components/botones-flotantes/botones-flotantes.component";
import { AltaMesaComponent } from "src/app/pages/alta-mesa/alta-mesa.component";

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
import { createClient } from '@supabase/supabase-js';
import { Mesa } from 'src/app/interface/mesa';
import { TablaComponent } from 'src/app/components/tabla/tabla.component';
import { MostarMesaComponent } from "src/app/components/mostar-mesa/mostar-mesa.component";
import { LoaderComponent } from "src/app/components/loader/loader.component";
import { ReservaService } from 'src/app/services/reserva';
import { TipoDeUsoMesa } from 'src/app/enums/tipo-de-uso-mesa';

const supabaseUrl = 'https://kxxjyhpulezcpebisgsj.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4eGp5aHB1bGV6Y3BlYmlzZ3NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcxODM4ODMsImV4cCI6MjA3Mjc1OTg4M30.mYlBy8020xAOFkoUyBazug17LfF2FkSCZm1K8lcjrA8';
const supabase = createClient(supabaseUrl, supabaseKey);

@Component({
  selector: 'app-listado-mesas',
  templateUrl: './listado-mesas.page.html',
  styleUrls: ['./listado-mesas.page.scss'],
  standalone: true,
  imports: [
    IonContent, ReactiveFormsModule,
    FormsModule, IonHeader, IonTitle, IonToolbar, CommonModule, IonModal, TablaComponent,
    IonButtons, IonButton, FormsModule, BotonesFlotantesComponent, AltaMesaComponent, IonList, 
    IonItem, IonLabel, IonAvatar, MostarMesaComponent, LoaderComponent
  ]
})
export class ListadoMesasPage implements OnInit {


  
    popUpAltaMesa: boolean = false;
    listaDeMesas: Mesa[] = [];
    mesaSeleccionada: Mesa|null = null;
    popUpMostrarProducto: boolean = false;
    public cabecerasTabla: string[] = [
      'Número',
      'Foto',
      'Tipo',
      'Estado',
    ];
    public listaDeAtributosTabla: string[] = [
      'numero',
      'fotoUrl',
      'tipo',
      'estado',
    ];
    public canalTabla: string | undefined = "mesa";
    public listaTabla:any[] = [];
    popUpMostrarMesa: boolean = false;
loader: any;
    
      constructor(private mesaSer: MesaService, private alertService:AlertService,
        private router:Router,private renderer:Renderer2, private reservaSer:ReservaService,
        private cd:ChangeDetectorRef,
      ) {}
    
      async ngOnInit() 
      {
        try 
        {
          // this.reservaSer.ActualizarReservasMesas();
          this.listaDeMesas = await this.TraerLista();
          this.listaTabla = await ListadoMesasPage.CrearListaTabla(this.listaDeMesas);
          this.cd.detectChanges();
        } catch (error:any) 
        {
          this.alertService.MostrarError("Error",error.message);
        }
      }
    
    private async TraerLista() {
      let lista: Mesa[] = [];
      
      try 
      {
        const { data, error } = await this.mesaSer.TraerLista();
        const listaDeserializada = await this.mesaSer.DeserializarLista(data) as Mesa[];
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
      this.mesaSeleccionada = MesaService.TraerUnoPorId(this.listaDeMesas,$event.id) as Mesa;
      console.log("this.mesaSeleccionada:",this.mesaSeleccionada);
      this.popUpMostrarMesa = true;
    }
  
    onClickCerrarAltaMesa() 
    {
      this.popUpAltaMesa = false;
    }

    async onActualizarTabla(item: any)
    {
      this.listaDeMesas = await this.TraerLista();
      this.listaTabla = await ListadoMesasPage.CrearListaTabla(this.listaDeMesas);
    }
  
    async onAgregarElemento(item: any)
    {
      this.listaDeMesas = await this.TraerLista();
      this.listaTabla = await ListadoMesasPage.CrearListaTabla(this.listaDeMesas);
    }
  
    private static async CrearListaTabla(listaDeMesa:Mesa[])
    {
      let listaStr:any[] = [];

      if(listaDeMesa)
      {
        for (let i = 0; i < listaDeMesa.length; i++) 
        {
          listaStr.push(this.CrearUnObjetoTabla(listaDeMesa[i])); 
        }
      }
  
      return listaStr;
    }
    
    private static CrearUnObjetoTabla(unaMesa:Mesa)
    {
      let unObjetoTabla:any;

      if(unaMesa)
      {
        unObjetoTabla = 
        {
          id: unaMesa.id,
          numero: unaMesa.numero,
          fotoUrl: unaMesa.fotoUrl,
          tipo: TipoMesa[unaMesa.tipo],
          tipoDeUso: TipoDeUsoMesa[unaMesa.tipoDeUso],
          estado: EstadoMesa[unaMesa.estado],
        }
      }

      return unObjetoTabla;
    }

    onClickBtnCrear() 
    {
      this.router.navigate(['/alta-mesa']);
    }

    onClickBtnCerrarMesa() 
    {
      this.popUpMostrarMesa = false;
    }

    async onAltaMesa() 
    {
      this.listaDeMesas = await this.TraerLista();
      this.listaTabla = await ListadoMesasPage.CrearListaTabla(this.listaDeMesas);
    }

    onOcultarLoading($event: any) 
    {
      // this.renderer.setStyle($event,'display','flex');
      this.loader = false;
    }

    onMostrarLoading($event: any) 
    {
      const elemento = $event as ElementRef;
      this.renderer.setStyle(elemento.nativeElement,'display','none');
      this.popUpAltaMesa = false;
      this.loader = true;
    }
}
