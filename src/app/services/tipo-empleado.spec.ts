import { TestBed } from '@angular/core/testing';

import { TipoEmpleado } from './tipo-empleado';

describe('TipoEmpleado', () => {
  let service: TipoEmpleado;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TipoEmpleado);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
