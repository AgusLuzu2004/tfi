import { Injectable, TRANSLATIONS } from '@angular/core';
import jsPDF, { CellConfig, ImageCompression, RGBAData, TableConfig, TextOptionsLight } from 'jspdf';
import { autoTable, UserOptions } from 'jspdf-autotable'




@Injectable({
  providedIn: 'root'
})
export class PdfService {

  public static logo: string = '../assets/icon/icono-redondo.png';

  constructor() { 
   
  }

  static CrearPDF()
  {
    return new jsPDF();
  }

  static SetImagen(jsPdf:jsPDF,imageData: string | HTMLImageElement 
    | HTMLCanvasElement | Uint8Array | RGBAData, 
    format: string, 
    x: number, y: number, w: number, h: number, alias?: string
    , compression?: ImageCompression, rotation?: number )
  {
    try
    {
      jsPdf.addImage(imageData, format, x, y, w, h, alias, compression, rotation);
    } catch (error) 
    {
      throw new Error('Error al intentar establecer la imagen');
    }
  }

  static SetFont(jsPdf:jsPDF,font:string,style:string,size:number)
  {
    try 
    {
      
      jsPdf.setFont(font,style,size);
    } catch (error) 
    {
      throw new Error('Error al intentar establecer la fuente');
    }
  }

  static  SetTiTle(jsPdf:jsPDF,titulo:string,x:number,y:number,options?: TextOptionsLight|undefined, transform?: number | any,size:number = 18)
  {
    try 
    {
      jsPdf.setFontSize(size);
      jsPdf.text(titulo, x, y,options,transform);
      const textWidth = jsPdf.getTextWidth(titulo);
      const underlineY = y + 1;
      jsPdf.setLineWidth(0.5);
      jsPdf.line(x, underlineY, x + textWidth, underlineY);
    } catch (error) 
    {
      throw new Error('Error al intentar establecer el título');
    }
  }

  static SetText(jsPdf:jsPDF,texto:string,x:number,y:number,
    options?: TextOptionsLight|undefined, transform?: number | any,size:number = 18)
  {
    try 
    {
      jsPdf.setFontSize(size);
      jsPdf.text(texto, x, y,options,transform);
    } catch (error) 
    {
      throw new Error('Error al intentar establecer el texto');
    }
  }

  static SetTabla(jsPdf:jsPDF,x: number, y: number, 
    data: { [key: string]: string; }[], headers: string[] | CellConfig[], config: TableConfig)
  {
    
    try 
    {
      jsPdf.table(x,y,data,headers,config);
      
    } catch (error) 
    {
      throw new Error('Error al intentar crear la tabla');
    }
  }

  static async DescargarPDF(jsPdf:jsPDF,nombre:string)
  {
    try 
    {
      jsPdf.save(nombre);
    } catch (error) 
    {
      throw new Error('Error al intentar descargar el PDF');
    }
  }

