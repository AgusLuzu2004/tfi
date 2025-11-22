import { NivelesDeSatisfaccion } from "../enums/estado-satisfaccion";

export interface Pregunta {
    id: number;
    idDeEncuesta: number;
    titulo: string;
    pregunta: string;
}