import '@angular/compiler';
import 'zone.js';
import { bootstrapApplication } from '@angular/platform-browser';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { AppComponent, ApiCredentialsInterceptor, routes } from './angular-app';
import './angular.css';

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(withInterceptorsFromDi()),
    { provide: HTTP_INTERCEPTORS, useClass: ApiCredentialsInterceptor, multi: true },
    provideRouter(routes),
  ],
}).then(() => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((error) => {
      console.warn('LifeLink offline cache could not start', error);
    });
  }
}).catch((error) => console.error('LifeLink could not start', error));