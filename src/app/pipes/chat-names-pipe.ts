import { Pipe, PipeTransform } from '@angular/core';
import { UsuarioService } from '../services/usuario';
import { Roles } from '../enums/roles';
import { Usuario } from '../class/usuario';
import { MesaService } from '../services/mesa';
import { environment } from 'src/environments/environment';

@Pipe({
  name: 'chatNames',
})


export class ChatNamesPipe implements PipeTransform {

  constructor(private usuarioService: UsuarioService, private mesaService: MesaService) { }

  private user = JSON.parse(
          localStorage.getItem(environment.usuarioLocalStorageKey) as string
        );

  private cache = new Map<number, string>();

  async transform(value: number, mesaid: number): Promise<unknown> {
    if (this.cache.has(value)) return Promise.resolve(this.cache.get(value)!);

    const id = Number(value)

  const user = await this.usuarioService.TraerUnoPorIdBD(id);
    const userDeserializado = await this.usuarioService.DeserializarUno(user.data?.[0])
    const mesa = await this.mesaService.TraerUnoPorIdBD(mesaid);
    const mesaDeserializada = await this.mesaService.DeserializarUno(mesa.data?.[0]);

    if (userDeserializado?.id === this.user.id) return Promise.resolve(`Tú`);
    if (userDeserializado?.perfil != Roles.Empleado) return Promise.resolve(`Mesa N° ${mesaDeserializada?.numero}`);

    const nombre = userDeserializado?.nombreCompleto;
    this.cache.set(value, nombre);
    return Promise.resolve(nombre);
  }
  
  }


