import { Injectable } from '@angular/core';
import { Haptics, ImpactOptions, ImpactStyle, VibrateOptions } from '@capacitor/haptics';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import {CapacitorBarcodeScanner,CapacitorBarcodeScannerOptions,
  CapacitorBarcodeScannerAndroidScanningLibrary,CapacitorBarcodeScannerScanResult,
  CapacitorBarcodeScannerTypeHint,

} from '@capacitor/barcode-scanner';


import { App } from '@capacitor/app';
import { PluginListenerHandle } from '@capacitor/core';

@Injectable({
  providedIn: 'root'
})
export class AndroidService {


  static async LeerQr()
  {
    const result = await CapacitorBarcodeScanner.scanBarcode(
      {
        hint: CapacitorBarcodeScannerTypeHint.ALL
      }
    )

    return result;
  }
  
  static async AniadirEventoCuandoSeIniciaLaApp(callback: () => any): Promise<PluginListenerHandle> 
  {
    const listener = await App.addListener('appStateChange', ({ isActive }) => {
      if (isActive) {
        callback();
      }
    });
    return listener;
  }

  static async AniadirEventoCuandoSeCierraLaApp(callback: () => any): Promise<PluginListenerHandle> {
    const listener = await App.addListener('appStateChange', ({ isActive }) => {
      if (!isActive) {
        // La app pasó a background (cerrada/minimizada/bloqueo de pantalla)
        callback();
      }
    });
    return listener;
  }

  static async AniadirEventoBackButton(callback: () => any): Promise<PluginListenerHandle> {
    
    const listener = await App.addListener('backButton', ({ canGoBack }) => {
      if (!canGoBack) {
        // Mostrar confirmación
        callback();
      }
    });

    return listener;
  }

  public static async Vibrar(tiempo:number)
  {
    let estado = false;

    if(tiempo > 0 )
    {
      await new Promise(resolve => {
        navigator.vibrate(tiempo);
        setTimeout(resolve, tiempo);
      });
      estado  = true;
    }

    return estado;
  }

  public static async EmitirSonido(audio:string)
  {
    let estado = false;

    if(audio)
    {
       const sonido = new Audio(audio);
       await sonido.play();
        estado = true;
    }

    return estado;
  }

  public static async CheckearPermisosCamara():Promise<string>
  {
    const permisos = await Camera.checkPermissions();
    return permisos.camera;
  }


  static async ObtenerImagenDeCamera()
  {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: false,
      resultType: CameraResultType.Uri,
      source: CameraSource.Camera,
    });

    return image;
  }

  static async ObtenerImagenDeCameraB64()
  {
    const image = await Camera.getPhoto({
      quality: 60,
      allowEditing: false,
      resultType: CameraResultType.Base64,
      source: CameraSource.Camera,
    });

    return image;
  }

  static async ObtenerImagenDeGaleria()
  {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: false,
      resultType: CameraResultType.Uri,// O también Base64 si preferís
      source: CameraSource.Photos, // 📸 Galería
    });

    return image;
  }



  static async ObtenerImagenDeGaleriaB64()
  {
    const image = await Camera.getPhoto({
      quality: 60,
      allowEditing: false,
      resultType: CameraResultType.Base64,// O también Base64 si preferís
      source: CameraSource.Photos, // 📸 Galería
    });

    return image;
  }

  static async seleccionarMultiples(limite:number) 
  {
    const result = await Camera.pickImages(
    {
      quality: 80,
      limit: limite,

      
    });
    // this.imagenes = result.photos.map(img => img.webPath!);
    return result;
  }
  
}
