import { Injectable } from '@angular/core';
import { UsuarioService } from './usuario';
import { StorageService } from './storage.service';
import { Roles } from '../enums/roles';
import { Usuario } from '../class/usuario';
import { Orden } from '../interface/orden';
import { OrdenService } from './orden-service';
import { TipoEmpleado } from '../interface/tipo-empleado';


@Injectable({
  providedIn: 'root'
})
export class EmpleadoService extends UsuarioService
{
 
 
  constructor(private storageService:StorageService)
  { 
    super(storageService);
  }

  override TraerLista() 
  {
    return this.FiltrarUsuariosPorRol(Roles.Empleado);
  }

  async FiltrarPorTipoBD(id:number)
  {
    const { data, error } = await this.supabase?.from(UsuarioService.tablaNombre).select('*').eq('iddetipo',id);

    if (error)
      {
        throw new Error(error.message);
      }

    return data;
  }

  FiltrarUsuariosPorIdDeTipoBD(id:number)
  {
    return this.supabase?.from(UsuarioService.tablaNombre).select('*').eq('iddetipo',id);
  }

  static FiltrarPorTipo(listaDeEmpleados: Usuario[], id: number | undefined): Usuario[] 
  {
    let rta:Usuario[] = [];

    if(listaDeEmpleados)
    {
      rta = listaDeEmpleados.filter(usuario => usuario.idDeTipo === id);
    }

    return rta;
  }

  static CantidadDeEmpleadoAtiendenOrden(listaDeEmpleados: Usuario[],listaDeOrdenes: Orden[]): {key:Usuario,value:number}[]
  {
    let rta:{key:Usuario,value:number}[] = [];
    let ordenesDeUnEmpleado:Orden[] = [];
    let cantidad:number = 0;

    if(listaDeEmpleados && listaDeOrdenes)
    {
      listaDeEmpleados.forEach(element => 
      {
        ordenesDeUnEmpleado = OrdenService.FiltrarPorEmpleado(listaDeOrdenes,element.id) as Orden[];
        cantidad = ordenesDeUnEmpleado.length;
        rta.push({key:element,value:cantidad});
      });
    }

    return rta;
  }

  static BuscarLaElUsuarioConCantidadDeEmpleadoAtiendenOrde(lista:  {key:Usuario|undefined,value:number}[]):  {key:Usuario|undefined,value:number}|undefined
  {
    let menor: {key:Usuario|undefined,value:number} = {key:undefined,value:0};
    let flag = false;

    if(lista)
    {
      lista.forEach(element => 
      {
        if(element.value > menor?.value || !flag)
        {
          menor = element;
          flag = true;
        }
      });
    }

    return menor;
  }

  static FiltrarPorListaDeTipos(listaDeEmpleados: Usuario[], listaDeTipos: TipoEmpleado[]): Usuario[] 
  {
    let rta:Usuario[] = [];

    if(listaDeEmpleados && listaDeTipos)
    {
      listaDeTipos.forEach(element => 
      {
        rta.push(...listaDeEmpleados.filter(usuario => usuario.idDeTipo === element.id));
      });
    }

    return rta;
  }

  


}
