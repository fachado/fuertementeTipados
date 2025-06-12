import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { VolverComponent } from './components/volver/volver.component';
import { Router } from '@angular/router';
import { filter } from 'rxjs';
import { NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet, VolverComponent,CommonModule],
})
export class AppComponent {

  showNavbar!: boolean;
  showLogOut!: boolean;

  constructor(private router: Router) { }

  ngOnInit(): void {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        const rutaActual = event.urlAfterRedirects;
        this.showNavbar = !(rutaActual === '/login' || rutaActual === '/splash' || rutaActual === '/home-supervisor' || rutaActual === '/alta-cliente'
          || rutaActual === '/home-maitre' || rutaActual === '/home-cliente'
        );
      });
  }
  
}
