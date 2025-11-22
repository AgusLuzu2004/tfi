// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.
import { PushNotifications } from "@capacitor/push-notifications";
import { EstadoUsuario } from "src/app/enums/estado-usuario";
import { Roles } from "src/app/enums/roles";

export const environment = {
  afipSdkApikey:"5gcO6kAZ3SgeZ3xXrRvdFvxeInrwKDJ4IvJenV0tRLraE7KhoYBrI1iE8CqUOyJa",
  publicApiEmailJs:"Ntoj5WFfsaQOk6ttn",
  privateKeyEmailJs:"C3lzpzXSxLEmb08KIulKD",
  publicApiEmailJs2:"fZivmDFHNhpUeHL1Y",
  privateKeyEmailJs2:"qkbWW2oZdXvXGG8pReA2r",
  resendApiKey:"re_3xz9pqnA_HT448svhPa2hwTS3K6wNxxre",
  oneSignalId:"f2cc65fd-5b8b-4b14-8e05-39695855aced",
  oneSignalApiRest:"os_v2_app_6lggl7k3rnfrjdqfhfuvqvnm5utztq5in3mezgnfztvrxegpy2627h5mcgykb7iamxj2pvdhnolsyljap5zi3m6r5vym3gwww3xf63a",
  serviceEmailId:"service_4w1a88s",
  serviceEmalJsId2:"service_kdsfu4f",
  serviceEmailJsId3:"service_k872gon",
  publicKeyEmailJs3:"9ynxj-yEWd3z0b_bb",
  privateKeyEmailJs3:"1LcZNh8smRkAkV-EPKVmE",
  PushNotificationsKey:"BI6J1kZ5xQhRmftf9PVe4q25920YuoxLHOkETzuDM5v7WktmcLXNSimrmvB9EHBV_KRqrzr36-A_zIYxuthRxzk",
  usuarioLocalStorageKey: "usuario",
  production: false,
  supabaseUrl: 'https://kxxjyhpulezcpebisgsj.supabase.co',
  supabaseKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4eGp5aHB1bGV6Y3BlYmlzZ3NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcxODM4ODMsImV4cCI6MjA3Mjc1OTg4M30.mYlBy8020xAOFkoUyBazug17LfF2FkSCZm1K8lcjrA8',
  supabaseKeyAdmin:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4eGp5aHB1bGV6Y3BlYmlzZ3NqIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NzE4Mzg4MywiZXhwIjoyMDcyNzU5ODgzfQ.Q9O2B1nOmzVk9kNfv_u3E9-udVQ2FvEaR6Bmsj2yKgs',
  listaDeUsuarios: [
    {
      mail: "duenobuenprovecho@gmail.com",
      clave: "dueno123",
      nombreCompleto: "pepe pepe",
      rol: Roles.Dueño,
      fotoUrl: "jefe.png",
      dni: "12345678",
      cuil: "20123456789",
      estado: EstadoUsuario.Activo
    },
    {
      mail: "supervisorbuenprovecho@gmail.com",
      clave: "super123",
      nombreCompleto: "saul sanchez",
      rol: Roles.Supervisor,
      fotoUrl: "supervisor.png",
      dni: "23456789",
      cuil: "20234567891",
      estado: EstadoUsuario.Activo
    },
    {
      mail: "clientebuenprovecho@gmail.com",
      clave: "cliente123",
      nombreCompleto: "pablo perez",
      rol: Roles.Cliente,
      fotoUrl: "cliente.png",
      dni: "34567890",
      cuil: "20345678912",
      estado: EstadoUsuario.Activo
    },
    {
      mail: "deliverybuenprovecho@gmail.com",
      clave: "delivery123",
      nombreCompleto: "perez amir",
      rol: Roles.Empleado,
      fotoUrl: "delivery.png",
      dni: "45678907",
      cuil: "20456789129",
      estado: EstadoUsuario.Activo,
      tipo: 5
    },
    {
      mail: "cocinero1buenprovecho@gmail.com",
      clave: "cocinero123",
      nombreCompleto: "juan perez",
      rol: Roles.Empleado,
      tipo: 3,
      fotoUrl: "cocinero.png",
      dni: "56789012",
      cuil: "20567891234",
      estado: EstadoUsuario.Activo
    },
    {
      mail: "bartenderbuenprovecho@gmail.com",
      clave: "bartender123",
      nombreCompleto: "carlos perez",
      rol: Roles.Empleado,
      tipo: 4,
      fotoUrl: "bartender.png",
      dni: "67890123",
      cuil: "20678912345",
      estado: EstadoUsuario.Activo
    },
    {
      mail: "mozobuenprovecho@gmail.com",
      clave: "mozo123",
      nombreCompleto: "maria perez",
      rol: Roles.Empleado,
      tipo: 1,
      fotoUrl: "mozo.png",
      dni: "78901234",
      cuil: "20789123456",
      estado: EstadoUsuario.Activo
    },
    {
      mail: "maitrebuenprovecho@gmail.com",
      clave: "maitre123",
      nombreCompleto: "jose perez",
      rol: Roles.Empleado,
      tipo: 2,
      fotoUrl: "maitre.png",
      dni: "89012345",
      cuil: "20891234567",
      estado: EstadoUsuario.Activo
    }
  ]
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
