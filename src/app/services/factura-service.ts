import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';
import { Factura } from '../interface/factura';
import { TipoFactura } from '../enums/tipo-factura';
import jsPDF from 'jspdf';
import { Pedido } from '../interface/pedido';
import { Producto } from '../interface/producto';
import { ProductoService } from './producto';
import { RowInput } from 'jspdf-autotable';
import { CapacitorHttp } from '@capacitor/core';
import { environment } from 'src/environments/environment';
import { Orden } from '../interface/orden';
import { IEstadoDeSatisfaccion } from '../interface/estado-de-satisfaccion';
import { Propina } from '../interface/propina';
import { IEstadoDeSatisfaccionService } from './estado-de-satisfaccion-service';
import { PedidosService } from './pedidos-service';
import { StorageService } from './storage.service';
import { Usuario } from '../class/usuario';
import { FechaService } from './fecha.service';

@Injectable({
  providedIn: 'root'
})
export class FacturaService {

  private supabase: SupabaseClient;
  private static nombreDeLaTabla = 'factura';
  private static path = StorageService.path + '/facturas';

 

  constructor(private storage:StorageService)
  {
    this.supabase = SupabaseService.supabaseClient;
  }

  async CrearUnoBD(idDelaOrden: number, tipoDeFactura: TipoFactura)
  {
    const { data, error } = await this.supabase?.from(FacturaService.nombreDeLaTabla).insert([
      {
        id_de_orden: idDelaOrden,
        tipo: tipoDeFactura,

      }
    ]);

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async ActualizarUno(id: number, idDelaOrden: number, tipoDeFactura: TipoFactura)
  {

    const { data, error } = await this.supabase
    .from(FacturaService.nombreDeLaTabla)
    .update({
      id_de_orden: idDelaOrden,
      tipo: tipoDeFactura,

    })
    .eq('id', id); // filtra por id

    if (error) {
      throw new Error(error.message);
    }
    return data;
  }
    
    async EliminarUno(id: number)
{
  const { error } = await this.supabase?.from(FacturaService.nombreDeLaTabla).delete().eq('id', id);

  console.log("error:", error);
  if (!error) {
    throw new Error('Error al eliminar el Facturas');
  }

  return error;
}  

  async AgregarPdf(id: number, pdf: string)
  {
    const { error } = await this.supabase?.from(FacturaService.nombreDeLaTabla).update({
      pdf: pdf,
    })
    .eq('id', id); // filtra por id

    if (error) {
      throw new Error(error.message);
    }
    return error;
  }

  async CrearListaBD(lista: Factura[])
  {
    let estado = false;

    if (lista) {
      for (let i = 0; i < lista.length; i++) {
        try {
          const data = await this.CrearUnoBD(lista[i].idDeOrden, lista[i].tipo);
          estado = true;
        } catch (error: any) {
          estado = false;
          throw new Error(error?.message);
        }
      }
    }

    return estado;
  }

  async EliminarListaBD(lista: Factura[])
  {
    let estado = false;

    if (lista) {
      for (let i = 0; i < lista.length; i++) {
        try {
          const data = await this.EliminarUno(lista[i].id);
          estado = true;
        } catch (error: any) {
          estado = false;
          throw new Error(error?.message);
        }
      }
    }

    return estado;
  }

  TraerListaBD()
  {
    return this.supabase?.from(FacturaService.nombreDeLaTabla).select('*');
  }

  TraerUnoPorIdBD(id: any)
  {
    return this.supabase?.from(FacturaService.nombreDeLaTabla).select('*').eq('id', id);
  }

  FiltrarIdDeOrdenBD(idDeOrden: number)
  {
    return this.supabase?.from(FacturaService.nombreDeLaTabla).select('*').eq('id_de_orden', idDeOrden);
  }

  public static DeserializarUno(dataFacturas: any): Factura | undefined
  {
    let unFactura: Factura | undefined;
    if (dataFacturas) {

      unFactura =
      {
        id: dataFacturas.id,
        idDeOrden: dataFacturas.id_de_orden,
        tipo: dataFacturas.tipo,
        pdf: dataFacturas.pdf,
      }
    }

    return unFactura;
  }

    public static DeserializarLista(data: any): Factura[]
{
  let rta: Factura[] = [];
  let unFactura: Factura | undefined;
  if (data) {
    for (let index = 0; index < data.length; index++) {
      unFactura = this.DeserializarUno(data[index]);
      rta.push(unFactura as Factura);
    }
  }

  return rta;
}

    static TraerUnoPorId(listaDeFacturass: Factura[], idDeFacturas: number): Factura | undefined {

  let rta: Factura | undefined;

  if (listaDeFacturass) {
    rta = listaDeFacturass.find(Facturas => Facturas.id === idDeFacturas);
  }

  return rta;
}

    static FiltrarPorIdDeOrden(listaDeFacturass: Factura[], idDeOrden: number): Factura[] | undefined
    {

      let rta: Factura[] | undefined;

      if (listaDeFacturass) {
        rta = listaDeFacturass.filter(Facturas => Facturas.idDeOrden === idDeOrden);
      }

      return rta;
    }

    private static async GenerarUnaFactura(factura:any,logoBase64:string)
    {
      let res: Response;
    
      res = await fetch("http://localhost:3000/api/facturar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${environment.afipSdkApikey}`
        },
        body: JSON.stringify({ ...factura})
      });

