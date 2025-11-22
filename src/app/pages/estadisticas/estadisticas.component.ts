import { TitleCasePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonIcon, IonTitle } from '@ionic/angular/standalone';
import { BotonesFlotantesComponent } from 'src/app/components/botones-flotantes/botones-flotantes.component';
import { GraficoBarraComponent } from 'src/app/components/grafico-barra/grafico-barra.component';
import { GraficoLineaComponent } from 'src/app/components/grafico-linea/grafico-linea.component';
import { GraficoTortaComponent } from "src/app/components/grafico-torta/grafico-torta.component";
import { NivelesDeSatisfaccion } from 'src/app/enums/estado-satisfaccion';
import { Encuesta } from 'src/app/interface/encuesta';
import { Pregunta } from 'src/app/interface/pregunta';
import { RegistroDeEncuesta } from 'src/app/interface/registro-de-encuesta';
import { RespuestaDePregunta } from 'src/app/interface/respuesta-de-pregunta';
import { AlertService } from 'src/app/services/alert';
import { EncuestaService } from 'src/app/services/encuesta-service';
import { OrdenService } from 'src/app/services/orden-service';
import { PreguntaService } from 'src/app/services/pregunta-service';
import { RegistroDeEncuestaService } from 'src/app/services/registro-de-encuesta-service';
import { RespuestaService } from 'src/app/services/respuesta-service';
import { UsuarioService } from 'src/app/services/usuario';

@Component({
  selector: 'app-estadisticas',
  templateUrl: './estadisticas.component.html',
  styleUrls: ['./estadisticas.component.scss'],
  imports: [
    IonIcon,
    GraficoTortaComponent,
    GraficoBarraComponent,
    GraficoLineaComponent,IonContent,BotonesFlotantesComponent,
    IonTitle,TitleCasePipe
]
})
export class EstadisticasComponent  implements OnInit {

  listaDeEstadisticas: any[] = [50,30,20];
  labelsListNames: any[]  = ["Excelente","Muy Bueno","Bueno","Regular","Malo"];
  listaDeEncustas:Encuesta[] = [];
  listaDeRegistrosDeEncuestas:RegistroDeEncuesta[] = [];
  listaDePreguntas:Pregunta[] = [];
  listaDeRespuestas:RespuestaDePregunta[] = [];
  listaDeListasDeEstadisticas:{pregunta:Pregunta,estadisticas:any[]}[] = [];
  listaDeDatosDeGraficoDeTorta: any[]|undefined;
  listaDeDatosDeGraficoDeBarra: any[]|undefined;
  listaDeDatosDeGraficoDeLinea: any[]|undefined;

  preguntaDeGraficoDeBarra: any;
  preguntaDeLinea: any;
  preguntaDeGraficoDeTorta: any;

  constructor(private router:Router,
    private encuestaSer:EncuestaService,
    private alertService:AlertService,
    private preguntaSer:PreguntaService,
    private registroDeEncuestasSer:RegistroDeEncuestaService,
    private respuestaSer:RespuestaService,
    private ordenService:OrdenService,
    private usuarioSer:UsuarioService,
  ) { }

  async ngOnInit() 
  {
    try 
    {
      this.listaDeEncustas = await this.TraerListaDeEncuestas();
      this.listaDeRegistrosDeEncuestas = await this.TraerListaDeRegistrosDeEncuestas();
      this.listaDePreguntas = await this.FiltarPreguntasPorIdDeEncuesta(this.listaDeEncustas[0].id);
      console.log("this.listaDePreguntas:",this.listaDePreguntas);
      this.listaDeRespuestas = await this.TraerListaDeRespuestas();
      this.listaDeListasDeEstadisticas = EstadisticasComponent.ObtenerCantidadDeUnNivelDeSatisfaccionDeUnaListaDePregunta(this.listaDePreguntas,this.listaDeRespuestas);
     
      console.log("this.listaDeListasDeEstadisticas:",this.listaDeListasDeEstadisticas);

      this.listaDeDatosDeGraficoDeTorta = this.listaDeListasDeEstadisticas[0].estadisticas;
      this.preguntaDeGraficoDeTorta = this.listaDeListasDeEstadisticas[0].pregunta.titulo;
      this.listaDeDatosDeGraficoDeBarra = this.listaDeListasDeEstadisticas[1].estadisticas;
      this.preguntaDeGraficoDeBarra = this.listaDeListasDeEstadisticas[1].pregunta.titulo;
      this.listaDeDatosDeGraficoDeLinea = this.listaDeListasDeEstadisticas[2].estadisticas;
      this.preguntaDeLinea = this.listaDeListasDeEstadisticas[2].pregunta.titulo;
    } catch (error:any) 
    {
      this.alertService.MostrarError("Error",error.message);
    }
  }

