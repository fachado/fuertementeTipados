import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonSpinner } from '@ionic/angular/standalone';
import { ItemPedido, Pedido } from 'src/app/models';
import { AuthService } from 'src/app/services/auth/auth.service';
import { AppComponent } from 'src/app/app.component';

@Component({
  selector: 'app-pedidos-pendientes-mozo',
  templateUrl: './pedidos-pendientes-mozo.page.html',
  styleUrls: ['./pedidos-pendientes-mozo.page.scss'],
  standalone: true,
  imports: [IonSpinner, IonButton, IonCardContent, IonCardTitle, IonCard, IonCardHeader, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule]
})
export class PedidosPendientesMozoPage implements OnInit {
  pedidosPendientes: Pedido[] = [];
  isLoading = false;

  // Cambié la clave a string
  pedidoMetrics: { [pedidoId: number]: { tiempoMaximo: number; cantidadTotal: number } | undefined } = {};

  constructor(private authService: AuthService) { }

  async ngOnInit() {
    await this.init();
  }

async init() {
  this.isLoading = true;

  try {
    setTimeout(async () => {
      this.pedidosPendientes = await this.authService.getPedidosPendientes();

      for (const pedido of this.pedidosPendientes) {
        const productos: ItemPedido[] = await this.authService.getProductosDePedido(pedido.id);

        const cantidadTotal = productos.reduce(
          (acc, item) => acc + (item.cantidad ?? 0),
          0
        );

        const tiempoMaximo = productos.reduce(
          (max, item) =>
            Math.max(max, item.producto?.tiempoEstimadoDePreparacion ?? 0),
          0
        );

        this.pedidoMetrics[pedido.id] = {
          cantidadTotal,
          tiempoMaximo,
        };
      }

      // ✅ Spinner OFF after everything finishes
      this.isLoading = false;
    }, 2000);

  } catch (error) {
    console.error('Error al inicializar:', error);
    this.isLoading = false; // in case of immediate error
  }
}

  getCantidadTotal(pedidoId: number): number {
    return this.pedidoMetrics[pedidoId]?.cantidadTotal ?? 0;
  }

  getTiempoMaximo(pedidoId: number): number {
    return this.pedidoMetrics[pedidoId]?.tiempoMaximo ?? 0;
  }

  aceptarPedido(pedido: Pedido) {
    this.authService.aceptarPedidoMozo(pedido);
    this.init();
    AppComponent.instance.toast.show('Pedido tomado');
  }

  rechazarPedido(pedido: Pedido) {
    this.authService.rechazarPedidoMozo(pedido);
    this.init();
    AppComponent.instance.toast.show('Pedido rechazado');
  }
}
