import { Component, Output, EventEmitter, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';



interface SidebarLink {
  id: number;
  title: string;
  icon: string;
  url: string;
}



@Component({
  selector: 'app-side-bar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './SideBar.html',
  styleUrl: './SideBar.css'
})

export class SideBar  {
  
  sidebarLinks: SidebarLink[] = [
    { id: 1, title: 'Accueil', icon: 'fas fa-home', url: '/accueil' },
    { id: 2, title: 'clients', icon: 'fas fa-users', url: '/client' },
    { id: 3, title: 'fournisseurs', icon: 'fas fa-users', url: '/fournisseur' },
    { id: 4, title: 'TVA', icon: 'fas fa-percentage', url: '/tva' },
    { id: 5, title: 'Familles d\'Articles', icon: 'fas fa-boxes', url: '/famille-article' },
    { id: 6, title: 'Articles', icon: 'fas fa-box', url: '/article' },
    { id: 7, title: 'Factures', icon: 'fas fa-file-invoice', url: '/facture' },
  ]
  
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

  openCreateFacture() {
    this.router.navigate(['/facture/nouvelle']);
  }

// Event emitted when the sidebar toggle button is clicked
@Output() toggleSidebarEvent = new EventEmitter<void>();
  
// Method to emit the sidebar toggle event
toggleSidebar() {
  this.toggleSidebarEvent.emit();
}


  
}


