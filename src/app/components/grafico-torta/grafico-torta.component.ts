import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, Renderer2, ViewChild } from '@angular/core';

import { Chart, ArcElement, Tooltip, Legend, Title, CategoryScale, LinearScale, PieController } from 'chart.js';
import { Subscription } from 'rxjs';

// Registrar los controladores y elementos necesarios para el gráfico de torta

@Component({
  selector: 'app-grafico-torta',
  templateUrl: './grafico-torta.component.html',
  styleUrls: ['./grafico-torta.component.scss'],
  standalone: true,
  imports:[]
})
export class GraficoTortaComponent  implements OnInit,AfterViewInit,OnDestroy {

  @Input() labelsListNames: any[] = [];
  @Input() tituloStr: string = '';
  @Input() titulo: boolean = true;
  @Input() data: any[] = [];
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
  @Input() id: string = 'myChart';
  @Input() eventoActualizar: EventEmitter<{data:any[],labels:any[]}> = new EventEmitter();
  @Input() btnDescargar: boolean = false;
  @ViewChild('contenedor',{static:true}) contenedor!:ElementRef;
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
    Chart.register(ArcElement, Tooltip, Legend, Title, PieController, CategoryScale, LinearScale);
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
      this.GenerarChart(ctx);
  
        this.cd.detectChanges();
    } catch (error) 
    {
      this.eventoError.emit(error);
    }
  }

  private GenerarChart(ctx: HTMLCanvasElement)
  {
  
    
    this.chart = new Chart(ctx, {
        type: 'pie',
        data: {
          labels: this.labelsListNames,
          datasets: [{
            label: this.mensaje,
            data: this.data,
            backgroundColor: this.colores,
            borderWidth: 1,
            
          }]
        },
        options: {
          onClick: (event, elements) => {

            if(elements?.length > 0)
            {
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

      this.eventoGenerarChart.emit( this.chart);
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

  async ClickBtnDescargar()
  {
    try 
    {
      const ctx = document.getElementById(this.id) as HTMLCanvasElement;
      console.log(ctx);
       ctx.toBlob((blob) => {
        const url = URL.createObjectURL(blob as Blob);
        this.eventoDescargar.emit({
          blob: blob,
          url: url,
          nombre: `grafico-torta-${this.id}.png`
        });
      });

    } catch (error) {
      console.log("error:",error);
      this.eventoError.emit(error);
    }
  
  }

}
