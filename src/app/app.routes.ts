import { Routes } from '@angular/router';
import { MenuDeNavegacionComponent } from './components/menu-de-navegacion/menu-de-navegacion.component';


export const routes: Routes = [
  {
    path: '',
    redirectTo: 'iniciar-secion',
    pathMatch: 'full'
  },
  {
    path: 'iniciar-secion',
    loadComponent: () => import('./pages/login/login.component').then( m => m.LoginComponent)
  },
  {
    path: 'registro',
    loadComponent: () => import('./pages/register/register.page').then( m => m.RegisterPage)
  },
  {
    path: 'encuesta',
    loadComponent: () => import('./pages/alta-encuesta/alta-encuesta.component').then( m => m.AltaEncuestaComponent)
  },
  {
    path: '',
    component: MenuDeNavegacionComponent,
    children: [

      {
        path: 'inicio',
        loadComponent: () => import('./pages/home/home.component').then( m => m.HomeComponent)
      },

      {
        path: 'perfil',
        loadComponent: () => import('./pages/perfil/perfil.page').then( m => m.PerfilPage)
      },
      {
        path: 'listado-de-productos',
        loadComponent: () => import('./pages/listado-de-productos/listado-de-productos.page').then( m => m.ListadoDeProductosPage)
      },
      {
        path: 'listado-de-empleados',
        loadComponent: () => import('./pages/listado-empleado/listado-empleado.page').then( m => m.ListadoEmpleadoPage)
      },
      {
        path: 'listado-de-mesas',
        loadComponent: () => import('./pages/listado-mesas/listado-mesas.page').then( m => m.ListadoMesasPage)
      },
      {
        path: 'alta-mesa',
        loadComponent: () => import('./pages/alta-mesa/alta-mesa.component').then( m => m.AltaMesaComponent)
      },
      {
        path: 'listado-de-registro-de-espera',
        loadComponent: () => import('./pages/listado-de-espera/listado-de-espera.page').then( m => m.ListadoDeEsperaPage)
      },
      {
        path: 'listado-clientes-pendientes',
        loadComponent: () => import('./pages/listado-clientes-pendientes/listado-clientes-pendientes.page').then( m => m.ListadoClientesPendientesPage)
      },
      {
        path: 'listado-de-qr',
        loadComponent: () => import('./components/tabla-qr/tabla-qr.component').then( m => m.TablaQrComponent)
      },
      {
        path: 'listado-de-pedidos',
        loadComponent: () => import('./pages/listado-de-pedidos/listado-de-pedidos.component').then( m => m.ListadoDePedidosComponent)
      },
      {
        path: 'listado-de-ordenes',
        loadComponent: () => import('./pages/lista-de-ordenes/lista-de-ordenes.component').then( m => m.ListaDeOrdenesComponent)
      },
      {
        path: 'adivina-el-numero',
        loadComponent: () => import('./components/adivinar-numero/adivina-el-numero.component').then( m => m.AdivinaElNumeroComponent)
      },
      {
       path: 'listado-de-reservas',
       loadComponent: () => import('./pages/listado-de-reservas/listado-de-reservas.page').then( m => m.ListadoDeReservasPage)
      },
      {
       path: 'listado-de-solicitudes-de-reserva',
       loadComponent: () => import('./pages/listado-de-solicitudes-de-reserva/listado-de-solicitudes-de-reserva.component').then( m => m.ListadoDeSolicitudesDeReservaComponent)
      },
      {
       path: 'lista-de-deliveries',
       loadComponent: () => import('./pages/listado-de-pedidos-de-deilivery/listado-de-pedidos-de-deilivery.component').then( m => m.ListadoDePedidosDeDeiliveryComponent)
      },
      {
       path: 'listado-de-solicitudes-de-delivery',
       loadComponent: () => import('./pages/solicitudes-de-delivery/solicitudes-de-delivery.component').then( m => m.ListadoDeSolicitudesDeDeliveryComponent)
      },
      {
       path: 'listado-de-ordenes-de-delivery',
       loadComponent: () => import('./pages/listado-de-orden-de-delivery/listado-de-orden-de-delivery.component').then( m => m.ListadoDeOrdenDeDeliveryComponent)
      },
     
    
      
    ]
  },
  {
    path: 'alta-de-empleado',
    loadComponent: () => import('./pages/alta-de-empleado/alta-de-empleado.page').then( m => m.AltaDeEmpleadoPage)
  },
  {
    path: 'alta-de-mesa',
    loadComponent: () => import('./pages/alta-mesa/alta-mesa.component').then( m => m.AltaMesaComponent)
  },
  {

    path: 'alta-cliente',
    loadComponent: () => import('./pages/alta-cliente/alta-cliente.component').then( m => m.AltaClienteComponent)
  },
  {

    path: 'alta-producto',
    loadComponent: () => import('./pages/alta-producto/alta-producto.page').then( m => m.AltaProductoPage)
  },
  {
    path: 'producto/:id', 
    loadComponent: () => import('./pages/producto-page/producto-page.component').then( m => m.ProductoPageComponent)
  },
  {
    path: 'chat-rooms',
    loadComponent: () => import('./pages/chat-rooms/chat-rooms.page').then( m => m.ChatRoomsPage)
  },
  {
    path: 'chat/:id',
    loadComponent: () => import('./pages/chat/chat.page').then( m => m.ChatPage)
  },
  {
    path: 'estadisticas',
    loadComponent: () => import('./pages/estadisticas/estadisticas.component').then( m => m.EstadisticasComponent)
  },
  {
    path: 'factura/:id',
    loadComponent: () => import('./components/mostrar-factura/mostrar-factura.component').then( m => m.MostrarFacturaComponent)
  }
  

];
