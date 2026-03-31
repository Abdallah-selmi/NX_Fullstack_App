import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

@Component({
  selector: 'app-accueil',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './Accueil.html',
  styleUrl: './Accueil.css'
})
export class Accueil {
  constructor(private router: Router) {}

  // Méthodes pour ouvrir directement les composants de création
  openCreateClient() {
    this.router.navigate(['/client'], { queryParams: { create: 'true' } });
  }

  openCreateFournisseur() {
    this.router.navigate(['/fournisseur'], { queryParams: { create: 'true' } });
  }

  openCreateArticle() {
    this.router.navigate(['/article'], { queryParams: { create: 'true' } });
  }

  openCreateFamille() {
    this.router.navigate(['/famille-article'], { queryParams: { create: 'true' } });
  }

  openCreateTva() {
    this.router.navigate(['/tva'], { queryParams: { create: 'true' } });
  }
}
