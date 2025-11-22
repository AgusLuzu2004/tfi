import { Component, ElementRef, OnDestroy, OnInit, Renderer2, ViewChild } from '@angular/core';
import { ActivatedRoute, NavigationStart, Router } from '@angular/router';
import { UserOptions } from 'jspdf-autotable';
import { filter, Subscription } from 'rxjs';
import { Usuario } from 'src/app/class/usuario';
import { Descuento } from 'src/app/interface/descunto';
import { Factura } from 'src/app/interface/factura';
import { Juego } from 'src/app/interface/juego';
import { Orden } from 'src/app/interface/orden';
import { Pedido } from 'src/app/interface/pedido';
import { Producto } from 'src/app/interface/producto';
import { Propina } from 'src/app/interface/propina';
import { DescuentoService } from 'src/app/services/descuento-service';
import { FacturaService } from 'src/app/services/factura-service';
import { JuegoService } from 'src/app/services/juego-service';
import { OrdenService } from 'src/app/services/orden-service';
import { PdfService } from 'src/app/services/pdf.service';
import { PedidosService } from 'src/app/services/pedidos-service';
import { ProductoService } from 'src/app/services/producto';
import { PropinaService } from 'src/app/services/propina-service';
import { UsuarioService } from 'src/app/services/usuario';
import { BotonesFlotantesComponent } from '../botones-flotantes/botones-flotantes.component';
import { CurrencyPipe, DatePipe, DecimalPipe, TitleCasePipe, } from '@angular/common';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { IEstadoDeSatisfaccionService } from 'src/app/services/estado-de-satisfaccion-service';
import { IEstadoDeSatisfaccion } from 'src/app/interface/estado-de-satisfaccion';
import { Roles } from 'src/app/enums/roles';
import { EstadoUsuario } from 'src/app/enums/estado-usuario';
import { AlertService } from 'src/app/services/alert';
import { EmailJsService } from 'src/app/services/email-js-service';
import { FechaService } from 'src/app/services/fecha.service';


@Component({
  selector: 'app-mostrar-factura',
  templateUrl: './mostrar-factura.component.html',
  styleUrls: ['./mostrar-factura.component.scss'],
  imports: [
    TitleCasePipe, DecimalPipe,
    BotonesFlotantesComponent,DatePipe,
    CurrencyPipe
]
})
export class MostrarFacturaComponent  implements OnInit,OnDestroy {

  subscripcionRouter:Subscription|undefined;
  subscripcion:Subscription|undefined;
  previousUrl: any;
  idDeFactura: any;
  factura: Factura|undefined;
  listaDePedidosView: undefined|any[];
  listaDeDescuentos: undefined|any[];
  listaDeFacturas: undefined|any[];
  listaDeProductos:undefined|any[];
  listaDeJuegos: undefined|any[];
  listaDePedidos: undefined|any[];
  listaDeDescuentosView: undefined|{juego:string,porcentaje:string}[];
  orden: undefined|Orden;
  usuario: undefined|Usuario;
  propina: undefined|Propina;
  @ViewChild('table',{static:true}) table: ElementRef|undefined;
  @ViewChild('contenedorPdf',{static:true}) contenedorPdf: ElementRef|undefined;
  fechaDeOrden: any = new Date();
  nivelDeSatisfaccion: string|undefined = 'h' ;
  importeTotal: number = 0;
  tieneDescuentos: boolean = false;
  importeSinDescuentos: string|number = 0;



  constructor(private router:Router,private route:ActivatedRoute,
    private facturaServ:FacturaService,private orderServ:OrdenService,
    private productoServ:ProductoService,private pedidoServ:PedidosService,
    private propinaServ:PropinaService,private descuentoServ:DescuentoService,
    private juegoServ:JuegoService,private usuarioServ:UsuarioService,
    private estadoDeSatisfaccionServ:IEstadoDeSatisfaccionService,
    private alertService:AlertService,private emailJsServ:EmailJsService,
    private renderer:Renderer2,
  )
  {

  }

