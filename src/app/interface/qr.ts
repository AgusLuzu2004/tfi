import { TipoQr } from "../enums/tipo-qr";

export interface Qr {
    id: number;
    codigo: string;
    fechaDeCreacion: Date;
    tipo:TipoQr;
}
