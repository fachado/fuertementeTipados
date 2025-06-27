import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { AuthService } from 'src/app/services/auth/auth.service';
import { Pedido, ItemPedido, EstadoProducto } from 'src/app/models';
import { AppComponent } from 'src/app/app.component';

@Component({
  selector: 'app-pedidos-cocinero',
  templateUrl: './pedidos-cocinero.page.html',
  styleUrls: ['./pedidos-cocinero.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class PedidosCocineroPage implements OnInit {

  productosPendientes: any[] = [];
  isLoading = false;
  EstadoProducto = EstadoProducto; // <- Esto lo usás en el HTML

  constructor(private authService: AuthService) {}

  async ngOnInit() {
    await this.cargarProductosPendientes();
              console.log('Productos cocina:', this.productosPendientes); // 🔍 VERIFICA ESTO EN CONSOLA

  }

  async cargarProductosPendientes() {
    this.isLoading = true;

    try {
      this.productosPendientes = await this.authService.getProductosPendientesPorArea(1); // 1 = Cocina
          console.log('Productos cocina:', this.productosPendientes); // 🔍 VERIFICA ESTO EN CONSOLA

    } catch (error) {
      console.error('Error al cargar productos:', error);
    } finally {
      this.isLoading = false;
    }
  }

  async tomarProducto(item: any) {
    await this.authService.marcarProductoEnPreparacion(item.id);
    AppComponent.instance.toast.show('Producto tomado', 2000);
    this.cargarProductosPendientes();
  }

  async marcarComoListo(item: any) {
    await this.authService.marcarProductoListo(item.id);
    AppComponent.instance.toast.show('Producto listo para servir', 2000);
    this.cargarProductosPendientes();
  }
}
