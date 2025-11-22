import { Pipe, PipeTransform } from '@angular/core';
import { EstadoChatRoom } from '../enums/estado-chat-room';

@Pipe({
  name: 'estadoChatRoom'
})
export class EstadoChatRoomPipe implements PipeTransform {

  transform(value: number): unknown {
    return EstadoChatRoom[value];
  }

}
