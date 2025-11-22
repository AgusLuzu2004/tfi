import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root'
})
export class StorageService {

  private supabase:SupabaseClient;
  public static path:string = 'restaurante';
  
  constructor() { 
    this.supabase = SupabaseService.supabaseClient
  }

  async SubirArchivo(path:string,archivoNombre:string, archivo: File | Blob)
  {
    const rta = await  this.supabase.storage.from(path).upload(archivoNombre,archivo,{
      cacheControl: '3600',
      upsert:false
    });

    return rta;
  }

  async ObtenerUnArchivo(path:string,archivoNombre:string)
  {
    const rta = await this.supabase.storage.from(path).getPublicUrl(archivoNombre).data.publicUrl;
    return rta;
  }

  async ObtenerListaDeArchivos(path:string)
  {
    const rta = await this.supabase.storage.from(path);
    return rta;
  }

  async EliminarArchivo(path:string,archivoNombre:string)
  {
    const rta = await this.supabase.storage.from(path).remove([archivoNombre]);
    return rta;
  }

  
}
