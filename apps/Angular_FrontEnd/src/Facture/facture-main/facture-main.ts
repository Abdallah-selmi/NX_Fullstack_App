import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-facture-main',
  imports: [CommonModule],
  templateUrl: './facture-main.html',
  styleUrl: './facture-main.css',
})
export class FactureMainComponent {
  constructor(private router: Router) {}

  navigateToNouvelleFacture() {
    this.router.navigate(['/facture/nouvelle']);
  }

  navigateToFacturesEnregistrees() {
    this.router.navigate(['/facture/enregistrees']);
  }
} 