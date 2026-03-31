import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface PrintOptions {
  printerName?: string;
  copies: number;
  orientation: 'portrait' | 'landscape';
  paperSize: string;
  colorMode: 'color' | 'monochrome';
}

export interface PrinterInfo {
  name: string;
  status: 'ready' | 'offline' | 'error';
  isDefault: boolean;
}

@Component({
  selector: 'app-navigateur-impression',
  imports: [CommonModule, FormsModule],
  templateUrl: './navigateur-impression.html',
  styleUrl: './navigateur-impression.css',
  standalone: true
})
export class NavigateurImpressionComponent implements OnInit {
  @Input() factureData: any;
  @Output() printResult = new EventEmitter<{ success: boolean; message: string }>();

  // Options d'impression
  printOptions: PrintOptions = {
    copies: 1,
    orientation: 'portrait',
    paperSize: 'A4',
    colorMode: 'monochrome'
  };

  // Imprimantes disponibles (simulation)
  availablePrinters: PrinterInfo[] = [
    { name: 'Microsoft Print to PDF', status: 'ready', isDefault: true },
    { name: 'HP LaserJet Pro M404n', status: 'ready', isDefault: false },
    { name: 'Canon PIXMA MG3620', status: 'offline', isDefault: false },
    { name: 'Epson WorkForce WF-2750', status: 'error', isDefault: false }
  ];

  // État du composant
  isLoading = false;
  selectedPrinter: string = '';
  errorMessage = '';
  successMessage = '';

  ngOnInit() {
    // Sélectionner l'imprimante par défaut
    const defaultPrinter = this.availablePrinters.find(p => p.isDefault);
    if (defaultPrinter) {
      this.selectedPrinter = defaultPrinter.name;
    }
  }

  // Vérifier la connexion à une imprimante
  checkPrinterConnection(): boolean {
    const printer = this.availablePrinters.find(p => p.name === this.selectedPrinter);
    return printer ? printer.status === 'ready' : false;
  }

  // Simuler la détection d'imprimantes
  detectPrinters(): void {
    this.isLoading = true;
    
    // Simulation d'une détection d'imprimantes
    setTimeout(() => {
      // Vérifier si des imprimantes sont connectées
      const connectedPrinters = this.availablePrinters.filter(p => p.status === 'ready');
      
      if (connectedPrinters.length === 0) {
        this.errorMessage = 'Aucune imprimante connectée détectée.';
        this.printResult.emit({ 
          success: false, 
          message: 'Aucune imprimante connectée détectée.' 
        });
      } else {
        this.successMessage = `${connectedPrinters.length} imprimante(s) détectée(s).`;
      }
      
      this.isLoading = false;
    }, 1000);
  }

  // Imprimer la facture
  async printFacture(): Promise<void> {
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    try {
      // Vérifier la connexion à l'imprimante
      if (!this.checkPrinterConnection()) {
        throw new Error('Imprimante non disponible ou hors ligne.');
      }

      // Préparer les options d'impression
      const printSettings = {
        ...this.printOptions,
        printerName: this.selectedPrinter
      };

      // Simuler l'impression
      const printSuccess = await this.simulatePrint(printSettings);
      
      if (printSuccess) {
        this.successMessage = 'Impression réussie !';
        this.printResult.emit({ 
          success: true, 
          message: 'Impression réussie !' 
        });
        
        // Fermer la fenêtre après un délai
        setTimeout(() => {
          window.close();
        }, 2000);
      } else {
        throw new Error('Échec de l\'impression.');
      }
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : 'Erreur lors de l\'impression.';
      this.printResult.emit({ 
        success: false, 
        message: this.errorMessage 
      });
    } finally {
      this.isLoading = false;
    }
  }

  // Simuler l'impression
  private async simulatePrint(settings: PrintOptions & { printerName: string }): Promise<boolean> {
    return new Promise((resolve) => {
      // Simulation d'un délai d'impression
      setTimeout(() => {
        // Simuler une impression réussie dans 90% des cas
        const success = Math.random() > 0.1;
        resolve(success);
      }, 2000);
    });
  }

  // Annuler l'impression
  cancelPrint(): void {
    this.printResult.emit({ 
      success: false, 
      message: 'Impression annulée.' 
    });
    window.close();
  }

  // Changer d'imprimante
  onPrinterChange(): void {
    this.errorMessage = '';
    this.successMessage = '';
    
    if (this.selectedPrinter) {
      const printer = this.availablePrinters.find(p => p.name === this.selectedPrinter);
      if (printer && printer.status !== 'ready') {
        this.errorMessage = `Imprimante ${printer.name} non disponible (${printer.status}).`;
      }
    }
  }

  // Obtenir le statut de l'imprimante sélectionnée
  getSelectedPrinterStatus(): string {
    if (!this.selectedPrinter) return '';
    const printer = this.availablePrinters.find(p => p.name === this.selectedPrinter);
    return printer ? printer.status : '';
  }

  // Obtenir le texte du statut de l'imprimante sélectionnée
  getSelectedPrinterStatusText(): string {
    if (!this.selectedPrinter) return 'Aucune imprimante sélectionnée';
    const printer = this.availablePrinters.find(p => p.name === this.selectedPrinter);
    return printer ? this.getPrinterStatusText(printer.status) : 'Aucune imprimante sélectionnée';
  }

  // Obtenir la classe CSS pour le statut de l'imprimante
  getPrinterStatusClass(status: string): string {
    switch (status) {
      case 'ready': return 'status-ready';
      case 'offline': return 'status-offline';
      case 'error': return 'status-error';
      default: return 'status-unknown';
    }
  }

  // Obtenir le texte du statut
  getPrinterStatusText(status: string): string {
    switch (status) {
      case 'ready': return 'Prêt';
      case 'offline': return 'Hors ligne';
      case 'error': return 'Erreur';
      default: return 'Inconnu';
    }
  }
} 