  onClickBtnBack()
  {
    this.router.navigateByUrl('/inicio');
  }

  private async TraerListaDeEncuestas()
  {
    let lista:any[] = [];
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

  private async TraerListaDeRegistrosDeEncuestas()
  {
    let lista:any[] = [];
    try
    {
      const {data,error} = await this.registroDeEncuestasSer.TraerLista();
      lista = RegistroDeEncuestaService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de encuestas " + error.message);
    }

    return lista;
  }

  private async FiltarPreguntasPorIdDeEncuesta(idDeEncuesta:number)
  {
    let lista:Pregunta[] = [];
    try
    {
      const {data,error} = await this.preguntaSer.FiltrarIdDeEncuestaBD(idDeEncuesta);
      lista = PreguntaService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de preguntas " + error.message);
    }

    return lista;
  }


  private async TraerListaDeRespuestas()
  {
    let lista:any[] = [];
    try
    {
      const {data,error} = await this.respuestaSer.TraerLista();
      lista = RespuestaService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de respuestas " + error.message);
    }

    return lista;
  }

  private async TraerUnUsuarioPorId(id:number)
  {
    let usuario:any;
    try
    {
      const {data,error} = await this.usuarioSer.TraerUnoPorIdBD(id);
      usuario = this.usuarioSer.DeserializarUno(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }

    return usuario;
  }

  private async TraerListaDeOrdenes()
  {
    let lista:any[] = [];
    try
    {
      const {data,error} = await this.ordenService.TraerLista();
      lista = OrdenService.DeserializarLista(data);
    } catch (error:any) 
    {
      throw new Error("Error al obtener la lista de ordenes " + error.message);
    }

    return lista;
  }

  private static ObtenerCantidadDeUnNivelDeSatisfaccionDeUnaListaDePregunta(listaDePreguntas:Pregunta[],listaDeRespuestas:RespuestaDePregunta[])
  {
    let rta:{pregunta:Pregunta,estadisticas:any[]}[] = [];

    if(listaDePreguntas && listaDeRespuestas)
    {
      listaDePreguntas.forEach( pregunta => 
        {
          const estadistica = this.ObtenerListaDeCantidadNivelDeSactifaccion(pregunta,listaDeRespuestas);
          rta.push({pregunta:pregunta,estadisticas:estadistica});
        }
      );
    }

    return rta;
  }

  private static ObtenerListaDeCantidadNivelDeSactifaccion(unPregunta:Pregunta,listaDeRespuestas:RespuestaDePregunta[])
  {
    let rta:number[] = [];
    let listaDeEnumNiveles:any[] =  Object.values(NivelesDeSatisfaccion).filter(enumValue => !isNaN(Number(enumValue)));;
    let cantidad:number;

    if(unPregunta && listaDeRespuestas)
    {
      listaDeEnumNiveles.forEach(
        nivel =>
        {
          cantidad = this.ObtenerCantidadDeUnNivelDeSatisfaccionDeUnaPregunta(unPregunta,listaDeRespuestas,nivel);
          rta.push(cantidad);
        }
      )
    }

    return rta;
  }

  private static ObtenerCantidadDeUnNivelDeSatisfaccionDeUnaPregunta(unPregunta: Pregunta, listaDeRespuestas: RespuestaDePregunta[], nivel: any): number 
  {
    let rta:number = 0;
    let listaDeRespuestaFiltradaPorPregunta:RespuestaDePregunta[] = [];
    let listaDeRespuestaFiltradaPorEstado:RespuestaDePregunta[] = [];

    if(unPregunta && listaDeRespuestas)
    {
      listaDeRespuestaFiltradaPorPregunta = RespuestaService.FiltrarPorIdDePregunta(listaDeRespuestas,unPregunta.id) as RespuestaDePregunta[];
      listaDeRespuestaFiltradaPorEstado = RespuestaService.FiltrarPorEstadoDeSatisfaccion(listaDeRespuestaFiltradaPorPregunta,nivel) as RespuestaDePregunta[];
      rta += listaDeRespuestaFiltradaPorEstado.length;
    }

    return rta;
  }


}
