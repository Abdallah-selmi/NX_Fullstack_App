import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { FactureService } from '../../app/services/facture.service';
import { IFacture, StatutFacture } from '@mag-admin-fullstack-app/shared-models';

@Component({
  selector: 'app-facture-ergt',
  imports: [CommonModule, FormsModule],
  templateUrl: './facture-ergt.html',
  styleUrl: './facture-ergt.css',
})
export class FactureErgtComponent implements OnInit {
  factures: IFacture[] = [];
  filteredFactures: IFacture[] = [];
  isLoading = false;
  searchTerm = '';
  selectedStatus = 'all';
  selectedPeriod = 'all';
  
  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  totalPages = 1;

  private router = inject(Router);
  private factureService = inject(FactureService);

  ngOnInit() {
    this.loadFactures();
  }

  private loadFactures() {
    this.isLoading = true;
    
    this.factureService.getFactures().subscribe({
      next: (response) => {
        this.factures = response.data || [];
        this.filteredFactures = [...this.factures];
        this.calculatePagination();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des factures:', error);
        this.isLoading = false;
        // Charger des données de démonstration en cas d'erreur
        this.loadDemoData();
      }
    });
  }

  private loadDemoData() {
    this.factures = [
      {
        id: '1',
        numero: 'FAC-2024-001',
        date: new Date('2024-01-15'),
        typeDestinataire: 'client',
        destinataireId: '1',
        destinataireNom: 'Entreprise ABC',
        adresse: '123 Rue de la Paix',
        matriculeFiscal: 'MF123456',
        registreCommerce: 'RC789012',
        lignesFacture: [],
        sousTotalHT: 1500.00,
        totalRemise: 0,
        totalHT: 1500.00,
        totalTVA: 285.00,
        timbreFiscal: 1,
        totalTTC: 1786.00,
        observations: '',
        status: StatutFacture.ENREGISTREE,
        dateCreation: new Date('2024-01-15'),
        dateModification: new Date('2024-01-15')
      },
      {
        id: '2',
        numero: 'FAC-2024-002',
        date: new Date('2024-01-20'),
        typeDestinataire: 'client',
        destinataireId: '2',
        destinataireNom: 'Société XYZ',
        adresse: '456 Avenue des Champs',
        matriculeFiscal: 'MF654321',
        registreCommerce: 'RC345678',
        lignesFacture: [],
        sousTotalHT: 2300.50,
        totalRemise: 100.00,
        totalHT: 2200.50,
        totalTVA: 418.10,
        timbreFiscal: 1,
        totalTTC: 2619.60,
        observations: '',
        status: StatutFacture.EN_ATTENTE,
        dateCreation: new Date('2024-01-20'),
        dateModification: new Date('2024-01-20')
      },
      {
        id: '3',
        numero: 'FAC-2024-003',
        date: new Date('2024-01-25'),
        typeDestinataire: 'fournisseur',
        destinataireId: '3',
        destinataireNom: 'Fournisseur Tech',
        adresse: '789 Boulevard de l\'Innovation',
        matriculeFiscal: 'MF987654',
        registreCommerce: 'RC111222',
        lignesFacture: [],
        sousTotalHT: 3200.00,
        totalRemise: 0,
        totalHT: 3200.00,
        totalTVA: 608.00,
        timbreFiscal: 1,
        totalTTC: 3809.00,
        observations: 'Facture pour services informatiques',
        status: StatutFacture.PAYEE,
        dateCreation: new Date('2024-01-25'),
        dateModification: new Date('2024-01-25')
      }
    ];
    this.filteredFactures = [...this.factures];
    this.calculatePagination();
  }

  onSearch() {
    this.filterFactures();
  }

  onStatusChange() {
    this.filterFactures();
  }

  onPeriodChange() {
    this.filterFactures();
  }

  private filterFactures() {
    let filtered = [...this.factures];

    // Filtre par recherche
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(facture =>
        facture.numero.toLowerCase().includes(term) ||
        facture.destinataireNom?.toLowerCase().includes(term) ||
        facture.adresse?.toLowerCase().includes(term)
      );
    }

