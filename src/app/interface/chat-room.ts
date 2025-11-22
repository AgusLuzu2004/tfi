import { EstadoChatRoom } from "../enums/estado-chat-room";

export interface ChatRoom {
    id: number;
    created_at: Date;
    estado: EstadoChatRoom;
}