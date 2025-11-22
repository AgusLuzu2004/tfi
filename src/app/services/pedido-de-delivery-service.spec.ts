import { TestBed } from '@angular/core/testing';

import { PedidoDeDeliveryService } from './pedido-de-delivery-service';

describe('PedidoDeDeliveryService', () => {
  let service: PedidoDeDeliveryService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PedidoDeDeliveryService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
