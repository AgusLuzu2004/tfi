import { Sector } from "../enums/sector";

export interface TipoProducto {
    id: number;
    nombre: string;
    sector:Sector;
}
