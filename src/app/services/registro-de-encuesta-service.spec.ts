import { TestBed } from '@angular/core/testing';

import { RegistroDeEncuestaService } from './registro-de-encuesta-service';

describe('RegistroDeEncuestaService', () => {
  let service: RegistroDeEncuestaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RegistroDeEncuestaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
