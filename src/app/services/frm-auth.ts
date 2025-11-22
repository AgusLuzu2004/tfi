import { Injectable } from '@angular/core';
import { AbstractControl, FormControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

@Injectable({
  providedIn: 'root'
})
export class FrmAuthService {

  tipoEmpleado = new FormControl('', [Validators.required]);
  email = new FormControl('', [Validators.required, Validators.email]);
  clave = new FormControl('', [Validators.required, Validators.minLength(6)]);
  dni = new FormControl('', [Validators.required, Validators.minLength(8), Validators.maxLength(8),Validators.pattern('^[0-9]+$')]);
  fotoUrl = new FormControl('', [Validators.required]);
  cuil = new FormControl('', [
    Validators.required,
    Validators.minLength(11),
    Validators.minLength(11), // el CUIL completo con guiones suele ser 11 caracteres: 20-12345678-9
    Validators.pattern('^[0-9]+$')
  ]);
  nombreProducto = new FormControl('', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]);
  descripcionProducto = new FormControl('', [Validators.required, Validators.minLength(10), 
    Validators.maxLength(500)]);
  tiempo: FormControl = new FormControl('', [Validators.required, Validators.pattern('^[0-9]+$')]);
  precio: FormControl = new FormControl('', [Validators.required, Validators.pattern('^[0-9]+(\.[0-9]{1,2})?$')]);
  nombre:any = new FormControl('', [Validators.required, Validators.minLength(3), 
    Validators.maxLength(50), 
    Validators.pattern("^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]+$")]);;
  apellido: any = new FormControl('', [Validators.required, Validators.minLength(3), 
    Validators.maxLength(50), Validators.pattern("^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]+$")]);;

    repetirClave = new FormControl('', [Validators.required, Validators.minLength(6)]);


  constructor() 
  { 

  }

  static VerificarQueSeanIguales(controlName: string, matchingControlName: string): ValidatorFn {
    return (formGroup: AbstractControl): ValidationErrors | null => {
      const control = formGroup.get(controlName);
      const matchingControl = formGroup.get(matchingControlName);

      if (!control || !matchingControl) {
        return null; // Si alguno no existe, no validamos
      }

      if (control.value !== matchingControl.value) {
        matchingControl.setErrors({ valoresNoCoinciden: true });
        return { valoresNoCoinciden: true };
      } else {
        matchingControl.setErrors(null);
      }

      return null;
    };
  }


  get emailTxt(): string|null {
    return this.email.value;
  }
  get claveTxt(): string|null {
    return this.clave.value;
  }

  get mensajeDeErrorEmail():string|undefined
  {
    let mensaje:string|undefined;
    
    if(this.email.errors)
    {
      mensaje = this.email.errors['required']? '¡Oops! Necesitamos que ingreses un email' : 
      this.email.errors['email'] ? 'Parece que ese email no es válido' : '';
    }


    return mensaje;
  }

  get mensajeDeErrorClave():string|undefined
  {
    let mensaje:string|undefined;
    
    if(this.clave.errors)
    {
      
       mensaje = this.clave.errors['required']? 'Necesitamos que ingreses una clave' : 
       this.clave.errors['minlength'] ? 'Su clave debe tener al menos 6 caracteres para desbloquear el acceso' : '';
    }


    return mensaje;
  }

  get mensajeDeErrorTipoEmpleado(): string | undefined {
    
    if (this.tipoEmpleado.errors) {
      return this.tipoEmpleado.errors['required']
        ? 'Por favor, selecciona un tipo de empleado'
        : '';
    }
    return undefined;
  }

  get mensajeDeErrorNombreCompleto(): string | undefined {
    if (this.nombre.errors) {
      return this.nombre.errors['required']
        ? 'El nombre es obligatorio'
        : this.nombre.errors['minlength']
        ? 'El nombre debe tener al menos 3 caracteres'
        : this.nombre.errors['maxlength']
        ? 'El nombre no puede superar los 50 caracteres'
        : this.nombre.errors['pattern']
        ? 'El nombre solo puede contener letras y espacios'
        : '';
    }
    return undefined;
  }

  get mensajeDeErrorApellido(): string | undefined {
    if (this.apellido.errors) {
      return this.apellido.errors['required']
        ? 'El apellido es obligatorio'
        : this.apellido.errors['minlength']
        ? 'El apellido debe tener al menos 3 caracteres'
        : this.apellido.errors['maxlength']
        ? 'El apellido no puede superar los 50 caracteres'
        : this.apellido.errors['pattern']
        ? 'El apellido solo puede contener letras y espacios'
        : '';
    }
    return undefined;
  }

  get mensajeDeErrorDni(): string | undefined {
    if (this.dni.errors) {
      return this.dni.errors['required']
        ? 'El DNI es obligatorio'
        : this.dni.errors['minlength'] || this.dni.errors['maxlength']
        ? 'El DNI debe tener exactamente 8 dígitos'
        : this.dni.errors['pattern']
        ? 'El DNI solo puede contener números'
        :'';
    }
    return undefined;
  }

  get mensajeDeErrorFotoUrl(): string | undefined {
    if (this.fotoUrl.errors) {
      return this.fotoUrl.errors['required']
        ? 'Debes subir una foto'
        : '';
    }
    return undefined;
  }
  get mensajeDeErrorCuil(): string | undefined {
    if (this.cuil.errors) {
      if (this.cuil.errors['required']) {
        return 'El CUIL es obligatorio';
      }
      if (this.cuil.errors['minlength'] || this.cuil.errors['maxlength']) {
        return 'El CUIL debe tener minimo 11 caracteres';
      }
      if (this.cuil.errors['pattern']) {
        return 'El CUIL solo puede contener números ';
      }
    }
    return undefined;
  }

  get mensajeDeErrorNombreProducto(): string | undefined {
    if (this.nombreProducto.errors) {
      return this.nombreProducto.errors['required']
        ? 'El nombre del producto es obligatorio'
        : this.nombreProducto.errors['minlength']
        ? 'El nombre debe tener al menos 3 caracteres'
        : this.nombreProducto.errors['maxlength']
        ? 'El nombre no puede superar los 50 caracteres'
        : '';
    }
    return undefined;
  }

  get mensajeDeErrorDescripcionProducto(): string | undefined {
    if (this.descripcionProducto.errors) {
      return this.descripcionProducto.errors['required']
        ? 'La descripción es obligatoria'
        : this.descripcionProducto.errors['minlength']
        ? 'La descripción debe tener al menos 10 caracteres'
        : this.descripcionProducto.errors['maxlength']
        ? 'La descripción no puede superar los 500 caracteres'
        : '';
    }
    return undefined;
  }

  get mensajeDeErrorTiempo(): string | undefined {
    if (this.tiempo.errors) {
      return this.tiempo.errors['required']
        ? 'El tiempo es obligatorio'
        : this.tiempo.errors['pattern']
        ? 'El tiempo debe ser un número válido'
        : '';
    }
    return undefined;
  }

  get mensajeDeErrorPrecio(): string | undefined {
    if (this.precio.errors) {
      return this.precio.errors['required']
        ? 'El precio es obligatorio'
        : this.precio.errors['pattern']
        ? 'El precio debe ser un número válido (ej: 100 o 100.50)'
        : '';
    }
    return undefined;
  }

  get mensajeDeErrorRepetirClave(): string | undefined {
    if (this.repetirClave.errors) {
      return this.repetirClave.errors['valoresNoCoinciden']
        ? 'Las claves no coinciden'
        : '';
    }
    return undefined;
  }



  
}
