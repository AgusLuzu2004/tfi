import { Injectable } from '@angular/core';
import emailjs from "@emailjs/browser";
import { environment } from 'src/environments/environment';
import { Usuario } from '../class/usuario';
import { Reserva } from '../interface/reserva';
import { FechaService } from './fecha.service';
@Injectable({
  providedIn: 'root'
})
export class EmailJsService {

  private templateDeEmailDeBienvenida:string = "template_uw7x136";
  private templateDeEmailDeRechazoDeCuenta:string = "template_1q487ro";
  private templateDeEmailDeFactura:string = "template_qa25hbu";
  private templateDeEmailDeRechazoDeReserva:string = "template_wqhxnxl";
  private templateDeEmailDeConfirmacionDeReserva:string = "template_4n477ge";

  constructor() 
  {
    emailjs.init({
      publicKey: environment.publicApiEmailJs
    });
  }


  private async SendEmail(templateId: string, data: any)
  {
    let respuesta:any;
    try {
      // respuesta = await emailjs.send(environment.serviceEmailId,templateId, data);

      respuesta = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: environment.serviceEmailId,
          template_id: templateId,
          user_id: environment.publicApiEmailJs,
          accessToken: environment.privateKeyEmailJs,
          template_params: data
        })
      });

      console.log("respuesta:",respuesta);

    if(respuesta.status !== 200)
      {
        
        throw new Error("Error al enviar el email");
      }
      
    } catch (error) 
    {
      console.log("error:",error);
    }
    
      return respuesta;
  }

  private async SendEmail2(templateId: string, data: any,archivo?: File)
  {
    let respuesta:any;
    try {
      
      respuesta = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: environment.serviceEmalJsId2,
          template_id: templateId,
          user_id: environment.publicApiEmailJs2,
          accessToken: environment.privateKeyEmailJs2,
          template_params: data,
        })

        
      });

      // respuesta = await rta.json();

      console.log("respuesta:",respuesta);
    } catch (error) 
    {
      console.log("error:",error);
    }
    
      return respuesta;
  }

  private async SendEmail3(templateId: string, data: any)
  {
    let respuesta:any;
    try {

      respuesta = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: environment.serviceEmailJsId3,
          template_id: templateId,
          user_id: environment.publicKeyEmailJs3,
          accessToken: environment.privateKeyEmailJs3,
          template_params: data,
        })

        
      });

      // respuesta = await rta.json();

      console.log("respuesta:",respuesta);
    } catch (error) 
    {
      console.log("error:",error);
    }
    
      return respuesta;
  }



  async EnviarEmailDeBienvenida(usuario: Usuario)
  {
    
    let data = 
    {
      email: usuario.mail,
      name: usuario.nombreCompleto,
    }

    const respuesta = await this.SendEmail(this.templateDeEmailDeBienvenida, data);
   
    return respuesta;
  }

  async EnviarEmailDeRechazoDeCuenta(usuario: Usuario)
  {

    let data = 
    {
      email: usuario.mail,
      name: usuario.nombreCompleto,
    }

    const respuesta = await this.SendEmail(this.templateDeEmailDeRechazoDeCuenta, data);

    return respuesta;
  }

  async EnviarEmailDeFactura(cliente:Usuario,factra:any,facturaFile?:File)
  {
    let data = 
    {
      email: cliente.mail,
      name: cliente.nombreCompleto,
      pdf:factra.url,
    }

    const respuesta = await this.SendEmail2(this.templateDeEmailDeFactura, data,facturaFile);

    return respuesta;
  }

  async EnviarEmailDeRechazoDeReserva(cliente:Usuario,motivoDeRechazo:string)
  {
    let data = 
    {
      email: cliente.mail,
      nombre_cliente: cliente.nombreCompleto,
      motivo_rechazo: motivoDeRechazo,
    }

    const respuesta = await this.SendEmail2(this.templateDeEmailDeRechazoDeReserva, data);

    return respuesta;
  }

  async EnviarEmailDeConfirmacionDeReserva(cliente:Usuario,reserva:Reserva)
  {
    let data = 
    {
      email: cliente.mail,
      nombre_cliente: cliente.nombreCompleto,
      fecha_de_reserva: FechaService.formatearFecha(reserva.fecha),
      hora_de_reserva: FechaService.formatearHora(reserva.hora),
    }

    const respuesta = await this.SendEmail3(this.templateDeEmailDeConfirmacionDeReserva, data);

    return respuesta;
  }
}
