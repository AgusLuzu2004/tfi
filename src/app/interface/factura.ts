import { TipoFactura } from "../enums/tipo-factura";

export interface Factura
{
    id:number;
    idDeOrden:number;
    tipo:TipoFactura;
    pdf:string|undefined|null;
    
}