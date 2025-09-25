import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { AuthService } from './services/auth.service';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, 
    RouterOutlet, 
    NavbarComponent
  ],
  template: `
    <app-navbar></app-navbar>
    <router-outlet></router-outlet>
  `,
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title = 'auth-frontend';
  private authService = inject(AuthService);

  ngOnInit(): void {
    // Manejar callback de Google OAuth2 al cargar la app
    this.authService.handleGoogleCallback();

    // Rehidratar usuario si ya existe sesión
    this.authService.loadCurrentUser();
  }
}
