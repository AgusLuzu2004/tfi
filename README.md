# 🍽️ Restaurante Buen Provecho

[![Estado](https://img.shields.io/badge/estado-en%20desarrollo-yellow)]()  
[![Tecnologías](https://img.shields.io/badge/Tecnologías-Angular%20%7C%20Ionic%20%7C%20Supabase-blue)]()

---

## 📑 Índice

1. [Introducción](#-introducción)  
2. [Integrantes](#-integrantes)  
3. [Objetivos](#-objetivos)  
4. [Responsabilidades](#-responsabilidades)  
5. [Avances Semanales](#-avances-semanales)
6. [Diseño y Arquitectura de la Aplicación](#diseño-y-arquitectura-de-la-aplicación)  
   1. [Paleta de Colores](#-paleta-de-colores)  
   2. [Tipografía](#️-tipografía)  
   3. [Diagrama de Clases](#️-diagrama-de-clases-sujeto-a-cambios)  
   4. [Icono](#️-icono)
   5. [Splash Screen](#️-splash-screen)
7. [Qr](#-qr)  
8. [Notas Finales](#-notas-finales)  

---
<!-- 
## Readme Con Imagenes

https://drive.google.com/file/d/18jBvOMBQX4w6RUSHYqQGlW_gxVmJnmrU/view?usp=sharing -->

## 📘 Introducción
Este repositorio corresponde al trabajo realizado por el grupo **losdelteclado-2025** en el marco de la materia *Práctica Profesional Supervisada*.  

El objetivo principal del proyecto es **diseñar, desarrollar e implementar una aplicación móvil completamente funcional** para la gestión integral de un restaurante.  
La aplicación está concebida para optimizar la experiencia de usuario, tanto de los clientes como del personal del establecimiento, incorporando funcionalidades propias de los dispositivos móviles, tales como gestión de pedidos, reservas, visualización de menús y comunicación interna.  

Este proyecto busca integrar **buenas prácticas de desarrollo**, usabilidad y documentación clara, garantizando un producto robusto y de fácil mantenimiento.



---

## 👥 Integrantes

<div align="center">

| Apellidos   | Nombres         | Rol   |
|:-----------:|:---------------:|:-----:|
| Delgado     | Augusto Andrés  | ALFA  |
| Luzuriaga   | Agustín         | BETA  |
| De Canto    | Alan            | GAMMA |

</div>

---

## 📝 Objetivos
<ol> 
  <li><strong>Generacion De Factura</strong>: generar facturas a los clientes y que la puedan descargar.</li>
  
  <li><strong>Agregar a los items anteriores lo de las facturas</strong>: que se envie a la factura de los clientes.</li>

  <li><strong>Ingreso a través de redes sociales</strong>: tanto los clientes registrados, empleados, supervisor y dueño puedan ingresar
    a la aplicación a través de una red social.</li>


  <li><strong>Alta Reserva</strong>: permitir al cliente realizar una reservar.</li>

  <li><strong>Lista de Reservas</strong>: lista de reservas pendientes de aprobación.</li>

  <li><strong>Manejar Reservas</strong>: proceso de reserva, aceptar, rechazar y cancelar reservas.</li>

  <li><strong>Alta Delivery</strong>: permitir al cliente realizar un pedido de delivery.</li>

  <li><strong>Lista de Pedidos De Delivery</strong>: lista de pedidos de delivery pendientes de aprobación.</li>

  <li><strong>Manejar Pedidos De Delivery</strong>: proceso de pedido de delivery, aceptar, rechazar y cancelar pedidos de delivery.</li>

  <li><strong>Adaptación del menú</strong>: adaptación del menú para que se pueda usar con acelerómetro y giroscopio.</li> 

</ol>

---

## 📌 Responsabilidades

### 👤 Delgado, Augusto Andrés

1. **Apellidos y Nombres:** Delgado, Augusto Andrés
2. **Módulos (objetivos) a desarrollar:**
  * Generacion De Factura
  * Agregar a los items anteriores lo de las facturas
  * Adaptación del menú
  <!-- * Manejar Reservas
  * Manejar Pedidos De Delivery
  * Adaptación Del Menú -->
3. **Fecha de inicio de la tarea:** 13/09/2025
4. **Fecha de finalización de la tarea:** 20/09/2025
5. **Branch** main

---

### 👤 Luzuriaga, Agustín

1. **Apellidos y Nombres:** Luzuriaga, Agustín
2. **Módulos (objetivos) a desarrollar:**
    * Ingreso De Red Social
    * Alta De Delivery
    * Lista De Pedidos De Delivery
3. **Fecha de inicio de la tarea:** 20/09/2025
4. **Fecha de finalización de la tarea:** 20/09/2025
5. **Branch** master

---

### 👤 De Canto, Alan

1. **Apellidos y Nombres:** De Canto, Alan
2. **Módulos (objetivos) a desarrollar:**
   * Alta Reserva
   * Lista De Reservas
   * Manejar Reservas
3. **Fecha de inicio de la tarea:** 13/09/2025
4. **Fecha de finalización de la tarea:** 20/09/2025
5. **Branch** formulario-de-inicio , alta-productos,dev-gamma

---

## 📌 Avances Semanales

<!-- ### Splash Screen

<div align="center" >
<img src="./splash-screen.png" alt="splash-screen" width="250px">
</div> -->

### Mensajes Actualizados

#### Mensajes De Error
Se han actualizado los mensajes de error en caso de que el usuario no ingrese datos válidos o suceda un error al ingresar.
![Error](error-notificacion.png)


#### Mensajes De Precaucion 
En caso de que el usuario seleccione el boton de cierre sesión.

![caution notificacion](caution-notificacion.png)

### Registro
Se ha creado un formulario de registro con validación de datos.
Con un boton flotante que le permite al usuario cargar sus datos atravez de escanea un código de barras de un QR del dni.

<div align="center" >
<img src="./registro-page.png" alt="registro" width="250px">
</div>

### Inicio Actualizado
Se ha creado una pantalla de inicio donde se muestra el logotipo de la aplicación y 
una pequeña descripción del restaurante.
Con un boton flotante que le permite al usuario escanea un código de barras de un QR.

<div align="center" >
<img src="./inicio-page.png" alt="inicio-page" width="250px">
</div>

### Altas

#### Alta de Empleado
Se ha creado un formulario para la alta de un nuevo empleado, con validación de datos. al que solo puede acceder el rol de dueño , supervisor.
Con un boton flotante que le permite al usuario cargar sus datos atravez de escanea un código de barras de un QR del dni.

<div align="center" >
<img src="./agegar-empleado-page.png" alt="alta-de-empleado-page" width="250px">
</div>

#### Alta de Producto
Se ha creado un formulario para la alta de un nuevo producto en forma de pop up, con validación de datos. al que solo puede acceder el cocinero y bartender.

<div align="center" >
<img src="./alta-producto-page.png" alt="alta-de-producto-page" width="250px">
</div>


#### Alta de Mesa
Se ha creado un formulario para la alta de un nuevo mesa en forma de pop up, con validación de datos. al que solo puede acceder el rol de dueño , supervisor.

<div align="center" >
<img src="./alta-mesa-page.png" alt="alta-de-mesa-page" width="250px">
</div>


### Acceso a Pantallas
El acceso a cada página se gestiona a través del menú de navegación. Según el rol asignado al usuario, se mostrarán únicamente los botones correspondientes que le permitirán ingresar a las secciones habilitadas para su perfil.

---

## Diseño y Arquitectura de la Aplicación


### 🎨 Paleta de Colores  

La paleta fue seleccionada para transmitir **calidez, frescura y confianza**, valores clave en un restaurante:  

<div align="center" >
<img src="./paleta-de-colores-01.jpeg" alt="paleta-de-colores" width="300px">
</div>

Los colores seleccionados son:


- **Rojo (#E63946)**  
  **Razón:** estimula el apetito, genera urgencia y energía. El rojo es un clásico en gastronomía porque activa la sensación de hambre y atrae la atención. Ideal para botones de acción (reservar, pedir, confirmar).

- **Amarillo mostaza (#F4A261)**  
  **Razón:** transmite calidez, alegría y cercanía. Asociado a lo casero y artesanal, ideal para títulos, iconos o elementos secundarios.

- **Verde oliva (#6A994E)**  
  **Razón:** evoca frescura, naturalidad y salud. Perfecto para secciones con platos saludables o ensaladas.

- **Marrón cálido (#8D6E63)**  
  **Razón:** relacionado con lo orgánico, la tierra y lo acogedor. Aporta confianza y autenticidad, ideal para fondos o elementos rústicos.

- **Blanco cálido (#FAF9F6)**  
  **Razón:** equilibra la paleta, aporta limpieza y claridad. Mantiene la interfaz ordenada y evita saturación visual.

- **Negro elegante (#2C2C2C)**  
  **Razón:** aporta elegancia y profesionalismo, mantiene legibilidad en textos y títulos, y combina armónicamente con los tonos cálidos de la paleta del restaurante.

### ✒️ Tipografía
Tipografía principal: **Montserrat (Sans-Serif geométrica)**

Se eligió **Montserrat** porque combina claridad y legibilidad en pantallas móviles con un estilo moderno y profesional. Sus formas limpias transmiten confianza y organización, ideales para un restaurante donde se busca simplicidad y calidez en la presentación de los platos.

### ✏️ Diagrama de Clases (Sujeto a Cambios)


<div align="center" >
<img src="./diagrama-de-clase-03.png" alt="diagrama-de-clases" width="300px">
</div>


### 🖼️ Icono

<div align="center" >
<img src="./assets/icon-foreground.png" alt="icono-foreground" width="150px">
</div>

### 🖼️ Splash Screen

---

### ⚙ Qr

#### Qr de Ingreso


<div align="center" >
<img src="./qr_imagenes/ingreso/qr_ingreso.png" alt="icono-foreground" width="150px">
</div>

#### Qr de Mesas


##### Mesa 1


<div align="center" >
<img src="./qr_imagenes/mesa/mesa_1_qr.png" alt="icono-foreground" width="150px">
</div>

##### Mesa 2

<div align="center" >
<img src="./qr_imagenes/mesa/mesa_2_qr.png" alt="icono-foreground" width="150px">
</div>

##### Mesa 3

<div align="center" >
<img src="./qr_imagenes/mesa/mesa_3_qr.png" alt="icono-foreground" width="150px">
</div>

##### Mesa 4


<div align="center" >
<img src="./qr_imagenes/mesa/mesa_4_qr.png" alt="icono-foreground" width="150px">
</div>


##### Mesa 5


<div align="center" >
<img src="./qr_imagenes/mesa/mesa_5_qr.png" alt="icono-foreground" width="150px">
</div>


#### Qr de Propina

##### Exelente 


<div align="center" >
<img src="./qr_imagenes/propina/estado_de_satisfaccion_exelente_qr.png" alt="icono-foreground" width="150px">
</div>

##### Muy Bueno

<div align="center" >
<img src="./qr_imagenes/propina/estado_de_satisfaccion_muy_bueno_qr.png" alt="icono-foreground" width="150px">
</div>

##### Bueno

<div align="center" >
<img src="./qr_imagenes/propina/estado_de_satisfaccion_bueno_qr.png" alt="icono-foreground" width="150px">
</div>

##### Regular


<div align="center" >
<img src="./qr_imagenes/propina/estado_de_satisfaccion_regular_qr.png" alt="icono-foreground" width="150px">
</div>

##### Malo

<div align="center" >
<img src="./qr_imagenes/propina/estado_de_satisfaccion_malo_qr.png" alt="icono-foreground" width="150px">
</div>


---


## 📒 Notas Finales
- Las fechas de finalización son tentativas y pueden variar según el avance del proyecto.  
- La documentación se irá actualizando de forma continua en este archivo


Perfecto, podemos ajustar las tareas según lo hablado previamente, equilibrando la carga de trabajo y reflejando la dificultad de cada módulo. Quedaría así:

---