    // Filtre par statut
    if (this.selectedStatus !== 'all') {
      filtered = filtered.filter(facture => facture.status === this.selectedStatus);
    }

    // Filtre par période
    if (this.selectedPeriod !== 'all') {
      const now = new Date();
      let startDate: Date;

      switch (this.selectedPeriod) {
        case 'today':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case 'week':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'month':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case 'year':
          startDate = new Date(now.getFullYear(), 0, 1);
          break;
        default:
          startDate = new Date(0);
      }

      filtered = filtered.filter(facture => {
        const factureDate = new Date(facture.date);
        return factureDate >= startDate && factureDate <= now;
      });
    }

    this.filteredFactures = filtered;
    this.currentPage = 1;
    this.calculatePagination();
  }

  private calculatePagination() {
    this.totalPages = Math.ceil(this.filteredFactures.length / this.itemsPerPage);
  }

  get paginatedFactures() {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredFactures.slice(start, end);
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case StatutFacture.ENREGISTREE:
        return 'status-enregistree';
      case StatutFacture.EN_ATTENTE:
        return 'status-en-attente';
      case StatutFacture.PAYEE:
        return 'status-payee';
      case StatutFacture.ANNULEE:
        return 'status-annulee';
      default:
        return 'status-default';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case StatutFacture.ENREGISTREE:
        return 'Enregistrée';
      case StatutFacture.EN_ATTENTE:
        return 'En attente';
      case StatutFacture.PAYEE:
        return 'Payée';
      case StatutFacture.ANNULEE:
        return 'Annulée';
      default:
        return 'Inconnu';
    }
  }

  getTypeClass(type: string): string {
    return type === 'client' ? 'type-client' : 'type-fournisseur';
  }

  imprimerFacture(facture: IFacture) {
    console.log('Impression de la facture:', facture.numero);
    console.log('Génération PDF locale (API backend non configurée)');
    
    // Essayer d'abord la génération PDF locale directement
    // car l'API backend n'est pas encore configurée
    this.genererPDFLocal(facture);
    
    /* 
    // Code pour l'API backend (à décommenter quand l'API sera disponible)
    try {
      this.factureService.exportToPdf(facture.id || facture._id || '').subscribe({
        next: (response) => {
          if (response.success && response.data?.url) {
            console.log('PDF généré via API:', response.data.url);
            window.open(response.data.url, '_blank');
          } else {
            console.log('Fallback vers génération PDF locale');
            this.genererPDFLocal(facture);
          }
        },
        error: (error) => {
          console.error('Erreur lors de l\'export PDF via API:', error);
          console.log('Fallback vers génération PDF locale');
          this.genererPDFLocal(facture);
        }
      });
    } catch (error) {
      console.error('Erreur lors de l\'impression:', error);
      this.genererPDFLocal(facture);
    }
    */
  }

  visualiserPDF(facture: IFacture) {
    console.log('Visualisation PDF de la facture:', facture.numero);
    console.log('Génération PDF locale (API backend non configurée)');
    
    // Essayer d'abord la génération PDF locale directement
    // car l'API backend n'est pas encore configurée
    this.genererPDFLocalPourVisualisation(facture);
    
    /* 
    // Code pour l'API backend (à décommenter quand l'API sera disponible)
    try {
      this.factureService.exportToPdf(facture.id || facture._id || '').subscribe({
        next: (response) => {
          if (response.success && response.data?.url) {
            console.log('PDF généré via API:', response.data.url);
            window.open(response.data.url, '_blank');
          } else {
            console.log('Fallback vers génération PDF locale');
            this.genererPDFLocalPourVisualisation(facture);
          }
        },
        error: (error) => {
          console.error('Erreur lors de l\'export PDF via API:', error);
          console.log('Fallback vers génération PDF locale');
          this.genererPDFLocalPourVisualisation(facture);
        }
      });
    } catch (error) {
      console.error('Erreur lors de la visualisation PDF:', error);
      this.genererPDFLocalPourVisualisation(facture);
    }
    */
  }

  private async genererPDFLocal(facture: IFacture) {
    try {
      // Charger jsPDF dynamiquement
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF();
      
      // Configuration de la page
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - 2 * margin;
      let yPosition = margin;

      // Couleurs
      const primaryColor = [0, 123, 255] as [number, number, number]; // Bleu
      const successColor = [40, 167, 69] as [number, number, number]; // Vert
      const warningColor = [255, 193, 7] as [number, number, number]; // Jaune
      const dangerColor = [220, 53, 69] as [number, number, number]; // Rouge

      // En-tête du magasin
      pdf.setFontSize(24);
      pdf.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.text('MAGADMIN', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 10;

      pdf.setFontSize(12);
      pdf.setTextColor(100, 100, 100);
      pdf.text('Gestion Administrative & Commerciale', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 20;

      // Informations du magasin
      pdf.setFontSize(10);
      pdf.setTextColor(100, 100, 100);
      const magasinInfo = [
        '📍 123 Rue du Commerce, Tunis 1000',
        '📧 contact@magadmin.tn',
        '📞 +216 71 234 567',
        '🏢 Matricule: 12345678/A/M/000'
      ];

      magasinInfo.forEach(info => {
        pdf.text(info, margin, yPosition);
        yPosition += 6;
      });

      yPosition += 10;

      // Titre de la facture
      pdf.setFontSize(18);
      pdf.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.text('FACTURE', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 15;

      // Informations de la facture
      pdf.setFontSize(12);
      pdf.setTextColor(100, 100, 100);
      
      const factureInfo = [
        `Numéro: ${facture.numero}`,
        `Date: ${new Date(facture.date).toLocaleDateString('fr-FR')}`,
        `Statut: ${this.getStatusText(facture.status)}`,
        `Type: ${facture.typeDestinataire === 'client' ? 'Client' : 'Fournisseur'}`
      ];

      factureInfo.forEach(info => {
        pdf.text(info, margin, yPosition);
        yPosition += 8;
      });

      yPosition += 10;

      // Informations du destinataire
      pdf.setFontSize(14);
      pdf.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.text('📋 Informations du Destinataire', margin, yPosition);
      yPosition += 10;

      pdf.setFontSize(11);
      pdf.setTextColor(100, 100, 100);
      
      const destinataireInfo = [
        `Nom: ${facture.destinataireNom}`,
        `Adresse: ${facture.adresse || 'Non spécifiée'}`,
        `Matricule Fiscal: ${facture.matriculeFiscal || 'Non spécifié'}`,
        `Registre Commerce: ${facture.registreCommerce || 'Non spécifié'}`
      ];

      destinataireInfo.forEach(info => {
        pdf.text(info, margin, yPosition);
        yPosition += 8;
      });

      yPosition += 15;

      // Lignes de facture (si disponibles)
      if (facture.lignesFacture && facture.lignesFacture.length > 0) {
        pdf.setFontSize(14);
        pdf.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        pdf.text('📦 Articles', margin, yPosition);
        yPosition += 10;

        // En-tête du tableau
        pdf.setFontSize(10);
        pdf.setTextColor(100, 100, 100);
        pdf.text('Désignation', margin, yPosition);
        pdf.text('Qté', margin + 60, yPosition);
        pdf.text('Prix U.', margin + 80, yPosition);
        pdf.text('Remise', margin + 120, yPosition);
        pdf.text('Total', margin + 150, yPosition);
        yPosition += 8;

        // Lignes d'articles
        facture.lignesFacture.forEach(ligne => {
          if (yPosition > pageHeight - 60) {
            pdf.addPage();
            yPosition = margin;
          }

          pdf.setFontSize(9);
          pdf.text(ligne.designation || '', margin, yPosition);
          pdf.text(ligne.quantite?.toString() || '0', margin + 60, yPosition);
          pdf.text(`${ligne.prixUnitaire?.toFixed(2) || '0.00'} €`, margin + 80, yPosition);
          pdf.text(`${ligne.remise?.toFixed(2) || '0.00'} €`, margin + 120, yPosition);
          pdf.text(`${ligne.prixTotal?.toFixed(2) || '0.00'} €`, margin + 150, yPosition);
          yPosition += 6;
        });

        yPosition += 10;
      }

      // Résumé des totaux
      pdf.setFontSize(14);
      pdf.setTextColor(successColor[0], successColor[1], successColor[2]);
      pdf.text('💰 Résumé des Totaux', margin, yPosition);
      yPosition += 10;

      pdf.setFontSize(11);
      pdf.setTextColor(100, 100, 100);

      const totaux = [
        { label: 'Sous-total HT:', value: `${facture.sousTotalHT.toFixed(2)} €` },
        { label: 'Remise:', value: `-${facture.totalRemise.toFixed(2)} €` },
        { label: 'Total HT:', value: `${facture.totalHT.toFixed(2)} €` },
        { label: 'TVA:', value: `+${facture.totalTVA.toFixed(2)} €` },
        { label: 'Timbre fiscal:', value: `+${facture.timbreFiscal.toFixed(2)} €` }
      ];

      totaux.forEach(total => {
        pdf.text(total.label, margin, yPosition);
        pdf.text(total.value, margin + 100, yPosition, { align: 'right' });
        yPosition += 8;
      });

      // Ligne de séparation
      yPosition += 5;
      pdf.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 10;

      // Total final
      pdf.setFontSize(16);
      pdf.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.setFont(undefined, 'bold');
      pdf.text(`Total TTC: ${facture.totalTTC.toFixed(2)} €`, margin, yPosition);
      yPosition += 15;

      // Observations
      if (facture.observations) {
        pdf.setFontSize(12);
        pdf.setTextColor(warningColor[0], warningColor[1], warningColor[2]);
        pdf.text('📝 Observations', margin, yPosition);
        yPosition += 8;

        pdf.setFontSize(10);
        pdf.setTextColor(133, 100, 4);
        pdf.text(facture.observations, margin, yPosition);
        yPosition += 15;
      }

      // Message de fin
      const messageFinal = facture.typeDestinataire === 'client' 
        ? 'Merci pour votre confiance !' 
        : 'Merci pour vos services !';

      pdf.setFontSize(14);
      pdf.setTextColor(successColor[0], successColor[1], successColor[2]);
      pdf.text(messageFinal, pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 20;

      // Pied de page
      pdf.setFontSize(8);
      pdf.setTextColor(100, 100, 100);
      pdf.text('MAGADMIN - Gestion Administrative & Commerciale', pageWidth / 2, pageHeight - 30, { align: 'center' });
      pdf.text('123 Rue du Commerce, Tunis 1000 | Tél: +216 71 234 567 | Email: contact@magadmin.tn', pageWidth / 2, pageHeight - 25, { align: 'center' });
      pdf.text(`Facture générée automatiquement le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, pageWidth / 2, pageHeight - 20, { align: 'center' });

      // Sauvegarder le PDF
      const fileName = `Facture_${facture.numero}_${new Date(facture.date).toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);

      console.log('PDF généré avec succès:', fileName);
      
      // Afficher un message de succès à l'utilisateur
      alert(`PDF généré avec succès !\nFichier: ${fileName}\n\nLe fichier a été téléchargé dans votre dossier de téléchargements.`);

    } catch (error) {
      console.error('Erreur lors de la génération PDF:', error);
      alert('Erreur lors de la génération du PDF. Tentative d\'impression HTML...');
      // Fallback vers l'impression HTML
      this.genererContenuImpression(facture);
    }
  }

  private async genererPDFLocalPourVisualisation(facture: IFacture) {
    try {
      // Charger jsPDF dynamiquement
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF();
      
      // Configuration de la page
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - 2 * margin;
      let yPosition = margin;

      // Couleurs
      const primaryColor = [0, 123, 255] as [number, number, number]; // Bleu
      const successColor = [40, 167, 69] as [number, number, number]; // Vert
      const warningColor = [255, 193, 7] as [number, number, number]; // Jaune
      const dangerColor = [220, 53, 69] as [number, number, number]; // Rouge

      // En-tête du magasin
      pdf.setFontSize(24);
      pdf.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.text('MAGADMIN', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 10;

      pdf.setFontSize(12);
      pdf.setTextColor(100, 100, 100);
      pdf.text('Gestion Administrative & Commerciale', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 20;

      // Informations du magasin
      pdf.setFontSize(10);
      pdf.setTextColor(100, 100, 100);
      const magasinInfo = [
        '📍 123 Rue du Commerce, Tunis 1000',
        '📧 contact@magadmin.tn',
        '📞 +216 71 234 567',
        '🏢 Matricule: 12345678/A/M/000'
      ];

      magasinInfo.forEach(info => {
        pdf.text(info, margin, yPosition);
        yPosition += 6;
      });

      yPosition += 10;

      // Titre de la facture
      pdf.setFontSize(18);
      pdf.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.text('FACTURE', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 15;

      // Informations de la facture
      pdf.setFontSize(12);
      pdf.setTextColor(100, 100, 100);
      
      const factureInfo = [
        `Numéro: ${facture.numero}`,
        `Date: ${new Date(facture.date).toLocaleDateString('fr-FR')}`,
        `Statut: ${this.getStatusText(facture.status)}`,
        `Type: ${facture.typeDestinataire === 'client' ? 'Client' : 'Fournisseur'}`
      ];

      factureInfo.forEach(info => {
        pdf.text(info, margin, yPosition);
        yPosition += 8;
      });

      yPosition += 10;

      // Informations du destinataire
      pdf.setFontSize(14);
      pdf.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.text('📋 Informations du Destinataire', margin, yPosition);
      yPosition += 10;

      pdf.setFontSize(11);
      pdf.setTextColor(100, 100, 100);
      
      const destinataireInfo = [
        `Nom: ${facture.destinataireNom}`,
        `Adresse: ${facture.adresse || 'Non spécifiée'}`,
        `Matricule Fiscal: ${facture.matriculeFiscal || 'Non spécifié'}`,
        `Registre Commerce: ${facture.registreCommerce || 'Non spécifié'}`
      ];

      destinataireInfo.forEach(info => {
        pdf.text(info, margin, yPosition);
        yPosition += 8;
      });

      yPosition += 15;

      // Lignes de facture (si disponibles)
      if (facture.lignesFacture && facture.lignesFacture.length > 0) {
        pdf.setFontSize(14);
        pdf.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        pdf.text('📦 Articles', margin, yPosition);
        yPosition += 10;

        // En-tête du tableau
        pdf.setFontSize(10);
        pdf.setTextColor(100, 100, 100);
        pdf.text('Désignation', margin, yPosition);
        pdf.text('Qté', margin + 60, yPosition);
        pdf.text('Prix U.', margin + 80, yPosition);
        pdf.text('Remise', margin + 120, yPosition);
        pdf.text('Total', margin + 150, yPosition);
        yPosition += 8;

        // Lignes d'articles
        facture.lignesFacture.forEach(ligne => {
          if (yPosition > pageHeight - 60) {
            pdf.addPage();
            yPosition = margin;
          }

          pdf.setFontSize(9);
          pdf.text(ligne.designation || '', margin, yPosition);
          pdf.text(ligne.quantite?.toString() || '0', margin + 60, yPosition);
          pdf.text(`${ligne.prixUnitaire?.toFixed(2) || '0.00'} €`, margin + 80, yPosition);
          pdf.text(`${ligne.remise?.toFixed(2) || '0.00'} €`, margin + 120, yPosition);
          pdf.text(`${ligne.prixTotal?.toFixed(2) || '0.00'} €`, margin + 150, yPosition);
          yPosition += 6;
        });

        yPosition += 10;
      }

      // Résumé des totaux
      pdf.setFontSize(14);
      pdf.setTextColor(successColor[0], successColor[1], successColor[2]);
      pdf.text('💰 Résumé des Totaux', margin, yPosition);
      yPosition += 10;

      pdf.setFontSize(11);
      pdf.setTextColor(100, 100, 100);

      const totaux = [
        { label: 'Sous-total HT:', value: `${facture.sousTotalHT.toFixed(2)} €` },
        { label: 'Remise:', value: `-${facture.totalRemise.toFixed(2)} €` },
        { label: 'Total HT:', value: `${facture.totalHT.toFixed(2)} €` },
        { label: 'TVA:', value: `+${facture.totalTVA.toFixed(2)} €` },
        { label: 'Timbre fiscal:', value: `+${facture.timbreFiscal.toFixed(2)} €` }
      ];

      totaux.forEach(total => {
        pdf.text(total.label, margin, yPosition);
        pdf.text(total.value, margin + 100, yPosition, { align: 'right' });
        yPosition += 8;
      });

      // Ligne de séparation
      yPosition += 5;
      pdf.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 10;

      // Total final
      pdf.setFontSize(16);
      pdf.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.setFont(undefined, 'bold');
      pdf.text(`Total TTC: ${facture.totalTTC.toFixed(2)} €`, margin, yPosition);
      yPosition += 15;

      // Observations
      if (facture.observations) {
        pdf.setFontSize(12);
        pdf.setTextColor(warningColor[0], warningColor[1], warningColor[2]);
        pdf.text('📝 Observations', margin, yPosition);
        yPosition += 8;

        pdf.setFontSize(10);
        pdf.setTextColor(133, 100, 4);
        pdf.text(facture.observations, margin, yPosition);
        yPosition += 15;
      }

      // Message de fin
      const messageFinal = facture.typeDestinataire === 'client' 
        ? 'Merci pour votre confiance !' 
        : 'Merci pour vos services !';

      pdf.setFontSize(14);
      pdf.setTextColor(successColor[0], successColor[1], successColor[2]);
      pdf.text(messageFinal, pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 20;

      // Pied de page
      pdf.setFontSize(8);
      pdf.setTextColor(100, 100, 100);
      pdf.text('MAGADMIN - Gestion Administrative & Commerciale', pageWidth / 2, pageHeight - 30, { align: 'center' });
      pdf.text('123 Rue du Commerce, Tunis 1000 | Tél: +216 71 234 567 | Email: contact@magadmin.tn', pageWidth / 2, pageHeight - 25, { align: 'center' });
      pdf.text(`Facture générée automatiquement le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, pageWidth / 2, pageHeight - 20, { align: 'center' });

      // Convertir le PDF en base64 et l'afficher dans une nouvelle fenêtre
      const pdfData = pdf.output('datauristring');
      const newWindow = window.open('', '_blank', 'width=800,height=600');
      if (newWindow) {
        newWindow.document.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>Facture ${facture.numero}</title>
            <style>
              body { margin: 0; padding: 0; background: #f0f0f0; }
              .pdf-container { width: 100%; height: 100vh; }
              iframe { width: 100%; height: 100%; border: none; }
            </style>
          </head>
          <body>
            <div class="pdf-container">
              <iframe src="${pdfData}" type="application/pdf"></iframe>
            </div>
          </body>
          </html>
        `);
        newWindow.document.close();
      }

      console.log('PDF généré et affiché avec succès');
      
      // Afficher un message de succès à l'utilisateur
      setTimeout(() => {
        alert(`PDF généré avec succès !\n\nLa facture ${facture.numero} s'affiche dans une nouvelle fenêtre.\n\nSi la fenêtre ne s'ouvre pas, vérifiez vos bloqueurs de popup.`);
      }, 1000);

    } catch (error) {
      console.error('Erreur lors de la génération PDF:', error);
      // Fallback vers l'impression HTML
      this.genererContenuImpression(facture);
    }
  }

  private genererContenuImpression(facture: any): void {
    const messageFinal = facture.typeDestinataire === 'client' 
      ? 'Merci pour votre confiance !' 
      : 'Merci pour vos services !';
    
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Facture ${facture.numero}</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            margin: 20px; 
            background: white;
            color: #333;
          }
          .header { 
            text-align: center; 
            margin-bottom: 40px; 
            padding: 20px; 
            border-bottom: 3px solid #007bff;
          }
          .magasin-info {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
          }
          .magasin-logo {
            text-align: left;
            flex: 1;
          }
          .magasin-details {
            text-align: right;
            flex: 1;
            font-size: 14px;
          }
          .facture-title {
            text-align: center;
            margin-bottom: 30px;
          }
          .facture-info {
            display: flex;
            justify-content: space-between;
            margin-top: 20px;
          }
          .destinataire-section {
            margin-bottom: 30px;
            padding: 15px;
            background: #f8f9fa;
            border-radius: 8px;
            border-left: 4px solid #007bff;
          }
          .totals-section {
            text-align: right;
            margin-top: 30px;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 8px;
            border-left: 4px solid #28a745;
          }
          .total-final {
            border-top: 2px solid #007bff;
            margin-top: 15px;
            padding-top: 15px;
          }
          .observations {
            margin-top: 30px;
            padding: 15px;
            background: #fff3cd;
            border-radius: 8px;
            border-left: 4px solid #ffc107;
          }
          .message-final {
            text-align: center;
            margin-top: 40px;
            padding: 20px;
            background: #d4edda;
            border-radius: 8px;
            border-left: 4px solid #28a745;
          }
          .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            color: #666;
            font-size: 12px;
          }
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <!-- En-tête du magasin -->
        <div class="header">
          <div class="magasin-info">
            <div class="magasin-logo">
              <h1 style="color: #007bff; margin: 0; font-size: 28px; font-weight: bold;">MAGADMIN</h1>
              <p style="color: #666; margin: 5px 0; font-size: 14px;">Gestion Administrative & Commerciale</p>
            </div>
            <div class="magasin-details">
              <p style="margin: 5px 0;"><strong>📍 Adresse:</strong> 123 Rue du Commerce, Tunis 1000</p>
              <p style="margin: 5px 0;"><strong>📧 Email:</strong> contact@magadmin.tn</p>
              <p style="margin: 5px 0;"><strong>📞 Téléphone:</strong> +216 71 234 567</p>
              <p style="margin: 5px 0;"><strong>🏢 Matricule:</strong> 12345678/A/M/000</p>
            </div>
          </div>
        </div>
        
        <!-- Titre de la facture -->
        <div class="facture-title">
          <h2 style="color: #333; margin-bottom: 10px; font-size: 24px; text-transform: uppercase; border-bottom: 2px solid #007bff; padding-bottom: 10px;">FACTURE</h2>
          <div class="facture-info">
            <div style="text-align: left;">
              <p style="color: #666; margin: 5px 0;"><strong>Numéro:</strong> ${facture.numero}</p>
              <p style="color: #666; margin: 5px 0;"><strong>Date:</strong> ${new Date(facture.date).toLocaleDateString('fr-FR')}</p>
              <p style="color: #666; margin: 5px 0;"><strong>Statut:</strong> ${this.getStatusText(facture.status)}</p>
            </div>
            <div style="text-align: right;">
              <p style="color: #666; margin: 5px 0;"><strong>Type:</strong> ${facture.typeDestinataire === 'client' ? 'Client' : 'Fournisseur'}</p>
            </div>
          </div>
        </div>
        
        <!-- Informations du destinataire -->
        <div class="destinataire-section">
          <h3 style="color: #333; margin-bottom: 15px; font-size: 18px;">📋 Informations du Destinataire</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
            <div>
              <p style="margin: 8px 0; font-weight: bold; color: #333;">Nom: ${facture.destinataireNom}</p>
              <p style="margin: 8px 0; color: #666;">Adresse: ${facture.adresse || 'Non spécifiée'}</p>
            </div>
            <div>
              <p style="margin: 8px 0; color: #666;">Matricule Fiscal: ${facture.matriculeFiscal || 'Non spécifié'}</p>
              <p style="margin: 8px 0; color: #666;">Registre Commerce: ${facture.registreCommerce || 'Non spécifié'}</p>
            </div>
          </div>
        </div>
        
        <!-- Résumé des totaux -->
        <div class="totals-section">
          <h3 style="color: #333; margin-bottom: 15px; font-size: 18px;">💰 Résumé des Totaux</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; text-align: left; margin-bottom: 15px;">
            <div>
              <p style="margin: 8px 0; color: #666;">Sous-total HT:</p>
              <p style="margin: 8px 0; color: #666;">Remise:</p>
              <p style="margin: 8px 0; color: #666;">Total HT:</p>
              <p style="margin: 8px 0; color: #666;">TVA:</p>
              <p style="margin: 8px 0; color: #666;">Timbre fiscal:</p>
            </div>
            <div style="text-align: right;">
              <p style="margin: 8px 0; font-weight: bold;">${facture.sousTotalHT.toFixed(2)} €</p>
              <p style="margin: 8px 0; font-weight: bold; color: #dc3545;">-${facture.totalRemise.toFixed(2)} €</p>
              <p style="margin: 8px 0; font-weight: bold;">${facture.totalHT.toFixed(2)} €</p>
              <p style="margin: 8px 0; font-weight: bold; color: #007bff;">+${facture.totalTVA.toFixed(2)} €</p>
              <p style="margin: 8px 0; font-weight: bold;">+${facture.timbreFiscal.toFixed(2)} €</p>
            </div>
          </div>
          <div class="total-final">
            <h2 style="margin: 0; color: #007bff; font-size: 24px; font-weight: bold;">Total TTC: ${facture.totalTTC.toFixed(2)} €</h2>
          </div>
        </div>
        
        <!-- Observations -->
        ${facture.observations ? `
          <div class="observations">
            <h3 style="color: #333; margin-bottom: 10px; font-size: 18px;">📝 Observations</h3>
            <p style="margin: 0; color: #856404;">${facture.observations}</p>
          </div>
        ` : ''}
        
        <!-- Message de fin -->
        <div class="message-final">
          <h3 style="color: #155724; margin: 0; font-size: 18px;">${messageFinal}</h3>
        </div>
        
        <!-- Pied de page -->
        <div class="footer">
          <p style="margin: 5px 0;">MAGADMIN - Gestion Administrative & Commerciale</p>
          <p style="margin: 5px 0;">123 Rue du Commerce, Tunis 1000 | Tél: +216 71 234 567 | Email: contact@magadmin.tn</p>
          <p style="margin: 5px 0;">Facture générée automatiquement le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}</p>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  }

  editerFacture(facture: any) {
    // Navigation vers la page d'édition (à implémenter)
    console.log('Éditer facture:', facture);
    alert('Fonctionnalité d\'édition à implémenter');
  }

  supprimerFacture(facture: IFacture) {
    if (confirm(`Êtes-vous sûr de vouloir supprimer la facture ${facture.numero} ?`)) {
      this.factureService.deleteFacture(facture.id || facture._id || '').subscribe({
        next: (response) => {
          if (response.success) {
            alert('Facture supprimée avec succès !');
            this.loadFactures();
          } else {
            alert('Erreur lors de la suppression de la facture.');
          }
        },
        error: (error) => {
          console.error('Erreur lors de la suppression:', error);
          alert('Erreur lors de la suppression de la facture.');
        }
      });
    }
  }

  nouvelleFacture() {
    this.router.navigate(['/nv-facture']);
  }

  retour() {
    console.log('Bouton retour cliqué - navigation vers facture main');
    this.router.navigate(['/facture']);
  }

  getTotalMontant(): number {
    return this.factures.reduce((total, facture) => total + facture.totalTTC, 0);
  }

  getNombreFactures(): number {
    return this.factures.length;
  }

  getNombreFacturesEnAttente(): number {
    return this.factures.filter(f => f.status === StatutFacture.EN_ATTENTE).length;
  }

  getNombreFacturesEnregistrees(): number {
    return this.factures.filter(f => f.status === StatutFacture.ENREGISTREE).length;
  }
}
