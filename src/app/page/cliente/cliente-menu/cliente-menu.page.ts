import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonCard, IonCardHeader, IonCardTitle, IonCardContent } from '@ionic/angular/standalone';
import { AuthService } from 'src/app/services/auth/auth.service';
import { Producto, Orden } from 'src/app/models';
import { ModalController } from '@ionic/angular';
import { ClientePrevisualizarOrdenPage } from '../cliente-previsualizar-orden/cliente-previsualizar-orden.page';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-cliente-menu',
  templateUrl: './cliente-menu.page.html',
  styleUrls: ['./cliente-menu.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class ClienteMenuPage implements OnInit {

  productos: Producto[] = [];
  order: Orden = {};

  constructor(private authService: AuthService, private ModalController: ModalController) { }

  async ngOnInit() {
    this.productos = await this.authService.getProductos();
  }

  public verFotos(producto: Producto) {

  }

  public agregarProducto(producto: Producto) {
    const id = String(producto.id);

    if (this.order[id]) {
      this.order[id] += 1;
    } else {
      this.order[id] = 1;
    }
  }

  get totalOrden(): number {
    return Object.entries(this.order).reduce((sum, [id, cantidad]) => {
      const producto = this.productos.find(p => String(p.id) === id);
      return producto ? sum + producto.precio * cantidad : sum;
    }, 0);
  }

  get cantidadTotal(): number {
    return Object.values(this.order).reduce((a, b) => a + b, 0);
  }

async verOrden() {
  const modal = await this.ModalController.create({
    component: ClientePrevisualizarOrdenPage,
    componentProps: {
      productos: this.productos,
      orden: this.order
    }
  });

  await modal.present();

  const { data } = await modal.onDidDismiss();

  if (data?.aceptado) {
    console.log('✅ Orden confirmada');
    this.order = {};
  } else {
    console.log('❌ Orden cancelada');
  }
}

}
