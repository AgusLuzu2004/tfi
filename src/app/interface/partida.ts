import { EstadoJuego } from "../enums/estado-juego";

export interface Partida {
    id: number;
    idDeOrden: number;
    idDeJuego: number;
    fecha: Date;
    estado:EstadoJuego;
}