      if (!res.ok) {
        console.log(res);
        throw new Error(`Error ${res.status}: ${await res.text()}`);
      }

      return res;
    }

    public static async DescargarPDF(res:Response)
    {
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      // window.open(url, "_blank");  
     
      return url;
    }

    public async GuardarArchivo(nombreDelArchivo:string,file: any,ext = ".pdf"): Promise<any | undefined> {
      let datos = undefined;
      if (file) 
      {
        try 
        {
          const fecha = new Date();
          const day = String(fecha.getDay());
          const mes = String(fecha.getMonth() + 1);
          const anio = String(fecha.getFullYear());
          const horas = String(fecha.getHours()).padStart(2, '0');
          const minutos = String(fecha.getMinutes()).padStart(2, '0');
          const segundos = String(fecha.getSeconds()).padStart(2, '0');
          const nameImg = `${nombreDelArchivo}-${mes}-${anio}-${horas}-${minutos}-${segundos}` + ext;
          const data = await this.SubirPdf(nameImg, file);
          if (data.error) {
            throw new Error(data.error.message);
          }
  
          datos = nameImg;
          console.log("datos:",datos);
        } catch (error: any) {
          throw new Error(error.message);
        }
      }
      return datos;
    }
  
    private async SubirPdf(
      nombre: string,
      file: any
    ): Promise<any | undefined> {
      let rta = undefined;
      try {
        const { data, error } = await this.storage.SubirArchivo(FacturaService.path, nombre, file);
  
        if (error) {
          throw new Error(error.message);
        }
        rta = data;
      } catch (error: any) 
      {
        throw error;
      }
      return rta;
    }

    public async TraerPdf(nombre:string)
    {
      const rta = await this.storage.ObtenerUnArchivo(FacturaService.path,nombre);
      return rta;
    }

    public async TraerUltimaFacturaBD()
    {
      const {data,error} = await this.supabase?.from(FacturaService.nombreDeLaTabla).select('*').order('id',{ascending:false}).limit(1);
      if(error)
      {
        throw new Error(error.message);
      }

      return data;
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
    
      private static GenerarHtmlDePedidos(listaDePedidos:{descripcion:string,cantidad:number,precio:number,total:number}[])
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
        listaDePedidosView:{descripcion:string,cantidad:number,precio:number,total:number}[],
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
        
        + FacturaService.GenerarHtmlDeFactura(factura,orden.fecha) +
         
        FacturaService.GenerarHtmlDeFecha(orden.fecha) 
        + FacturaService.GenerarHtmlDeCliente(usuario,nivelDeSatisfaccion,orden) + 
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
                + FacturaService.GenerarHtmlDePedidos(listaDePedidosView) +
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
                ` + FacturaService.GenerarHtmlDeImpuestos(importeTotal,importeSinDescuentos as number,listaDeDescuentosView) + `
                </div>  `
        
    
        return html;
      }

  



   

}
