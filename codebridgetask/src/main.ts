import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(),      // makes HttpClient available app-wide
    provideRouter(routes)     // registers your routes (optional if you register elsewhere)
  ]
}).catch(err => console.error(err));