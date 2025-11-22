import { Injectable } from '@angular/core';
import { UsuarioService } from './usuario';
import { StorageService } from './storage.service';
import { PostgrestFilterBuilder } from '@supabase/postgrest-js';
import { Roles } from '../enums/roles';
import { EstadoUsuario } from '../enums/estado-usuario';

@Injectable({
  providedIn: 'root'
})
export class AnonimoService extends UsuarioService{

  constructor(private strorage:StorageService) {
    super(strorage);
  }

  override async CrearUno(nombreCompleto: any, fotoUrl?: any)
  {
    const datos = super.CrearUno(nombreCompleto,undefined,Roles.Anonimo,undefined,
      undefined,EstadoUsuario.Activo,fotoUrl,undefined);


    return datos;
  }

  override TraerLista()
  {
    return this.FiltrarUsuariosPorRol(Roles.Anonimo);
  }



}
