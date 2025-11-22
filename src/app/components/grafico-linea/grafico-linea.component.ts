
import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, Renderer2, ViewChild } from '@angular/core';

import {
  Chart,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
  LineController
} from 'chart.js';
import { Subscription } from 'rxjs';


@Component({
  selector: 'app-grafico-linea',
  templateUrl: './grafico-linea.component.html',
  styleUrls: ['./grafico-linea.component.scss'],
})
export class GraficoLineaComponent  implements OnInit {

  @Input() labelsListNames: any[] = [];
  @Input() tituloStr: string = '';
  @Input() titulo: boolean = true;
  @Input() data: any[]|undefined;
  @Input() mensaje: string|undefined;
  @Input() colorTitulo: string|undefined;
  @Input() colores:string[] = ['#F3C43D', '#D64550', '#4DC679'];
  @Input() borderColor: string|undefined;
  @Input() colorLabels: string|undefined = '#EFF1F3';
  @Input() colorLegenda: string|undefined;
  @Input() colorEtiqueta: string|undefined;
  @Input() fuente: string = 'Montserrat';
  @Input() fontSize: number = 15;
  @Input() width: string = "300";
  @Input() height: string = "300";
  @Input() id: string = 'chartLinea';
  @Input() eventoActualizar: EventEmitter<{data:any[],labels:any[]}> = new EventEmitter();
  @Input() btnDescargar: boolean = false;
  @ViewChild('contenedorLinea',{static:true}) contenedor!:ElementRef;
  @Output() eventClick: EventEmitter<any> = new EventEmitter();
  @Output() eventoDescargar: EventEmitter<any> = new EventEmitter();
  @Output() eventoError: EventEmitter<any> = new EventEmitter();
  @Output() eventoGenerarChart: EventEmitter<any> = new EventEmitter();
  private subcipcion: Subscription|undefined;
  private chart: Chart|undefined;

  constructor(private cd: ChangeDetectorRef,private renderer: Renderer2) { 

    
  }
  ActualizarGrafico(lista: {data:any[],labels:any[]})
  {
    let data = lista.data;
    let labels = lista.labels;
    
    try {
      
      this.labelsListNames = labels;
      this.data = data;
      if(this.chart)
      {
        this.chart.data.labels = labels;
        this.chart.data.datasets[0].data = data;
        this.chart?.update();
      }
      this.cd.detectChanges();
    } catch (error) 
    {
      console.log("error:",error);
      this.eventoError.emit(error);
    }
  }
    
  

  ngOnInit() {
    Chart.register(
      LineController,
      LineElement,
      PointElement,
      LinearScale,
      CategoryScale,
      Title,
      Tooltip,
      Legend
    );
    this.subcipcion = this.eventoActualizar.subscribe((data: {data:any[],labels:any[]}) => {
    
      this.ActualizarGrafico(data);

    });

  

  }

  ngOnDestroy() {
    if(this.subcipcion)
    {
      this.subcipcion.unsubscribe();
    }
  }

  ngAfterViewInit()
  {
    try {
      const ctx = document.getElementById(this.id) as HTMLCanvasElement;
      
      if(!ctx)
      {
        console.log("ctx:",ctx);
        throw new Error("Error al obtener el canvas");
      }
      this.GenerarChart(ctx);
      console.log("this.chart:",this.chart);
        this.cd.detectChanges();
    } catch (error) 
    {
      this.eventoError.emit(error);
    }
  }

  private GenerarChart(ctx: HTMLCanvasElement)
  {
  
    console.log("ctx:",ctx);
    console.log("this.labelsListNames:",this.labelsListNames);
    console.log("this.data:",this.data);

    if(this.data)
    {
      this.chart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: this.labelsListNames,
          datasets: [{
            label: this.mensaje,
            data: this.data,
            borderColor: this.colores, // color de la línea
            backgroundColor: this.colores,
            fill: false, // color de los puntos
            borderWidth: 3,
            tension: 0.5, // curva suavizada
          }]
        },
        options: {
          onClick: (event, elements) => {
            if (elements?.length > 0) {
              const rta = this.TraerPorIndex(elements[0].index);
              this.eventClick.emit(rta);
            }
          },
          plugins: {
            legend: {
              labels: {
                color: this.colorLabels,
                font: {
                  family: this.fuente,
                  weight: 'normal',
                  size: this.fontSize
                }
              }
            },
            tooltip: {
              titleFont: {
                family: this.fuente,
                size: this.fontSize
              },
              bodyFont: {
                family: this.fuente,
                size: this.fontSize
              }
            }
          },
          scales: {
            x: {
              ticks: {
                color: '#EFF1F3',
                font: {
                  family: this.fuente,
                  size: this.fontSize
                }
              },
              grid: {
                color: '#EFF1F3'
              }
            },
            y: {
              beginAtZero: true,
              ticks: {
                color: '#EFF1F3',
                font: {
                  family: this.fuente,
                  size: this.fontSize
                }
              },
              grid: {
                color: '#EFF1F3'
              }
            }
          }
        }
      });
  
      console.log("this.chart:",this.chart);
  
        this.eventoGenerarChart.emit( this.chart);
    }
    
    
  }
  

  private TraerPorIndex(index: number): any 
  {
    let rta = undefined;
    if(this.labelsListNames && this.labelsListNames.length >= index)
    {
      rta = this.labelsListNames[index];
    }

    return rta;
  }
}
