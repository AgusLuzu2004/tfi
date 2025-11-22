import { TestBed } from '@angular/core/testing';

import { CamaraCordova } from './camara-cordova';

describe('CamaraCordova', () => {
  let service: CamaraCordova;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CamaraCordova);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