  async ngOnInit()
  {
    try
    {
      this.subscripcionRouter = this.router.events
      .pipe(filter(event => event instanceof NavigationStart))
      .subscribe((event: any) => {
        this.previousUrl = this.router.url;

      });

      this.subscripcion = await this.route.paramMap.subscribe(async (params) => {
        this.idDeFactura = params.get('id');


      });
      const listaDeFacturas:Factura[] = await this.TraerListaDeFacturas();
      this.factura = await this.TraerUnFacturaPorId(listaDeFacturas[0].id) as Factura;
      console.log("this.factura:",this.factura);
      console.log("this.factura:",this.factura);
      this.listaDeProductos= await this.TraerListaDeProductos();

      this.orden = await this.TraerUnaOrdenPorId( this.factura.idDeOrden) as Orden;

      this.listaDePedidos = await this.TraerListaDePedidosDeUnaOrden( this.orden.id as number);

      this.usuario = await this.TraerUnUsuarioPorId(this.orden.idDeCliente) as Usuario;

      this.propina = await this.TraerPropinaPorIdDeOrden(this.orden.id) as Propina;

      this.listaDeDescuentos = await this.TraerListaDeDescuentosDeUnaOrden(this.orden.id as number);
      this.listaDeJuegos = await this.TraerListaDeJuegos();


      console.log("this.listaDeDescuentos:",this.listaDeDescuentos);

       this.listaDePedidosView = PedidosService.ObtenerListaDeItems(this.listaDePedidos ,this.listaDeProductos);
       const estadoDeSatisfaccion = await this.TraerNivelDeSatisfaccionPorId(this.propina.id);


       this.nivelDeSatisfaccion = estadoDeSatisfaccion?.nombre;
       console.log("this.listaDePedidosView:",this.listaDePedidosView);

       this.fechaDeOrden = this.orden.fecha;
       this.tieneDescuentos = this.listaDeDescuentos.length > 0;

       if(this.tieneDescuentos)
       {
         this.listaDeDescuentosView = DescuentoService.ObtenerListaDeDescuentosConJuego(this.listaDeDescuentos,this.listaDeJuegos);
       }

       this.importeSinDescuentos = PedidosService.CalcularImporteTotal(this.listaDePedidos ,this.listaDeProductos);

       this.importeTotal = DescuentoService.AplicarDescuentoAlImporte(this.importeSinDescuentos,this.listaDeDescuentos);



    } catch (error)
    {
      console.log("error:",error);
    }
  }

  async ngOnDestroy()
  {
    this.subscripcion?.unsubscribe();
    this.subscripcionRouter?.unsubscribe();
  }

  private async TraerUnFacturaPorId(id:number)
  {
    let factura:any|undefined;
    try
    {
      const {data,error} = await this.facturaServ.TraerUnoPorIdBD(id);
      const dataFactura = data as any[];
      factura = FacturaService.DeserializarUno(dataFactura[0]) as any;
    } catch (error:any)
    {
      throw new Error("Error al obtener el usuario " + error.message);
    }
    return factura;
  }

  private async TraerUnUsuarioPorId(id:number)
  {
    let usuario:Usuario|undefined;

    try
    {
      const {data,error} = await this.usuarioServ.TraerUnoPorIdBD(id);
      const dataArr = data as any[];
      usuario = await this.usuarioServ.DeserializarUno(dataArr[0]);
    } catch (error:any)
    {
      throw new Error("Error al obtener la lista de usuarios " + error.message);
    }

    return usuario;
  }



  private async TraerUnaOrdenPorId(id:number)
  {
    let orden:Orden|undefined;

    try
    {
      const {data,error} = await this.orderServ.TraerUnoPorIdBD(id);
      const dataArr = data as any[];
      console.log("dataArr:",dataArr);
      orden = OrdenService.DeserializarUno(dataArr[0]);
    } catch (error:any)
    {
      throw new Error("Error al obtener la lista de ordenes " + error.message);
    }

    return orden;
  }

  private async TraerListaDeFacturas()
  {
    let lista:Factura[] = [];

    try
    {
      const {data,error} = await this.facturaServ.TraerListaBD();
      lista = FacturaService.DeserializarLista(data);
    } catch (error:any)
    {
      throw new Error("Error al obtener la lista de facturas " + error.message);
    }

    return lista;
  }

