import { Injectable } from '@angular/core';
import Swal, { SweetAlertResult } from 'sweetalert2';
import { AndroidService } from './android-service';
import { Photo } from '@capacitor/camera';

@Injectable({
  providedIn: 'root'
})
export class AlertService {
  


  constructor() { }

  // :root {
  //   --brown: #8d6E63;
  //   --red: #E63946;
  //   --green: #6A994E;
  //   --blue: #0077B6;
  //   --white: #FAF9F6;
  //   --black: #2C2C2C;
  // -- amarillo: #F4A261;
  public async MostrarError(
    titulo: string,
    mensaje: string,
    confirmButton: boolean = true
  ) {
    
    const [_, rta] = await Promise.all([
      AndroidService.Vibrar(1000),
      Swal.fire({
        title: titulo,
        text: mensaje,
        imageUrl: '../assets/icon-swal/error.png',
        imageWidth: 80,
        imageHeight: 80,
        background: 'var(--red-bright)',
        color: '#2C2C2C',
        width: '300px',
        position: 'center',
        heightAuto: false,
        showClass: {
          popup: 'animate__animated animate__bounceInLeft animate__faster'
        },
        hideClass: {
          popup: 'animate__animated animate__bounceOutRight animate__faster'
        },
        customClass: {
          title: 'title-swal',
          popup: 'popup-swal',
          htmlContainer: 'html-container-swal',
          confirmButton: 'button-swal'
        },
        showConfirmButton: confirmButton,
        confirmButtonColor: 'var(--yellow)',
        cancelButtonColor: 'var(--red-bright)',
        confirmButtonText: 'Aceptar'
      })
    ]);
  
    return rta;
  }


  async MostrarMensajeOk(titulo: string, mensaje: string, html : null | string = null
    ,confirmButton:boolean = true)
  { 
    const rta =await Swal.fire({
      title: titulo,
      text: mensaje,
      imageUrl: '../assets/icon-swal/check.png',
      imageWidth: 80,
      imageHeight: 80,
      background: '#6A994E',
      color: '#2C2C2C',
      width: '300px',
      position: 'center',
      heightAuto: false,
      showClass: {

        popup: 'animate__animated animate__bounceInLeft animate__faster'
      },
      hideClass: {
        popup:  'animate__animated animate__bounceOutRight animate__faster'
      },
      customClass: {
        title: 'title-swal' , // Clase personalizada
        popup: 'popup-swal' , // Clase personalizada
        htmlContainer: 'html-container-swal',
          confirmButton: 'button-swal'
      },
      showConfirmButton: confirmButton,
      confirmButtonColor: 'var(--yellow)',
      confirmButtonText: 'Aceptar'  // Cambiado aquí
    });

    return rta;
  }

  async MostrarInfo(titulo: string, mensaje: string| 
    undefined = undefined, html : undefined | string = undefined,confirmButton:boolean = true) 
    : Promise<SweetAlertResult<any> | undefined>
  {
    let rta;
 
    if (titulo && (mensaje || html)) {
      const rta =await Swal.fire({
        title: titulo,
        text: mensaje,
        imageUrl: '../assets/icon-swal/information.png',
        imageWidth: 80,
        imageHeight: 80,
        background: '#0077B6',
        color: 'var(--white)',
        width: '300px',
        position: 'center',
        heightAuto: false,
        showClass: {
  
          popup: 'animate__animated animate__bounceInLeft animate__faster'
        },
        hideClass: {
          popup:  'animate__animated animate__bounceOutRight animate__faster'
        },
        customClass: {
          title: 'title-swal' , // Clase personalizada
          popup: 'popup-swal' , // Clase personalizada
          htmlContainer: 'html-container-swal',
            confirmButton: 'button-swal'
        },
        showConfirmButton: confirmButton,
        confirmButtonColor: '#F9DB6D',
        confirmButtonText: 'Aceptar'  // Cambiado aquí
      });
    }

    return rta;
  }

