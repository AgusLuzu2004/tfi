import { EstadoUsuario } from "../enums/estado-usuario";
import { Roles } from "../enums/roles";

export class Usuario {
    id: number;
    mail: any;
    nombreCompleto: any;
    externalId: string;
    perfil: Roles;
    dni: any;
    cuil: any;
    fotoUrl: any;
    estado: EstadoUsuario;
    idDeTipo: number|undefined;

    constructor(id: number,externalid:string, mail: string, nombreCompleto: string, perfil: Roles,
        cuil: string, dni: string, fotoUrl: string, estado: EstadoUsuario,
        idDeTipo:number|undefined) {
        this.id = id;
        this.mail = mail;
        this.nombreCompleto = nombreCompleto;
        this.perfil = perfil;
        this.externalId = externalid;
        this.dni = dni;
        this.cuil = cuil;
        this.fotoUrl = fotoUrl;
        this.estado = estado;
        this.idDeTipo = idDeTipo;
    }
}