  private async TraerPropinaPorIdDeOrden(id:number)
  {
    let propina:Propina|undefined;

    try
    {
      const {data,error} = await this.propinaServ.FiltrarIdDeOrdenBD(id);
      const dataArr = data as any[];
      console.log("dataArr de propina:",dataArr);
      propina = PropinaService.DeserializarUno(dataArr[0]);
    } catch (error:any)
    {
      throw new Error("Error al obtener la lista de propinas " + error.message);
    }

    return propina;
  }

  private async TraerNivelDeSatisfaccionPorId(id:number)
  {
    let estado:IEstadoDeSatisfaccion|undefined;

    try
    {
      const {data,error} = await this.estadoDeSatisfaccionServ.TraerUnoPorIdBD(id);
      const dataArr = data as any[];
      console.log("dataArr de nivel:",dataArr);
      estado = IEstadoDeSatisfaccionService.DeserializarUno(dataArr[0]);

    } catch (error:any)
    {
      throw new Error("Error al obtener la lista de propinas " + error.message);
    }

    return estado;
  }

  private async TraerListaDeProductos()
  {
    let lista:Producto[] = [];

    try
    {
      const {data,error} = await this.productoServ.TraerLista();
      lista = ProductoService.DeserializarLista(data);
    } catch (error:any)
    {
      throw new Error("Error al obtener la lista de productos " + error.message);
    }

    return lista;
  }

  private async TraerListaDeDescuentosDeUnaOrden(id:number)
  {
    let lista:Descuento[] = [];

    try
    {
      const {data,error} = await this.descuentoServ.FiltrarIdDeOrdenBD(id);
      lista = DescuentoService.DeserializarLista(data);
    } catch (error:any)
    {
      throw new Error("Error al obtener la lista de descuentos " + error.message);
    }

    return lista;
  }

  private async TraerListaDeJuegos()
  {
    let lista:Juego[] = [];

    try
    {
      const {data,error} = await this.juegoServ.TraerLista();
      lista = JuegoService.DeserializarLista(data);
    } catch (error:any)
    {
      throw new Error("Error al obtener la lista de juegos " + error.message);
    }

    return lista;
  }

  private async TraerListaDePedidosDeUnaOrden(id:number)
  {
    let lista:Pedido[] = [];

    try
    {
      const {data,error} = await this.pedidoServ.FiltrarIdDeOrdenBD(id);
      lista = await PedidosService.DeserializarLista(data);
    } catch (error:any)
    {
      throw new Error("Error al obtener la lista de pedidos de una orden " + error.message);
    }

    return lista;
  }

  async onClick()
  {

    let pdfName:string|undefined|null = undefined;
    const cliente:Usuario =
    {
      mail: "auguso0115@gmail.com",
      nombreCompleto: "augusto sanchez",
      perfil: Roles.Cliente,
      fotoUrl: "cliente.png",
      dni: "12345678",
      cuil: "20123456789",
      estado: EstadoUsuario.Activo,
      externalId: "123456789",
      idDeTipo: undefined,
      id:1
    };
    let factura =
    {
      numero: "123456789",
      url: "https://www.google.com",
      pdf: "https://www.google.com"
    };


      try
      {
    //     let html = this.ObtenerHtmlDeFactura2() as string;
    //   const div = document.createElement('div');



    //   div.innerHTML = html;
    //   div.style.width = "24cm";
    //   // div.style.height = "35cm";
    //   div.style.position = "absolute";
    //   div.style.left = "-9999px";
    //   document.body.appendChild(div);
    //  const canvas = await html2canvas(div,
    //                       {
    //                         allowTaint: true,
    //                         useCORS: true,

    //                         scale: 1,
    //                       });
    //   console.log("canvas:",canvas);

    //   // document.body.appendChild(canvas);
    //   const dataURL = canvas.toDataURL("image/png");
    //   const doc = new jsPDF();
    //   doc.setFont('helvetica');
    //   doc.setFontSize(15);
    //   doc.addImage(dataURL, 'PNG', 5, 2, 200, 280);
    //   doc.output('dataurlnewwindow');

        // const pdfBlob = doc.output('blob');
        // const file = new File([pdfBlob], 'factura.pdf', { type: 'application/pdf' });

        // if(!this.factura)
        // {
        //   throw new Error("Error al obtener la factura");
        // }

        // if(this.factura?.pdf)
        // {
        //   pdfName = await this.facturaServ.GuardarArchivo("factura",file);
        //   await this.facturaServ.AgregarPdf(this.factura.id,pdfName as string);
        // }else{
        //   pdfName = this.factura?.pdf;
        // }

        // if(!pdfName)
        // {
        //   throw new Error("Error al guardar el archivo");
        // }

        // const enlace = await this.facturaServ.TraerPdf(pdfName);

        // if(!enlace)
        // {
        //   throw new Error("Error al obtener el enlace");
        // }


        // factura.url = enlace;




        // await this.emailJsServ.EnviarEmailDeFactura(cliente,factura);
        this.alertService.MostrarMensajeOk('Factura enviada','¡Gracias por enviar tu factura!');
      } catch (error:any)
      {
        console.log("error:",error);
        this.alertService.MostrarError('Error','No se pudo generar la factura' + error.message);
      }

  }