  static  generarFacturaC(factura: any,options:UserOptions): void {
    const doc = new jsPDF();
    let yOffset = 10;

    // Obtener tamaño de la hoja actual
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight()
    const x = 105;
    
    doc.setFontSize(18);
    doc.setLineWidth(0.5);

    const margin = 10;

    // Dibujar rectángulo usando líneas
    // Línea superior
    doc.line(margin, margin, pageWidth - margin, margin);
    // Línea inferior
    doc.line(margin, pageHeight - margin, pageWidth - margin, pageHeight - margin);
    // Línea izquierda
    doc.line(margin, margin, margin, pageHeight - margin);
    // Línea derecha
    doc.line(pageWidth - margin, margin, pageWidth - margin, pageHeight - margin);

    

    const centerX = pageWidth / 2;
    const lineTopY = pageHeight / 30;       // posición vertical inicial
    const lineBottomY = lineTopY + 15;     // altura de la línea (más corta que el cuadro)
    doc.line(centerX, lineTopY, centerX, lineBottomY);

    

    // Cuadrado pequeño debajo de la línea
    const smallSquareSize = 12;
    const smallX = centerX - smallSquareSize / 2; // centrado respecto a la línea
    const smallY = lineBottomY + 0.5;                // un poco debajo de la línea
    doc.rect(smallX, smallY, smallSquareSize, smallSquareSize);
    
    const imgSize = 28;
    const logoBase64 = PdfService.logo;
    const padding = 5; // margen interno del cuadrado
      
        doc.addImage(
            logoBase64,      // string base64 de la imagen
            "PNG",           // tipo de imagen
            smallX - 50, 
            smallY - padding, 
            imgSize, 
            imgSize
        );
    
    doc.setFontSize(18);
;   doc.text("Restaurante Buen Provecho", smallX - 40, smallY - 8, { align: "center" });


    doc.setFontSize(13);
;   doc.text("Direccion: Av Mitre 750, Avellaneda", 
    smallX - 40, smallY + imgSize + 2, { align: "center" });

    // Letra dentro del cuadrado
    const textX = smallX + smallSquareSize / 2;
    const textY = smallY + smallSquareSize / 2 + 14 / 5; // ajuste fino vertical
    doc.setFontSize(22);
    doc.text("C", textX, textY, { align: "center" });


    const lineContinueStartY = smallY + smallSquareSize + 0.5; // justo debajo del cuadrado
    const lineContinueEndY = margin + (pageHeight - 2 * margin) / 5.9; // hasta la mitad del cuadrado grande
    doc.line(centerX, lineContinueStartY, centerX, lineContinueEndY);
    
    const texto = "Factura";
    const textoX = smallX + smallSquareSize + 10; // 10 unidades a la derecha del cuadrado
    const textoY = (smallY + (smallSquareSize / 20)) - 10; // centrado verticalmente

    doc.setFontSize(20);
    doc.text(texto, textoX, textoY, {
      align: "left",     // texto alineado hacia la izquierda
      baseline: "middle" // centrado verticalmente
    });

    doc.setFontSize(18);
    doc.text("N° " + (factura?.id ?? "52"), textoX, textoY + 9, {
      align: "left",     // texto alineado hacia la izquierda
      baseline: "middle" // centrado verticalmente
    });

    doc.setFontSize(14);
    doc.text("Fecha De Emision " + (factura?.fecha ?? "52"), textoX, textoY + ((6*2) + 6), {
      align: "left",     // texto alineado hacia la izquierda
      baseline: "middle" // centrado verticalmente
    });

    doc.setFontSize(13);
    doc.text("CUIT: " + ("20-25384632-1"), textoX, textoY + ((6*3) + 7), {
      align: "left",     // texto alineado hacia la izquierda
      baseline: "middle" // centrado verticalmente
    });
    doc.text("Ingresos Brutos: " + ("20-25384632-1"), textoX, textoY + ((6*4) + 7), {
      align: "left",     // texto alineado hacia la izquierda
      baseline: "middle" // centrado verticalmente
    });
    doc.text("Inicio De Actividad: " + ("01/01/2025"), textoX, textoY + ((6*5) + 7), {
      align: "left",     // texto alineado hacia la izquierda
      baseline: "middle" // centrado verticalmente
    });

    const horizontalY = pageHeight / 5.2; // posición vertical en el centro del cuadrado grande
    doc.line(
      margin,                // inicio en el borde izquierdo del cuadrado grande
      horizontalY, 
      pageWidth - margin,    // final en el borde derecho del cuadrado grande
      horizontalY
    );


    
    doc.line(
      margin,                // inicio en el borde izquierdo del cuadrado grande
      pageHeight / 4.5, 
      pageWidth - margin,    // final en el borde derecho del cuadrado grande
      pageHeight / 4.5
    );


    doc.line(
      margin,                // inicio en el borde izquierdo del cuadrado grande
      pageHeight / 4.4, 
      pageWidth - margin,    // final en el borde derecho del cuadrado grande
      pageHeight / 4.4
    );

    


    doc.line(
      margin,                // inicio en el borde izquierdo del cuadrado grande
      pageHeight / 3.5, 
      pageWidth - margin,    // final en el borde derecho del cuadrado grande
      pageHeight / 3.5
    );

    // autoTable(
    //   doc,
    //   options
    // );






    // doc.output('dataurlnewwindow'); 
   
  }

  public static GenerarCuadrado(jsPdf:jsPDF,margin:number)
  {
    const pageWidth = jsPdf.internal.pageSize.getWidth();
    const pageHeight = jsPdf.internal.pageSize.getHeight()

    jsPdf.line(margin, margin, pageWidth - margin, margin);
    // Línea inferior
    jsPdf.line(margin, pageHeight - margin, pageWidth - margin, pageHeight - margin);
    // Línea izquierda
    jsPdf.line(margin, margin, margin, pageHeight - margin);
    // Línea derecha
    jsPdf.line(pageWidth - margin, margin, pageWidth - margin, pageHeight - margin);
  }

  public static GenerarTabla(jsPdf:jsPDF,options:UserOptions)
  {

    autoTable(
      jsPdf,
      options
    );
  }
}



