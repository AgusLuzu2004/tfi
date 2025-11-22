import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, EventEmitter, Input, OnInit, Output, Renderer2, ViewChild, viewChild } from '@angular/core';
import { Chart, ChartItem,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend } from 'chart.js';
@Component({
  selector: 'app-grafico-barra',
  templateUrl: './grafico-barra.component.html',
  styleUrls: ['./grafico-barra.component.scss'],
  standalone: true,

})
export class GraficoBarraComponent  implements OnInit,AfterViewInit {

  @Input() lista: any[] = [];
  @Input() titulo: string = '';
  @Input() data: any[] = [];
  @Input() mensaje: string|undefined;
  @Input() colorTitulo: string|undefined;
  @ViewChild('tituloHtml',{static:true}) tituloHtml!:ElementRef;
  @Output() eventClick: EventEmitter<any> = new EventEmitter();
  @Input() width: number = 300;
  @Input() height: number = 300;
  @Input() colores:string[] = ['#F3C43D', '#D64550', '#4DC679'];
  @Input() colorLabels: string|undefined = '#EFF1F3';
  
  

  constructor(private renderer: Renderer2,private cd: ChangeDetectorRef)
  { 

  }
  ngAfterViewInit(): void {
    this.cd.detectChanges();
  }

  ngOnInit() {
    Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend);
    const ctx = document.getElementById('chartBar') as HTMLCanvasElement;

  
    console.log(ctx);
    
    if(ctx)
    {
      new Chart(ctx, {
        type: 'bar',
        data: {
          labels: this.lista,
          datasets: [{
            label: this.mensaje,
            data: this.data,
            backgroundColor: this.colores,
            borderWidth: 1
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
                  family: 'Montserrat',
                  weight: 'normal',
                  size: 15
                }
              }
            },
            tooltip: {
              titleFont: {
                family: 'Montserrat'
                
              },
              bodyFont: {
                family: 'Montserrat'
              }
            }
          },
          scales: {
            x: {
              ticks: {
                color: this.colorLabels,
                font: {
                  family: 'Montserrat',
                  size: 15
                  
                }
              },
              grid: {
                color: this.colorLabels
              }
            },
            y: {
              beginAtZero: true,
              ticks: {
                color: this.colorLabels,
                font: {
                  family: 'Montserrat',
                  size: 15
                }
              },
              grid: {
                color: this.colorLabels
              }
            }
          }
        }
      });
    }

    if(this.colorTitulo)
    {
      this.renderer.setStyle(this.tituloHtml.nativeElement,'color',this.colorTitulo);
    }

    this.cd.detectChanges();
  }

    // private GenerarChart(ctx: HTMLCanvasElement)
    // {
    
      
    //   this.chart = new Chart(ctx, {
    //       type: 'pie',
    //       data: {
    //         labels: this.labelsListNames,
    //         datasets: [{
    //           label: this.mensaje,
    //           data: this.data,
    //           backgroundColor: this.colores,
    //           borderWidth: 1,
              
    //         }]
    //       },
    //       options: {
    //         onClick: (event, elements) => {
  
    //           if(elements?.length > 0)
    //           {
    //             const rta = this.TraerPorIndex(elements[0].index);
    //             this.eventClick.emit(rta);
    //           }
          
    //         },
    //         plugins: {
    //           legend: {
    //             labels: {
    //               color: this.colorLabels,
    //               font: {
  
    //                 family: this.fuente,
    //                 weight: 'normal',
    //                 size: this.fontSize
    //               }
    //             }
    //           },
    //           tooltip: {
    //             titleFont: {
    //               family: this.fuente,
    //               size: this.fontSize
                  
    //             },
    //             bodyFont: {
    //               family: this.fuente,
    //               size: this.fontSize
    //             }
    //           }
    //         },
    //         scales: {
    //           x: {
    //             ticks: {
    //               color: '#EFF1F3',
    //               font: {
    //                 family: this.fuente,
    //                 size: this.fontSize
    //               }
    //             },
    //             grid: {
    //               color: '#EFF1F3'
    //             }
    //           },
    //           y: {
    //             beginAtZero: true,
    //             ticks: {
    //               color: '#EFF1F3',
    //               font: {
    //                 family: this.fuente,
    //                 size: this.fontSize
    //               }
    //             },
    //             grid: {
    //               color: '#EFF1F3'
                  
    //             }
    //           }
    //         }
    //       }
    //     });
  
    //     this.eventoGenerarChart.emit( this.chart);
    // }

  private TraerPorIndex(index: number): any 
  {
    let rta = undefined;
    if(this.lista && this.lista.length >= index)
    {
      rta = this.lista[index];
    }

    return rta;
  }

}