  private static GenerarHtmlDeDescuento(listaDeDescuentos:{juego:string,porcentaje:string}[])
  {
    let html:string = "";
    if(listaDeDescuentos)
    {
      for (let i = 0; i < listaDeDescuentos.length; i++)
      {
        html += `<span style="width:65%; text-align: right;"><b>Descuento ${listaDeDescuentos[i].juego}:</b></span>
                  <span style="width:35%; text-align: right;"><b>${listaDeDescuentos[i].porcentaje}</b></span>`;
      }
    }

    return html;
  }

  private static GenerarHtmlDePedidos(listaDePedidos:{descripcion:string,cantidad:string,precio:number,total:number}[])
  {
    let html:string = "";
    if(listaDePedidos)
    {
      for (let i = 0; i < listaDePedidos.length; i++)
      {
        html += `<tr>
                    <td style="padding: 5px; font-size: 16px; text-align: left;">${i+1}</td>
                    <td style="padding: 5px; font-size: 16px; text-align: left;">${listaDePedidos[i].descripcion}</td>
                    <td style="padding: 5px; font-size: 16px; text-align: left;">${listaDePedidos[i].cantidad}</td>
                    <td style="padding: 5px; font-size: 16px; text-align: right;">${listaDePedidos[i].precio}</td>
                    <td style="padding: 5px; font-size: 16px; text-align: right;">${listaDePedidos[i].total}</td>
                  </tr>`;
      }
    }

    return html;
  }

  private static GenerarHtmlDeCliente(usuario:Usuario,nivelDeSatisfaccion:string,orden:Orden)
  {
    let html:string = "";

    if(usuario)
    {
      html += `
       <div  style="margin-top: 2px;font-size: 17px;">
        <div style="margin-bottom: 2px; display: flex;
            flex-wrap: wrap;
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border: 1.5px solid #333;
            padding: 3.5px;"  >

                <span style="margin: 5px 5px;"><b>Apellido y Nombre:</b>${usuario.nombreCompleto}</span>


                <span style="margin: 5px 5px;"><b>Nivel De Satisfacción:</b>${nivelDeSatisfaccion}</span>


                <span style="margin: 5px 5px;"><b>Nro De Orden:</b> ${orden.id}</span>

          </div>
        </div>
        `;
    }

    return html;
  }

  private static GenerarHtmlDeFecha(fecha:Date)
  {
  return `  <div  style="margin-top: 1px; display: flex; justify-content: space-around;  border: 1.5px solid #333;
    padding: 4px; font-size: 17px;">
        <span><b>Período Facturado Desde:</b> ${FechaService.formatearFecha(fecha)}</span>
        <span><b>Hasta:</b> ${FechaService.formatearFecha(fecha)}</span>
        <span><b>Fecha de Vto. para el pago:</b> ${FechaService.formatearFecha(fecha)}</span>
    </div>`;
  }

