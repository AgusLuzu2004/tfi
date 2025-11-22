import { EstadoEspera } from "../enums/estado-espera";

export interface RegistroDeEspera {
    id: number;
    idDelCliente: number;
    fecha: Date;
    estado:EstadoEspera;
}