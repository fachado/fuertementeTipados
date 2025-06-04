import { Routes } from '@angular/router';
import { LoginComponent } from './page/login/login.component';
import { HomePage } from './home/home.page';

export const routes: Routes = [
  { path: '', redirectTo: 'splash', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./page/login/login.component').then(m => m.LoginComponent),
  },
  {
    path: 'home',
    loadComponent: () =>
      import('./home/home.page').then(m => m.HomePage),
  },
  {
    path: 'splash',
    loadComponent: () => import('./page/splash/splash.page').then( m => m.SplashPage)
  },  {
    path: 'alta-cliente',
    loadComponent: () => import('./page/alta-cliente/alta-cliente.page').then( m => m.AltaClientePage)
  }


]