  private static GenerarHtmlDeFactura(factura:Factura,fechaDeOrden:Date)
  {
    let html:string = "";

    if(factura)
    {
      html += `
      <div style="position: relative; display: flex; flex-wrap: wrap;">
        <div style="border-right: 0; width: 50%; display: flex;  flex-wrap: wrap;  border: 1.5px solid #333;
    padding: 3.5px;">
            <h3  style="font-size:24px;margin-bottom: 1px;width: 100%; text-align: center;">Restaurante Buen Provecho</h3>
            <div  style="display: flex; justify-content: center; align-items: center; text-align: center; width: 100%;">
                <img style="width: 150px;" src="../../../assets/icon/icono-redondo.png" alt="logo">
            </div>
            <p style="font-size: 16px;line-height: 1.5;margin-bottom: 0;align-self: flex-end;">
                <b>Razón Social:</b> Restaurante Buen Provecho
                <br><b>Domicilio Comercial:</b> Av Mitre 750, Avellaneda
            </p>
        </div>
        <div  style="width: 50%; display: flex;
    flex-wrap: wrap;  border: 1.5px solid #333;
    padding: 3.5px;">
            <div  style="width: 100%;
            margin-bottom: 50px;
            display: flex;

            justify-content: center;

            align-items: center;">
                <h3  style="font-size:24px;margin-bottom: 30px; text-align: center;">FACTURA</h3>
            </div>

            <p style="font-size: 17px;line-height: 1.5;margin-bottom: 0;">

                <b>Punto de Venta: 00001 Comp. Nro: 0000${factura.id}</b>

                <br><b>Fecha de Emisión: ${FechaService.formatearFecha(fechaDeOrden)}</b>
                <br><b>CUIT:</b> 11234567899
                <br><b>Ingresos Brutos:</b> exento
                <br><b>Fecha de Inicio de Actividades:</b> 17/01/2025
            </p>
        </div>
        <div  style="left: 0;
        right: 0;
        margin-left: auto;
        margin-right: auto;
        width: 75px;
        position: absolute;
        top: 1px;
        background: #fff;
        border: 1.5px solid #333;
        padding: 3.5px;">
            <h3 style="font-size: 36px; margin:0; text-align: center;">C</h3>
        </div>
    </div>`;
    }

    return html;
  }

  private static GenerarHtmlDeImpuestos(importeTotal:number,importeSinDescuentos:number,listaDeDescuentos:{juego:string,porcentaje:string}[])
  {
    let html:string = "";
    if(importeSinDescuentos)
    {

        html += ` <div style="width:45%;margin-top: 40px; font-size: 19px;  border: 1.5px solid #333;
    padding: 3.5px; display: flex; flex-wrap: wrap;" >
                <span  style="width:60%; text-align: right;"><b>Subtotal: $</b></span>
                <span  style="width:40%; text-align: right;"><b>ARS $${importeSinDescuentos}</b></span>`
                + this.GenerarHtmlDeDescuento(listaDeDescuentos) +
                `<span style="width:60%; text-align: right;"><b>Importe Total: $</b></span>
                <span style="width:40%; text-align: right;"><b>ARS $${importeTotal}</b></span>
            </div>
            <div style="width:100%; font-size: 30px; text-align: right; display: flex; justify-content: flex-end;">
                <span><b>Importe Final: $</b></span>
                <span><b>ARS $${importeTotal}</b></span>
            </div>
        </div>
        <div  style="margin-top: 20px; position: relative; display: flex;">
            <div style="padding: 0 20px 20px 20px;width: 150px;">
                <img src="../../../assets/icon/qr-afip.jpg" style="max-width: 100%;">
            </div>
            <div style="padding-left: 10px;width: 60%;">
                <img src="../../../assets/icon/logo_afip.png" style="max-width:130px">
                <h4  style=" font-weight: bold;  font-style: italic;">Comprobante Autorizado</h4>
            </div>
        </div>
      </div>`;
    }

    return html;
  }

