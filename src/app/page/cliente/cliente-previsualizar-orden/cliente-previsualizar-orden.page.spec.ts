import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ClientePrevisualizarOrdenPage } from './cliente-previsualizar-orden.page';

describe('ClientePrevisualizarOrdenPage', () => {
  let component: ClientePrevisualizarOrdenPage;
  let fixture: ComponentFixture<ClientePrevisualizarOrdenPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ClientePrevisualizarOrdenPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
