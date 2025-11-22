import { EstadoOrden } from "../enums/estado-orden";

export interface Orden 
{
    id: number;
    idDeChatRoom: number;
    idDeMesa: number;
    idDeCliente: number;
    idDeEmpleado: number;
    fecha:Date;
    estado: EstadoOrden;
}
