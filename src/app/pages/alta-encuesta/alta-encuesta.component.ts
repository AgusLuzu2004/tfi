import { AfterViewInit, Component, ElementRef, EventEmitter, OnInit, Output, QueryList, Renderer2, ViewChild, ViewChildren } from '@angular/core';
import { SelectComponent } from "../../components/select/select.component";
import { RadioGroupChangeEventDetail } from '@ionic/angular';
import { IonRadioGroupCustomEvent } from '@ionic/core';
import { BtnCerrarComponent } from '../../components/btn-cerrar/btn-cerrar.component';
import { IonRadioGroup, IonItem, IonRadio, IonLabel, IonSegment, IonSegmentButton, IonTitle, IonCard, IonCardContent, IonCardTitle, IonButton, IonIcon, IonContent } from '@ionic/angular/standalone';
import { EncuestaService } from 'src/app/services/encuesta-service';
import { AlertService } from 'src/app/services/alert';
import { OrdenService } from 'src/app/services/orden-service';
import { UsuarioService } from 'src/app/services/usuario';
import { Auth } from 'src/app/services/auth';
import { Roles } from 'src/app/enums/roles';
import { environment } from 'src/environments/environment';
import { Usuario } from 'src/app/class/usuario';
import { Orden } from 'src/app/interface/orden';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgStyle } from '@angular/common';
import { RespuestaDePregunta } from 'src/app/interface/respuesta-de-pregunta';
import { Pregunta } from 'src/app/interface/pregunta';
import { Encuesta } from 'src/app/interface/encuesta';
import { PreguntaService } from 'src/app/services/pregunta-service';
import { RespuestaService } from 'src/app/services/respuesta-service';
import { RegistroDeEncuestaService } from 'src/app/services/registro-de-encuesta-service';
import { RegistroDeEncuesta } from 'src/app/interface/registro-de-encuesta';
import { BotonesFlotantesComponent } from 'src/app/components/botones-flotantes/botones-flotantes.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-alta-encuesta',
  templateUrl: './alta-encuesta.component.html',
  styleUrls: ['./alta-encuesta.component.scss'],
  imports: [SelectComponent, BtnCerrarComponent, IonTitle, IonRadioGroup,
    IonRadioGroup,
    IonItem,
    IonRadio,
    IonLabel,
    IonSegment,
    IonSegmentButton,
    IonTitle,
    IonCard,
    IonCardContent,
    IonCardTitle, IonButton,
    ReactiveFormsModule,
    FormsModule, IonIcon,NgStyle,IonContent,
    BotonesFlotantesComponent
  ],
})
export class AltaEncuestaComponent  implements OnInit ,AfterViewInit{




  ordenActual:Orden|undefined;
  usuario:Usuario|undefined;


  @Output() eventoCerrar:EventEmitter<any> = new EventEmitter();
  @Output() eventoCrear:EventEmitter<any> = new EventEmitter();

  @ViewChild('contenedorDeBotones') contenedorDeBotones!: ElementRef;
  @ViewChild('segmentButtonsIcon') segmentButtonsIcon!: ElementRef;
  


  nivelesDeSatisfaccion: {valor:number,nombre:string}[] = [
    {valor:20,nombre:'Excelente'},
    {valor:15,nombre:'Muy Bueno'},
    {valor:10,nombre:'Bueno'},
    {valor:5,nombre:'Regular'},
    {valor:0,nombre:'Malo'}
  ];

  nivelesDeSatisfaccionConIconos: {valor:number,nombre:string,icono:string}[] = [
    {valor:20,nombre:'Excelente',icono:"star-outline" },
    {valor:15,nombre:'Muy Bueno',icono:"happy-outline"},
    {valor:10,nombre:'Bueno',icono:"thumbs-up-outline"},
    {valor:5,nombre:'Regular',icono:"sad-outline"},
    {valor:0,nombre:'Malo',icono:"skull-outline"}
  ];
listaDeBotones: any;
  nivelesDeSatisfaccionConColores: any;
  colores: string[] = ['var(--green)','var(--blue)','var(--yellow)',
    'var(--red-bright)','var(--red)'
  ];

