import { Injectable } from '@angular/core';
import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseService  } from './supabase.service';
import { Usuario } from '../class/usuario';
import { EstadoUsuario } from '../enums/estado-usuario';
import { StorageService } from './storage.service';
import { Roles } from '../enums/roles';
import { NotificacionService } from './notificacion-service';
import { Notificacion } from '../interface/notificacion';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {



  protected supabase: SupabaseClient;
  private static nombreDeLaTabla = 'usuario';
  private path:string;

  constructor(protected storage:StorageService)
  {
    this.supabase = SupabaseService.supabaseClient;
    this.path = StorageService.path + '/' + 'usuarios';
  }

  async CrearUno(nombreCompleto: any,email: any, perfil: any, dni: any,cuil: any,
    estado: EstadoUsuario,fotoUrl?: any,idDeTipo:number|undefined = undefined
  )
  {
    const externalId = UsuarioService.generarExternalId(15);

    const {data,error} = await this.supabase.from(UsuarioService.nombreDeLaTabla).insert([
      {nombrecompleto: nombreCompleto,
        externalid: externalId,
        mail: email,
        perfil: perfil,
        cuil: cuil,
        dni: dni,
        fotourl: fotoUrl,
        estado: estado,
        iddetipo: idDeTipo
      }
    ]);

    if(error)
    {
      throw new Error(error.message);
    }

    return data;
  }

  async ActualizarUno(
    id: number,externalId:string,
    nombreCompleto: string,
    email: string,
    perfil: string,
    dni: string,
    cuil: string,
    estado: number,
    fotoUrl?: string,
    idDeTipo:number|undefined = undefined
  ) {
    const { data, error } = await this.supabase
      .from(UsuarioService.nombreDeLaTabla)
      .update({
        nombrecompleto: nombreCompleto,
        externalid: externalId,
        mail: email,
        perfil: perfil,
        dni: dni,
        cuil: cuil,
        fotourl: fotoUrl,
        estado: estado,
        iddetipo: idDeTipo
      })
      .eq('id', id); // filtra por id

    if (error)
      {
        throw new Error(error.message);
      }
    return data;
  }

  async ActualizarExternalId(id:number,externalId:string)
  {
    const {data,error} = await this.supabase?.from(UsuarioService.nombreDeLaTabla).update({externalid: externalId}).eq('id',id);

    if (error)
      {
        throw new Error(error.message);
      }

    return data;
  }

  async EliminarUno(id:number)
  {
    const {error} = await this.supabase?.from(UsuarioService.nombreDeLaTabla).delete().eq('id',id);

    console.log("error:",error);
    if(!error)
    {
      throw new Error('Error al eliminar el usuario');
    }

    return error;
  }

  async CrearListaDeUsuarios(lista:Usuario[])
  {
    let estado = false;

    if(lista)
    {
      for (let i = 0; i < lista.length; i++)
      {
        try
        {
          const data = await this.CrearUno(lista[i].nombreCompleto,lista[i].mail,
            lista[i].perfil,lista[i].cuil,
            lista[i].dni,lista[i].estado,lista[i].fotoUrl);
            estado = true;
        } catch (error:any)
        {
          estado = false;
          throw new Error(error?.message);
        }
      }
    }

    return estado;
  }

  async EliminarListaDeUsuarios(lista:Usuario[])
   {
    let estado = false;

    if(lista)
    {
      for (let i = 0; i < lista.length; i++)
      {
        try
        {
          const data = await this.EliminarUno(lista[i].id);
          estado = true;
        } catch (error:any)
        {
          estado = false;
          throw new Error(error?.message);
        }
      }
    }

    return estado;
  }

  async ActualizarEstado(id:number,estado:EstadoUsuario)
  {
    const {data,error} = await this.supabase?.from(UsuarioService.nombreDeLaTabla).update({estado: estado}).eq('id',id);

    if (error)
      {
        throw new Error(error.message);
      }

    return
  }

  


  TraerLista()
  {
    return this.supabase?.from(UsuarioService.nombreDeLaTabla).select('*');
  }

  TraerUnoPorEmailBD(email: string) {
    return this.supabase?.from(UsuarioService.nombreDeLaTabla).select('*').eq('mail',email);
  }

  TraerUnoPorIdBD(id: any)
  {
    return this.supabase?.from(UsuarioService.nombreDeLaTabla).select('*').eq('id',id);
  }


  FiltrarUsuariosPorRol(rol:number)
  {
    return this.supabase?.from(UsuarioService.nombreDeLaTabla).select('*').eq('perfil',rol);
  }

 

  TraerListaOrdenada(columna:string)
  {
    return this.supabase?.from(UsuarioService.nombreDeLaTabla).select('*').order(columna);
  }

  public async TraerImagen(nombre:string)
  {
    const rta = await this.storage.ObtenerUnArchivo(this.path,nombre);
    return rta;
  }

  static TraerUnUsuarioPorId(listaDeUsuarios: Usuario[], id: number)
  {
    let rta:Usuario|undefined;

    if(listaDeUsuarios)
    {
      rta = listaDeUsuarios.find(element => element.id === id);
    }

    return rta;
  }

  static TraerUnoRandom(listaDeUsuarios: Usuario[])
  {
    let rta:Usuario|undefined;

    if(listaDeUsuarios)
    {
      rta = listaDeUsuarios[Math.floor(Math.random() * listaDeUsuarios.length)];
    }

    return rta;
  }


  public async DeserializarUno(dataUsuario:any):Promise<Usuario|undefined>
  {
    let usuario:Usuario|undefined;
    let img = undefined;

    if(dataUsuario)
    {
      img = await this.TraerImagen(dataUsuario.fotourl);

      usuario = new Usuario(dataUsuario.id,dataUsuario.externalid,
        dataUsuario.mail,dataUsuario.nombrecompleto,dataUsuario.perfil,
        dataUsuario.cuil,dataUsuario.dni,img,dataUsuario.estado,
        dataUsuario.iddetipo);
    }

    return usuario;
  }

  public async DeserializarLista(data: any):Promise<Usuario[]|undefined>
  {
    let rta:Usuario[] = [];
    let usuario:Usuario|undefined;
    if(data)
    {
      for (let index = 0; index < data.length; index++)
      {
        usuario = await this.DeserializarUno(data[index]);
        rta.push(usuario as Usuario);
      }
    }

    return rta;
  }

  static TraerUnoPorId(listaDeUsuarios: Usuario[], idDeUsuario: number):Usuario|undefined {

    let rta:Usuario|undefined;

    if(listaDeUsuarios)
    {
      rta = listaDeUsuarios.find(usuario => usuario.id === idDeUsuario);
    }

    return rta;
  }

  static TraerUnoPorMail(listaDeUsuarios: Usuario[], mail: string):Usuario|undefined {

    let rta:Usuario|undefined;

    if(listaDeUsuarios)
    {
      rta = listaDeUsuarios.find(usuario => usuario.mail === mail);
    }

    return rta;
  }

  public static BuscarElUsuarioConMayorId(listaDeUsuarios: Usuario[]):Usuario|undefined
  {
    let rta:Usuario|any;
    let flag = false;

    if(listaDeUsuarios)
    {
      listaDeUsuarios.forEach(element =>
      {
        if(element.id > rta?.id || !flag)
        {
          rta = element;
          flag = true;
        }
      });
    }

    return rta;
  }

  static FiltrarPorEstado(listaDeEspecialidades: Usuario[], estado: EstadoUsuario): Usuario[]
  {
    return listaDeEspecialidades.filter(usuario => usuario.estado === estado);
  }

  static FiltrarPorRol(listaDeserializada: Usuario[], rol: Roles): Usuario[] 
  {
    return listaDeserializada.filter(usuario => usuario.perfil === rol);
  }

  public async GuardarImagen(userLog:any,image:any):Promise<any|undefined>
  {
    let datos = undefined;
    let nombre = undefined;
    if(image)
    {
      try
      {
        nombre = userLog.nombreCompleto.replace(" ","_").toLowerCase();

        const fecha = new Date();
        const day = String(fecha.getDay());
        const mes = String(fecha.getMonth() + 1);
        const anio = String(fecha.getFullYear());
        const horas = String(fecha.getHours()).padStart(2, '0');
        const minutos = String(fecha.getMinutes()).padStart(2, '0');
        const segundos = String(fecha.getSeconds()).padStart(2, '0');
        const nameImg = `${nombre}-${mes}-${anio}-${horas}-${minutos}-${segundos}` + '.png';
        const data = await this.SubirImagen(nameImg,image);
        console.log("data:",data);
        datos =  nameImg;
      } catch (error:any)
      {
        console.log("error:",error);
        throw new Error(error.message);
      }
    }
    return datos;
  }


  private async SubirImagen(nombre:string,file:any):Promise<any|undefined>
  {
    let rta = undefined;
    try
    {
      const {data,error} = await this.storage.SubirArchivo(this.path, nombre, file);

      if(error)
        {
          console.log("error:",error);
          throw new Error(error.message);
        }
        rta = data;
    } catch (error:any)
    {
      throw new Error(error.message);
    }
    return rta;
  }

  public static generarExternalId(cantidad: number): string
  {
    let hash = '';

    const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

    if(cantidad > 0)
    {
      for (let i = 0; i < cantidad; i++) {
        hash += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
      }
    }
    

    return hash;
  }

  // public static async EnviarNotificacionesAListaDeUsuarios(listaDeUsuarios:Usuario[],notificacion:Notificacion)
  // {
  //   let rta = false;

  //   if(listaDeUsuarios)
  //   {
  //     for (let i = 0; i < listaDeUsuarios.length; i++)
  //     {
  //       await NotificacionService.EnviarNotificacion(notificacion);
  //     }
  //   }

  //   return rta;
  // }

  public static get tablaNombre()
  {
    return UsuarioService.nombreDeLaTabla;
  }


}