  public static ObtenerHtmlDeFactura(factura:Factura,usuario:Usuario,nivelDeSatisfaccion:string,orden:Orden,
    listaDeDescuentosView:{juego:string,porcentaje:string}[],
    listaDePedidosView:{descripcion:string,cantidad:string,precio:number,total:number}[],
    importeTotal:number,importeSinDescuentos:number
  )
  {

    let html:string = "";

      html += ` <div  style=" width: 24cm;
min-height: 27cm;
font-size: 15px;
box-sizing: border-box;
font-family: 'Montserrat', sans-serif;">
    <div  style="width:100%;border-bottom: 0; font-size: 20px;  border: 1.5px solid #333;
    padding: 3.5px;  font-weight: bold; text-align: center;">
        ORIGINAL
    </div>`

    + MostrarFacturaComponent.GenerarHtmlDeFactura(factura,orden.fecha) +

    MostrarFacturaComponent.GenerarHtmlDeFecha(orden.fecha)
    + MostrarFacturaComponent.GenerarHtmlDeCliente(usuario,nivelDeSatisfaccion,orden) +
    `
    <table style="margin-top: 5px; border-collapse: collapse; width: 100%; font-size: 17px;" #table>
        <thead>
            <th style="border: 1px solid #000; background: #ccc; padding: 5px; text-align: left;" >Código</th>
            <th style="border: 1px solid #000; background: #ccc; padding: 5px; text-align: left;" >Producto</th>
            <th style="border: 1px solid #000; background: #ccc; padding: 5px;">Cantidad</th>
            <th style="border: 1px solid #000; background: #ccc; padding: 5px;">P/U</th>
            <th style="border: 1px solid #000; background: #ccc; padding: 5px;">Subtotal</th>
        </thead>
        <tbody> `
            + MostrarFacturaComponent.GenerarHtmlDePedidos(listaDePedidosView) +
        `</tbody>
    </table>

    <div  style="margin-top: 20px; font-size: 16px;">
        <div  style=" border: 1.5px solid #333;
    padding: 3.5px; display: flex; flex-wrap: wrap; justify-content: space-between;">
            <div style="width:45%;  justify-content: space-between;">
                <p  style=" font-weight: bold;">Otros tributos:</p>
                <table style="border-collapse: collapse; width: 100%;">
                    <thead>
                        <th style="border: 1px solid #000; background: #ccc; padding: 5px;">Descripción</th>
                        <th style="border: 1px solid #000; background: #ccc; padding: 5px;">Detalle</th>
                        <th style="border: 1px solid #000; background: #ccc; padding: 5px; text-align: right;">Alíc</th>
                        <th style="border: 1px solid #000; background: #ccc; padding: 5px; text-align: right;" >Importe</th>
                    </thead>
                    <tbody>
                        <tr>
                            <td style="padding: 5px; font-size: 16px;">Per./Ret. de Impuesto a las Ganancias</td>
                            <td style="padding: 5px; font-size: 16px;"></td>
                            <td style="padding: 5px; font-size: 16px;"></td>
                            <td style="padding: 5px; font-size: 16px; text-align: right;">0,00</td>
                        </tr>
                        <tr>
                            <td style="padding: 5px; font-size: 16px;">Per./Ret. de IVA</td>
                            <td style="padding: 5px; font-size: 16px;"></td>
                            <td style="padding: 5px; font-size: 16px;"></td>
                            <td style="padding: 5px; font-size: 16px; text-align: right;" >0,00</td>
                        </tr>
                        <tr>
                            <td style="padding: 5px; font-size: 16px;">Impuestos Internos</td>
                            <td style="padding: 5px; font-size: 16px;"></td>
                            <td style="padding: 5px; font-size: 16px;"></td>
                            <td style="padding: 5px; font-size: 16px; text-align: right;" >0,00</td>
                        </tr>
                        <tr>
                            <td style="padding: 5px; font-size: 16px;">Impuestos Municipales</td>
                            <td style="padding: 5px; font-size: 16px;"></td>
                            <td style="padding: 5px; font-size: 16px;"></td>
                            <td style="padding: 5px; font-size: 16px; text-align: right;" >0,00</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            ` + MostrarFacturaComponent.GenerarHtmlDeImpuestos(importeTotal,importeSinDescuentos as number,listaDeDescuentosView) + `
            </div>  `


    return html;
  }


}
