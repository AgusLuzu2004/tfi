import { Injectable } from '@angular/core';
import { UsuarioService } from './usuario';
import { Roles } from '../enums/roles';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class ClienteService extends UsuarioService
{
  
  constructor(private storageService:StorageService)
  { 
    super(storageService);
  }

  override TraerLista() 
  {
    return this.FiltrarUsuariosPorRol(Roles.Cliente);
  }


}
