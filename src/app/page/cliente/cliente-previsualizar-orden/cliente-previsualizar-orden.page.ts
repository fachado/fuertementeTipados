import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonItem, IonList, IonLabel, IonNote, IonButton } from '@ionic/angular/standalone';
import { ModalController } from '@ionic/angular';
import { Producto, Orden } from 'src/app/models';
import { Input } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-cliente-previsualizar-orden',
  templateUrl: './cliente-previsualizar-orden.page.html',
  styleUrls: ['./cliente-previsualizar-orden.page.scss'],
  standalone: true,
  imports: [IonButton, IonNote, IonLabel, IonList, IonItem, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule]
})

export class ClientePrevisualizarOrdenPage implements OnInit {
  @Input() productos: Producto[] = [];
  @Input() orden: Orden = {};

  constructor(private modalCtrl: ModalController, private router:Router) {}

  ngOnInit() {
    console.log('🧾 Orden recibida en modal:', this.orden);
    console.log('📦 Productos recibidos:', this.productos);
  }

get resumen(): { producto: Producto; cantidad: number }[] {
  if (!this.productos || !this.orden) return [];

  return Object.entries(this.orden)
    .map(([id, cantidad]) => {
      const producto = this.productos.find(p => String(p.id) === id);
      return producto ? { producto, cantidad } : undefined;
    })
    .filter((item): item is { producto: Producto; cantidad: number } => !!item);
}

get total(): number {
  return this.resumen.reduce(
    (suma, item) => suma + (item.producto?.precio ?? 0) * item.cantidad,
    0
  );
}

  aceptar() {
    this.modalCtrl.dismiss({ aceptado: true });
  }

  cancelar() {
    this.modalCtrl.dismiss({ aceptado: false });
  }
}
