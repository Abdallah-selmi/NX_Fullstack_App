import { Component, OnDestroy, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from '../Global_Style/Header/Header';
  import { SideBar } from '../Global_Style/SideBar/SideBar';
  import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';



@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, SideBar, FormsModule, RouterModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnDestroy {
  protected title = 'MagAdmin';
  sidebarOpen = true;
  private destroy$ = new Subject<void>(); //subject pour nettoyer l'abonnement
  private router = inject(Router);

  constructor() {
    // Injecte le service Angular Router dans le composant pour écouter les changements d'URL
  
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd),
        // On filtre les événements du routeur pour ne garder que ceux de type NavigationEnd,
        // c'est-à-dire quand la navigation est complètement terminée
  
        map(() => this.router.url),
        // Une fois la navigation terminée, on récupère l'URL actuelle
  
        takeUntil(this.destroy$)
        // On utilise takeUntil pour gérer automatiquement l'arrêt de l'abonnement
        // quand le composant est détruit (bonne pratique pour éviter les fuites mémoire)
      )
      .subscribe(url => {
        const isAccueil = url === '/' || url === '/accueil';
        // On vérifie si l'URL actuelle correspond à la page d'accueil
        // ou est exactement "/accueil"
  
        // Fermer la sidebar pour l'accueil, l'ouvrir pour les autres pages
        this.sidebarOpen = !isAccueil;
        
        console.log('URL actuelle:', url, 'Sidebar ouverte:', this.sidebarOpen, 'Est accueil:', isAccueil);
      });
  }
  
  ngOnDestroy() {
    this.destroy$.next();
    // On déclenche le signal pour arrêter les abonnements
  
    this.destroy$.complete();
    // On complète le Subject pour nettoyer proprement
  }
  

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
    console.log('Toggle sidebar - Nouvel état:', this.sidebarOpen);
  }
}

