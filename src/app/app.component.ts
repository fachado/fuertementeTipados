import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { VolverComponent } from './components/volver/volver.component';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet, VolverComponent],
})
export class AppComponent {
  constructor() {}
}