  listaDeRespuestas: RespuestaDePregunta[] = [];
  listaDePreguntas: Pregunta[] = [];
  listaDeEncuestas: Encuesta[] = [];
  listaDeRegistrosDeEncuestas: RegistroDeEncuesta[] = [];

  atencionMozo:FormControl = new FormControl('',[Validators.required]);
  ambienteDelLugar:FormControl =new FormControl('',[Validators.required]);
  calidadDeLaComida:FormControl =new FormControl('',[Validators.required]);
  
  frmGroupEncuesta: FormGroup = new FormGroup({
    atencionMozo:this.atencionMozo,
    ambienteDelLugar:this.ambienteDelLugar,
    calidadDeLaComida:this.calidadDeLaComida,
  });



  constructor(private encuestaSer:EncuestaService,
    private alertService:AlertService,private ordenService:OrdenService,
    private usuarioSer:UsuarioService,private authService:Auth,
    private preguntaSer:PreguntaService,
    private respuestaSer:RespuestaService,
    private registroDeEncuestasSer:RegistroDeEncuestaService,
    private router:Router,	
    private renderer:Renderer2,
  ) { }

  async ngOnInit() 
  {
    try 
    {
     
      this.usuario = await this.ObtenerUsuario();
      this.ordenActual = await this.TraerOrdenActual(this.usuario as Usuario);
      this.listaDeEncuestas = await this.TraerEncuestas();
      this.listaDePreguntas = await this.FiltrarPreguntasPorEncuesta(this.listaDeEncuestas[0]);
      this.nivelesDeSatisfaccionConColores = AltaEncuestaComponent.CrearListaDeNivelesDeSatisfaccionConColores(this.nivelesDeSatisfaccion,this.colores);
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  async ngAfterViewInit() 
  {
    try 
    {
     
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  onClickBtnCerrar() 
  {
    this.eventoCerrar.emit();
  }

  async onClickBtnCrear() 
  {
    try 
    {
      if(!this.ordenActual)
      {
        throw new Error("Error al obtener el orden actual");
      }

      await this.registroDeEncuestasSer.CrearUno(this.ordenActual?.id,this.listaDeEncuestas[0].id);
      this.listaDeRegistrosDeEncuestas = await this.TraerListaDeRegistrosDeEncuestas();
      const registro = RegistroDeEncuestaService.TraerElDeMayorId(this.listaDeRegistrosDeEncuestas);

      if(!registro)
      {
        throw new Error("Error al obtener el registro de encuestas");
      }

      await this.respuestaSer.CrearUno(registro.id,
        this.listaDePreguntas[1].id as number,
        this.frmGroupEncuesta.value.atencionMozo as number);

      await this.respuestaSer.CrearUno(registro.id,
        this.listaDePreguntas[2].id as number,
        this.frmGroupEncuesta.value.ambienteDelLugar as number);

      await this.respuestaSer.CrearUno(registro.id,
        this.listaDePreguntas[0].id as number,
        this.frmGroupEncuesta.value.calidadDeLaComida as number);

      await this.alertService.MostrarMensajeOk("Encuesta Guardada",
        "La encuesta ha sido guardada con exito"
      );
  
      this.eventoCrear.emit(registro);
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  onSelectSelect($event: any) 
  {
    let respuesta:RespuestaDePregunta|undefined;
    let elementoValor;
    try 
    {
      elementoValor = $event.target.value as number;

      this.frmGroupEncuesta.patchValue({atencionMozo:elementoValor});
      
      
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  onClickSegmentButton(event:any,valor:number) 
  {
    let respuesta:RespuestaDePregunta|undefined;
    
    try 
    {
      const segmentButton = event.target as HTMLElement;
      const hijos = this.contenedorDeBotones.nativeElement.children;
      const nivelDeSatisfaccion = valor;
      this.frmGroupEncuesta.patchValue({ambienteDelLugar:nivelDeSatisfaccion});
      this.DesabilitarBotones(hijos);
      this.renderer.setAttribute(segmentButton,'disabled','false');
      this.renderer.setStyle(segmentButton,'--background','var(--yellow)');
      this.renderer.setStyle(segmentButton,'--color','var(--yellow)');
     
      
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  botonDeSatisfaccionClick(boton:any,valor:number) 
  {
   
    try 
    {
      const hijos = this.contenedorDeBotones.nativeElement.children;
      const botonElemento = boton.currentTarget  as HTMLElement;
      const nivelDeSatisfaccion = valor;
      this.DesabilitarBotones(hijos);
      this.renderer.setAttribute(botonElemento,'disabled','false');
      this.frmGroupEncuesta.patchValue({calidadDeLaComida:nivelDeSatisfaccion});

      
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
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
        const dataUser = await this.authService.getSesion();
        if(!dataUser?.data?.session?.user)
        {
          throw new Error("Error al obtener la session del usuario");
        }
        const {data, error} = await this.usuarioSer.TraerUnoPorEmailBD(dataUser.data.session.user.email as string);
        const dataUsuario = data as any[];
        usuario = await this.usuarioSer.DeserializarUno(dataUsuario[0]) as Usuario;
      }

    } catch (error)
    {
      throw error;
    }

    return usuario;
  }

  private async TraerOrdenActual(usuario:Usuario)
  {
    let rta:Orden|undefined;

    try 
    {
      const {data,error} = await this.ordenService.FiltrarIdDelClienteBD(usuario.id as number);
      const dataOrden = data as any[];
      const listaDeserializada = await OrdenService.DeserializarLista(dataOrden) as Orden[];
      rta = OrdenService.TraerOrdenActiva(listaDeserializada) as Orden;
    } catch (error:any) 
    {
      console.log("error:",error);
      throw new Error("Error al obtener el usuario " + error.message);
    }

    return rta;
  }

  private static CrearListaDeNivelesDeSatisfaccionConColores(nivelesDeSatisfaccion:any[],colores:string[])
  {
    let lista:any[] = [];

    if(nivelesDeSatisfaccion)
    {
      for (let i = 0; i < nivelesDeSatisfaccion.length; i++) 
      {
        lista.push(this.CrearBotonDeNivelDeSatisfaccion(nivelesDeSatisfaccion[i],colores[i]));
      }
    }

    return lista;
  }

  static CrearBotonDeNivelDeSatisfaccion(nivelDeSatisfaccion:any,color:string)
  {
    let boton:any;

    if(nivelDeSatisfaccion)
    {
      boton = 
      {
        id: nivelDeSatisfaccion.valor,
        nombre: nivelDeSatisfaccion.nombre,
        color: color
      }
    }

    return boton;
  }

  private async TraerEncuestas()
  {
    let lista:Encuesta[] = [];
    try
    {
      const {data,error} = await this.encuestaSer.TraerLista();
      lista = EncuestaService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de encuestas " + error.message);
    }

    return lista;
  }

  private async FiltrarPreguntasPorEncuesta(encuesta:Encuesta)
  {
    let lista:Pregunta[] = [];
    try
    {
      const {data,error} = await this.preguntaSer.FiltrarIdDeEncuestaBD(encuesta.id);
      lista = PreguntaService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de preguntas " + error.message);
    }

    return lista;
  }

  private async TraerListaDeRegistrosDeEncuestas()
  {
    let lista:RegistroDeEncuesta[] = [];
    try
    {
      const {data,error} = await this.registroDeEncuestasSer.TraerLista();
      lista = RegistroDeEncuestaService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de registros de encuestas " + error.message);
    }
    return lista;
  }

  onClickBtnBack() 
  {
    this.router.navigate(['/inicio']);
  }

  private DesabilitarBotones(listaDeBotones:HTMLCollection)
  {
    let rta:boolean = false;
   
    if(listaDeBotones)
    {
      const botones = Array.from(this.contenedorDeBotones.nativeElement.children) as HTMLElement[];

      botones.forEach(boton => 
      {
        this.renderer.setAttribute(boton,'disabled','true');
      });
    }

    return rta;
  }




}
