import { TestBed } from '@angular/core/testing';

import { ListadoEmpleadoService } from './listado-empleado-service';

describe('ListadoEmpleadoService', () => {
  let service: ListadoEmpleadoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ListadoEmpleadoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
