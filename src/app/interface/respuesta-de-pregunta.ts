import { NivelesDeSatisfaccion } from "../enums/estado-satisfaccion";

export interface RespuestaDePregunta {
    id: number;
    idDeRegistroDeEncuesta: number;
    idDePregunta: number;
    // respuesta: string;
    estadoDeSatisfaccion: NivelesDeSatisfaccion;
}