  async ConfirmarImagen(image: Photo) {
    
    const rta = await Swal.fire({
      title: 'Confirmar Imagen',
      html: `
        <div class="cards">
          <div class="card">
            <img src="${image.webPath}" alt="Vista previa de la foto">
          </div>
        </div>
  
        <div class="img">
          <label>¿Deseas utilizar esta imagen?</label>
        </div>
  
        <style>
          .cards {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            align-items: center;
          }
  
          .card {
            padding: 5px;
            border-radius: 20px;
            max-width: 90vw;
            max-height: 40vh;
            border: 2px solid #FAF9F6;
          }
  
          img {
            width: 85vw;
            height: 35vh;
            border-radius: 20px;
            object-fit: cover;
          }
  
          label {
            padding: 5px;
            margin-top: 20px;
            font-size: 1rem;
            font-weight: 700;
            font-family: 'Montserrat', sans-serif;
            display: block;
            text-align: center;
          }
  
          #imgInput {
            font-size: 1rem;
            font-weight: 700;
            font-family: 'Montserrat', sans-serif;
          }
  
          .img {
            display: flex;
            flex-direction: column;
            align-items: center;
          }
        </style>
      `,
      showCancelButton: true,
      heightAuto: false,
      confirmButtonText: 'Aceptar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#6A994E',
      cancelButtonColor: '#E63946',
      color: '#FAF9F6',
      background: '#2C2C2C',
      customClass: {
        title: 'title-swal' ,
        popup: 'popup-swal' , // Clase personalizada
        htmlContainer: 'html-container-swal',
        confirmButton: 'button-swal',
        cancelButton: 'button-swal'
      },
    });

    return rta;
  }

    // :root {
  //   --brown: #8d6E63;
  //   --red: #E63946;
  //   --green: #6A994E;
  //   --blue: #0077B6;
  //   --white: #FAF9F6;
  //   --black: #2C2C2C;
  // -- amarillo: #F4A261;

  async MostrarQuestion(titulo: string, mensaje: string,
    confirmButtonText:string = 'Aceptar' ,cancelButtonText:string = 'Cancelar') : Promise<SweetAlertResult<any> | undefined>
  {
   

    const rta =await Swal.fire({
      title: titulo,
      text: mensaje,
      imageUrl: '../assets/icon-swal/caution.png',
      imageWidth: 80,
      imageHeight: 80,
      background: '#F4A261',
      color: '#2C2C2C',
      width: '300px',
      position: 'center',
      heightAuto: false,
      showClass: {

        popup: 'animate__animated animate__bounceInLeft animate__faster'
      },
      hideClass: {
        popup:  'animate__animated animate__bounceOutRight animate__faster'
      },
      customClass: {
        title: 'title-swal' ,
        popup: 'popup-swal' , // Clase personalizada
        htmlContainer: 'html-container-swal',
        confirmButton: 'button-swal',
        cancelButton: 'button-swal'
      },
      showConfirmButton: true,
      confirmButtonColor: 'var(--green-nature)',
      confirmButtonText: confirmButtonText ,
      showCancelButton: true,
      cancelButtonColor: 'var(--red-bright)',
      cancelButtonText: cancelButtonText
    });

    return rta;
  }


  async MostrarErrorToast(titulo: string, mensaje: string, html : null | string = null,
    icon:boolean = true,timer:number = 2000,position:'top'|'center'|'bottom' = 'bottom',width:number = 500) 
  {
    let rta;

    if (titulo && (mensaje || html)) {
       rta =  await Swal.fire({
        title: 'Error',
        icon: 'error',
        toast: true,
        showConfirmButton: false,
        heightAuto: false,
        timer: timer,
        position: position,
        width: width,
        background: '#E63946',
        color: '#2C2C2C',
        iconColor:'#2C2C2C',
        text: mensaje,
        customClass: {
          container: 'swal-custom-html-container',
          popup: 'popup-swal'
         }
        ,showClass: 
         {
          popup: 'animate__animated animate__bounceInLeft animate__faster'
         },
         hideClass: {
           popup:  'animate__animated animate__bounceOutRight animate__faster'
         },
      });
    }

    return rta;
  }
 
  async EventoLoader(callback: () => void,timer:number) 
  {
    let timerInterval:any;
    try
    {
    
      Swal.fire({
        title: "Procesando",
        html: "<b></b> millisegundos restantes",
        background: '#2C2C2C',
        color: '#FAF9F6',
        iconColor:'#D64550',
        denyButtonColor:'#F3C43D',
        confirmButtonColor:'#F3C43D',
        timer: timer,
        timerProgressBar: true,
        heightAuto: false,
        didOpen: () => {
          Swal.showLoading();
          const timer = Swal.getPopup()?.querySelector("b");
          timerInterval = setInterval(() => {
            if(timer)
            {
              timer.textContent = `${Swal.getTimerLeft()}`;
            }
          }, 100);
        },
        willClose: async () => {
          clearInterval(timerInterval);
          await callback();
        }
      });

    }
    catch(error)
    {
    }
    
  }
  
}
