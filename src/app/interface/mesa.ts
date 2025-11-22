import { EstadoMesa } from "../enums/estado-mesa";
import { TipoDeUsoMesa } from "../enums/tipo-de-uso-mesa";
import { TipoMesa } from "../enums/tipo-mesa";

export interface Mesa {
    id: number;
    numero: number;
    idDeQr:number;
    tipo:TipoMesa;
    cantidadDeComensales: number;
    fotoUrl: string;
    estado: EstadoMesa;  
    tipoDeUso: TipoDeUsoMesa;
}
