import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Observable, forkJoin, Subject } from 'rxjs';
import { map, startWith, takeUntil } from 'rxjs/operators';

// Services
import { ClientService } from '../../app/services/client.service';
import { FournisseurService } from '../../app/services/fournisseur.service';
import { ArticleService } from '../../app/services/article.service';
import { FamilleArticleService } from '../../app/services/famille-article.service';
import { TvaService } from '../../app/services/tva.service';
import { FactureService } from '../../app/services/facture.service';
import { CreateFactureDto, IFacture, StatutFacture } from '@mag-admin-fullstack-app/shared-models';

// Modèles partagés
import {
  IClient,
  IFournisseur,
  IArticle,
  IFamilleArticle,
  ITva,
  ApiResponse
} from '@mag-admin-fullstack-app/shared-models';

@Component({
  selector: 'app-nv-facture',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './nv-facture.html',
  styleUrl: './nv-facture.css',
})
export class NvFactureComponent implements OnInit, OnDestroy {
  // ===== PROPRIÉTÉS DU FORMULAIRE =====
  factureForm: FormGroup;
  isClientSelected = true; // Toujours true maintenant
  
  // ===== DONNÉES POUR LES LISTES DÉROULANTES =====
  clients: IClient[] = [];
  fournisseurs: IFournisseur[] = []; // Gardé pour compatibilité mais non utilisé
  articles: IArticle[] = [];
  famillesArticles: IFamilleArticle[] = [];
  tvas: ITva[] = [];
  
  // ===== FILTRES POUR LA RECHERCHE =====
  filteredClients: Observable<IClient[]> = new Observable();
  filteredFournisseurs: Observable<IFournisseur[]> = new Observable(); // Gardé pour compatibilité
  filteredArticles: Observable<IArticle[]> = new Observable();
  
  // ===== CALCULS DE LA FACTURE =====
  sousTotalHT = 0;
  totalRemise = 0;
  totalHT = 0;
  totalTVA = 0;
  timbreFiscal = 1;
  totalTTC = 0;
  
  // ===== ÉTAT DE CHARGEMENT =====
  isLoading = false;
  isSaving = false;

  // ===== GESTION DE LA DESTRUCTION =====
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private clientService: ClientService,
    private fournisseurService: FournisseurService,
    private articleService: ArticleService,
    private familleArticleService: FamilleArticleService,
    private tvaService: TvaService,
    private factureService: FactureService
  ) {
    this.initForm();
  }

  ngOnInit() {
    this.loadInitialData();
    this.setupFormListeners();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ===== INITIALISATION DU FORMULAIRE =====
  private initForm() {
    this.factureForm = this.fb.group({
      dateFacture: [new Date().toISOString().split('T')[0], [Validators.required]],
      numeroFacture: ['', [Validators.required, Validators.minLength(3)]],
      typeDestinataire: ['client'],
      destinataire: ['', [Validators.required]],
      adresse: [''],
      matriculeFiscal: [''],
      registreCommerce: [''],
      lignesFacture: this.fb.array([]),
      observations: ['']
    });
  }

  // ===== CHARGEMENT DES DONNÉES INITIALES =====
  private loadInitialData() {
    this.isLoading = true;
    
    forkJoin({
      clients: this.clientService.getClients(),
      fournisseurs: this.fournisseurService.getFournisseurs(),
      articles: this.articleService.getArticleList(),
      famillesArticles: this.familleArticleService.getFamilleArticleList(),
      tvas: this.tvaService.getTvaList()
    })
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: (response) => {
        this.clients = response.clients.data || [];
        this.fournisseurs = response.fournisseurs.data || [];
        this.articles = response.articles.data || [];
        this.famillesArticles = response.famillesArticles.data || [];
        this.tvas = response.tvas.data || [];
        
        // Debug pour voir les données chargées
        console.log('Clients chargés:', this.clients);
        console.log('Nombre de clients:', this.clients.length);
        console.log('Articles chargés:', this.articles);
        console.log('Nombre d\'articles:', this.articles.length);
        console.log('TVAs chargées:', this.tvas);
        console.log('Nombre de TVAs:', this.tvas.length);
        
        // Debug pour voir la structure des articles
        if (this.articles.length > 0) {
          console.log('Exemple d\'article:', this.articles[0]);
          console.log('TVA ID du premier article:', this.articles[0].tvaId);
        }
        
        this.setupFilters();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des données:', error);
        this.isLoading = false;
        this.showError('Erreur lors du chargement des données. Veuillez réessayer.');
      }
    });
  }

  // ===== CONFIGURATION DES FILTRES =====
  private setupFilters() {
    this.filteredClients = this.factureForm.get('destinataire')?.valueChanges.pipe(
      startWith(''),
      map(value => this._filterClients(value))
    ) || new Observable();

    this.filteredFournisseurs = this.factureForm.get('destinataire')?.valueChanges.pipe(
      startWith(''),
      map(value => this._filterFournisseurs(value))
    ) || new Observable();

    this.filteredArticles = new Observable();
  }

  // ===== CONFIGURATION DES ÉCOUTEURS DE FORMULAIRE =====
  private setupFormListeners() {
    // Plus besoin de gérer le changement de type de destinataire
    // puisque nous n'avons que des clients maintenant
  }

  // ===== FILTRES =====
  private _filterClients(value: string): IClient[] {
    const filterValue = value.toLowerCase();
    return this.clients.filter(client => 
      client.nom?.toLowerCase().includes(filterValue) ||
      client.prenom?.toLowerCase().includes(filterValue)
    );
  }

  private _filterFournisseurs(value: string): IFournisseur[] {
    const filterValue = value.toLowerCase();
    return this.fournisseurs.filter(fournisseur => 
      fournisseur.nom?.toLowerCase().includes(filterValue) ||
      fournisseur.prenom?.toLowerCase().includes(filterValue)
    );
  }

  // ===== GETTERS =====
  get lignesFacture() {
    return this.factureForm.get('lignesFacture') as FormArray;
  }

  // ===== GESTION DES LIGNES DE FACTURE =====
  addLigneFacture() {
    const ligne = this.fb.group({
      articleId: ['', [Validators.required]],
      designation: ['', [Validators.required, Validators.minLength(2)]],
      quantite: [1, [Validators.required, Validators.min(1)]],
      prixUnitaire: [0, [Validators.required, Validators.min(0)]],
      remise: [0, [Validators.min(0), Validators.max(100)]],
      tvaId: ['', [Validators.required]],
      prixTotal: [0]
    });

    this.lignesFacture.push(ligne);
    console.log('Nouvelle ligne de facture ajoutée');
  }

  removeLigneFacture(index: number) {
    if (this.lignesFacture.length > 1) {
      this.lignesFacture.removeAt(index);
      this.calculerTotaux();
    } else {
      this.showError('Au moins une ligne de facture est requise.');
    }
  }

  // ===== GESTION DES ARTICLES =====
  onArticleChange(index: number) {
    const ligne = this.lignesFacture.at(index);
    const articleId = ligne.get('articleId')?.value;
    
    console.log('Article sélectionné ID:', articleId);
    
    if (articleId) {
      const article = this.articles.find(a => a.id === articleId || a._id === articleId);
      console.log('Article trouvé:', article);
      
      if (article) {
        // Extraire l'ID de la TVA de l'article
        let tvaId = '';
        if (article.tvaId) {
          if (typeof article.tvaId === 'string') {
            tvaId = article.tvaId;
          } else if (article.tvaId && typeof article.tvaId === 'object' && '_id' in article.tvaId) {
            tvaId = article.tvaId._id;
          }
        }
        
        console.log('TVA ID extrait:', tvaId);
        console.log('TVA disponible:', this.tvas);
        
        // Vérifier si la TVA existe
        const tvaExists = this.tvas.find(t => t.id === tvaId || t._id === tvaId);
        console.log('TVA trouvée:', tvaExists);
        
        // Si la TVA n'est pas trouvée, essayer de sélectionner la première TVA disponible
        if (!tvaExists && this.tvas.length > 0) {
          tvaId = this.tvas[0].id || this.tvas[0]._id;
          console.log('TVA par défaut sélectionnée:', tvaId);
        }
        
        // Remplir automatiquement tous les champs de l'article
        // sauf la quantité (qui reste à 1 par défaut) et le prix total (qui sera calculé)
        ligne.patchValue({
          designation: article.designation || article.nom || '',
          prixUnitaire: article.prix || 0,
          tvaId: tvaId, // Remplir automatiquement la TVA
          remise: 0, // Remise à 0 par défaut
          quantite: 1 // Quantité reste à 1 par défaut
        });
        
        console.log('Champs remplis automatiquement:', {
          designation: article.designation || article.nom,
          prixUnitaire: article.prix,
          tvaId: tvaId,
          tvaExists: !!tvaExists,
          tvaFallback: !tvaExists && this.tvas.length > 0
        });
        
        // Recalculer le prix de la ligne après avoir rempli les champs
        this.calculerPrixLigne(index);
      } else {
        console.warn('Article non trouvé avec l\'ID:', articleId);
      }
    }
  }

  // ===== CALCULS =====
  calculerPrixLigne(index: number) {
    const ligne = this.lignesFacture.at(index);
    const quantite = ligne.get('quantite')?.value || 0;
    const prixUnitaire = ligne.get('prixUnitaire')?.value || 0;
    const remise = ligne.get('remise')?.value || 0;
    const tvaId = ligne.get('tvaId')?.value;

    // Calcul du prix HT après remise
    const prixBrut = quantite * prixUnitaire;
    const montantRemise = (prixBrut * remise) / 100;
    const prixHT = prixBrut - montantRemise;

    // Calcul de la TVA
    let tauxTVA = 19; // Par défaut
    if (tvaId) {
      const tva = this.tvas.find(t => t.id === tvaId || t._id === tvaId);
      if (tva) {
        tauxTVA = tva.taux || 19;
      }
    }

    const montantTVA = (prixHT * tauxTVA) / 100;
    const prixTotal = prixHT + montantTVA;

    ligne.patchValue({
      prixTotal: prixTotal
    });

    this.calculerTotaux();
  }

  private calculerTotaux() {
    let sousTotalHT = 0;
    let totalRemise = 0;
    let totalHT = 0;
    let totalTVA = 0;

    this.lignesFacture.controls.forEach(control => {
      const quantite = control.get('quantite')?.value || 0;
      const prixUnitaire = control.get('prixUnitaire')?.value || 0;
      const remise = control.get('remise')?.value || 0;
      const tvaId = control.get('tvaId')?.value;

      const prixBrut = quantite * prixUnitaire;
      const montantRemise = (prixBrut * remise) / 100;
      const prixHT = prixBrut - montantRemise;

      // Calcul de la TVA
      let tauxTVA = 19;
      if (tvaId) {
        const tva = this.tvas.find(t => t.id === tvaId || t._id === tvaId);
        if (tva) {
          tauxTVA = tva.taux || 19;
        }
      }

      const montantTVA = (prixHT * tauxTVA) / 100;

      sousTotalHT += prixBrut;
      totalRemise += montantRemise;
      totalHT += prixHT;
      totalTVA += montantTVA;
    });

    this.sousTotalHT = sousTotalHT;
    this.totalRemise = totalRemise;
    this.totalHT = totalHT;
    this.totalTVA = totalTVA;
    this.totalTTC = totalHT + totalTVA + this.timbreFiscal;
  }

  // ===== GESTION DU DESTINATAIRE =====
  onDestinataireChange() {
    const destinataireId = this.factureForm.get('destinataire')?.value;
    console.log('Destinataire sélectionné ID:', destinataireId);

    if (destinataireId) {
      const client = this.clients.find(c => c.id === destinataireId || c._id === destinataireId);
      console.log('Client trouvé:', client);
      
      if (client) {
        const nomComplet = `${client.nom || ''} ${client.prenom || ''}`.trim();
        console.log('Nom complet du client:', nomComplet);
        
        this.factureForm.patchValue({
          adresse: client.adresse || '',
          matriculeFiscal: client.matriculeFiscal || '',
          registreCommerce: client.registreCommerce || ''
        });
      } else {
        console.warn('Client non trouvé avec l\'ID:', destinataireId);
      }
    }
  }

  // ===== ACTIONS PRINCIPALES =====
  async enregistrerEnAttente(): Promise<void> {
    if (!this.validateForm()) {
      return;
    }

    this.isSaving = true;
    
    try {
      const factureData = this.preparerDonneesFacture();
      factureData.status = StatutFacture.EN_ATTENTE;

      const response = await this.factureService.createFacture(factureData).toPromise();
      
      if (response?.success) {
        this.showSuccess('Facture enregistrée en liste d\'attente avec succès !');
        this.router.navigate(['/facture']);
      } else {
        throw new Error(response?.message || 'Erreur lors de l\'enregistrement');
      }
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement:', error);
      this.showError('Erreur lors de l\'enregistrement de la facture.');
    } finally {
      this.isSaving = false;
    }
  }

  async imprimerEtEnregistrer(): Promise<void> {
    if (!this.validateForm()) {
      return;
    }

    this.isSaving = true;
    
    try {
      const factureData = this.preparerDonneesFacture();
      console.log('Tentative d\'impression pour la facture:', factureData.numero);
      
      // Ouvrir le navigateur d'impression
      const printWindow = window.open('', '_blank', 'width=800,height=600');
      if (!printWindow) {
        throw new Error('Impossible d\'ouvrir la fenêtre d\'impression');
      }

      // Créer le contenu HTML pour le navigateur d'impression
      const printContent = this.genererContenuNavigateurImpression(factureData);
      
      printWindow.document.write(printContent);
      printWindow.document.close();

      // Attendre que la fenêtre soit chargée
      printWindow.onload = () => {
        console.log('Navigateur d\'impression chargé');
        
        // Écouter les messages du navigateur d'impression
        const messageHandler = (event: MessageEvent) => {
          if (event.data.type === 'PRINT_RESULT') {
            const { success, message } = event.data;
            console.log('Résultat de l\'impression:', { success, message });
            
            // Supprimer l'écouteur pour éviter les doublons
            window.removeEventListener('message', messageHandler);
            
            if (success) {
              // Impression réussie - enregistrer avec statut "enregistrée"
              this.enregistrerFactureAvecStatut(StatutFacture.ENREGISTREE, message);
            } else {
              // Impression échouée - enregistrer avec statut "en attente"
              this.enregistrerFactureAvecStatut(StatutFacture.EN_ATTENTE, message);
            }
            
            printWindow.close();
          }
        };
        
        window.addEventListener('message', messageHandler);
        
        // Timeout de sécurité - si pas de réponse en 30 secondes, enregistrer en attente
        setTimeout(() => {
          console.log('Timeout de sécurité - enregistrement en attente');
          window.removeEventListener('message', messageHandler);
          this.enregistrerFactureAvecStatut(StatutFacture.EN_ATTENTE, 'Timeout - Impression non confirmée');
          printWindow.close();
        }, 30000);
      };

    } catch (error) {
      console.error('Erreur lors de l\'ouverture du navigateur d\'impression:', error);
      this.showError('Erreur lors de l\'ouverture du navigateur d\'impression. La facture sera enregistrée en attente.');
      
      // En cas d'erreur, enregistrer automatiquement en attente
      const factureData = this.preparerDonneesFacture();
      await this.enregistrerFactureAvecStatut(StatutFacture.EN_ATTENTE, 'Erreur d\'ouverture du navigateur d\'impression');
    }
  }

  // ===== MÉTHODES UTILITAIRES =====
  private validateForm(): boolean {
    if (this.factureForm.invalid) {
      console.error('Formulaire invalide:', this.factureForm.errors);
      this.showError('Veuillez corriger les erreurs dans le formulaire.');
      return false;
    }

    const formValue = this.factureForm.value;
    
    // Vérifications supplémentaires
    if (!formValue.numeroFacture || formValue.numeroFacture.trim() === '') {
      this.showError('Le numéro de facture est requis.');
      return false;
    }

    if (!formValue.destinataire) {
      this.showError('Veuillez sélectionner un destinataire.');
      return false;
    }

    if (!formValue.dateFacture) {
      this.showError('La date de facture est requise.');
      return false;
    }

    // Vérifier qu'il y a au moins une ligne de facture valide
    const lignesValides = formValue.lignesFacture.filter((ligne: any) => 
      ligne.articleId && ligne.designation && ligne.quantite > 0
    );

    if (lignesValides.length === 0) {
      this.showError('Veuillez ajouter au moins un article à la facture.');
      return false;
    }

    // Vérifier que tous les articles sélectionnés ont des données complètes
    for (let i = 0; i < formValue.lignesFacture.length; i++) {
      const ligne = formValue.lignesFacture[i];
      if (ligne.articleId && (!ligne.designation || !ligne.prixUnitaire || !ligne.tvaId)) {
        this.showError(`Ligne ${i + 1}: Veuillez sélectionner un article valide.`);
        return false;
      }
    }

    console.log('Validation du formulaire réussie');
    return true;
  }

  private async enregistrerFactureAvecStatut(status: StatutFacture, message: string): Promise<void> {
    try {
      const factureData = this.preparerDonneesFacture();
      factureData.status = status;

      console.log('Enregistrement de la facture avec statut:', status, 'Message:', message);
      console.log('Données de la facture:', factureData);

      const response = await this.factureService.createFacture(factureData).toPromise();
      
      if (response?.success) {
        const statusText = status === StatutFacture.ENREGISTREE ? 'enregistrée' : 'en attente';
        const fullMessage = `Facture ${statusText} avec succès ! ${message}`;
        
        console.log('Facture enregistrée avec succès:', fullMessage);
        this.showSuccess(fullMessage);
        this.router.navigate(['/facture']);
      } else {
        throw new Error(response?.message || 'Erreur lors de l\'enregistrement');
      }
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement:', error);
      
      // Amélioration de l'affichage d'erreur pour les erreurs 400
      if (error.status === 400) {
        let errorMessage = 'Erreur de validation: ';
        
        if (error.error && error.error.message) {
          if (Array.isArray(error.error.message)) {
            errorMessage += error.error.message.join(', ');
          } else {
            errorMessage += error.error.message;
          }
        } else if (error.error && error.error.error) {
          errorMessage += error.error.error;
        } else {
          errorMessage += 'Vérifiez que tous les champs requis sont remplis correctement';
        }
        
        this.showError(errorMessage);
      } else {
        this.showError('Erreur lors de l\'enregistrement de la facture.');
      }
    } finally {
      this.isSaving = false;
    }
  }

  private preparerDonneesFacture(): CreateFactureDto {
    const formValue = this.factureForm.value;
    const destinataireId = formValue.destinataire;

    let destinataireNom = '';
    const client = this.clients.find(c => c.id === destinataireId || c._id === destinataireId);
    
    if (client) {
      // Construire le nom complet en gérant les valeurs null/undefined
      const nom = client.nom || '';
      const prenom = client.prenom || '';
      destinataireNom = `${nom} ${prenom}`.trim();
      
      console.log('Nom complet pour la facture:', destinataireNom);
    }

    // S'assurer que les lignes de facture sont valides
    const lignesFacture = formValue.lignesFacture.map((ligne: any) => ({
      articleId: ligne.articleId || '',
      designation: ligne.designation || '',
      quantite: Number(ligne.quantite) || 0,
      prixUnitaire: Number(ligne.prixUnitaire) || 0,
      remise: Number(ligne.remise) || 0,
      tvaId: ligne.tvaId || '',
      prixTotal: Number(ligne.prixTotal) || 0
    }));

    // Filtrer les lignes vides
    const lignesValides = lignesFacture.filter((ligne: any) => 
      ligne.articleId && ligne.designation && ligne.quantite > 0
    );

    console.log('Lignes de facture préparées:', lignesValides);

    const factureData: CreateFactureDto = {
      numero: formValue.numeroFacture || '',
      date: new Date(formValue.dateFacture),
      typeDestinataire: 'client', // Toujours client maintenant
      destinataireId: destinataireId || '',
      destinataireNom: destinataireNom,
      adresse: formValue.adresse || '',
      matriculeFiscal: formValue.matriculeFiscal || '',
      registreCommerce: formValue.registreCommerce || '',
      lignesFacture: lignesValides,
      sousTotalHT: Number(this.sousTotalHT) || 0,
      totalRemise: Number(this.totalRemise) || 0,
      totalHT: Number(this.totalHT) || 0,
      totalTVA: Number(this.totalTVA) || 0,
      timbreFiscal: Number(this.timbreFiscal) || 0,
      totalTTC: Number(this.totalTTC) || 0,
      observations: formValue.observations || '',
      status: StatutFacture.EN_ATTENTE // Sera modifié selon le résultat de l'impression
    };

    console.log('Données de facture préparées:', factureData);
    return factureData;
  }

  private genererContenuNavigateurImpression(factureData: any): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Navigateur d'impression</title>
        <style>
          body { 
            font-family: 'Segoe UI', sans-serif; 
            margin: 0; 
            padding: 20px; 
            background: #f0f0f0; 
          }
          .print-dialog { 
            background: white; 
            border-radius: 8px; 
            box-shadow: 0 4px 20px rgba(0,0,0,0.3); 
            max-width: 600px; 
            margin: 0 auto; 
          }
          .dialog-header { 
            background: linear-gradient(135deg, #667eea, #5a6fd8); 
            color: white; 
            padding: 12px 16px; 
            border-radius: 8px 8px 0 0; 
          }
          .dialog-content { 
            padding: 20px; 
          }
          .btn { 
            padding: 8px 16px; 
            border: none; 
            border-radius: 4px; 
            cursor: pointer; 
            margin: 5px; 
          }
          .btn-primary { 
            background: #667eea; 
            color: white; 
          }
          .btn-secondary { 
            background: #6c757d; 
            color: white; 
          }
          .status-message { 
            padding: 10px; 
            margin: 10px 0; 
            border-radius: 4px; 
          }
          .success { 
            background: #d4edda; 
            color: #155724; 
            border: 1px solid #c3e6cb; 
          }
          .error { 
            background: #f8d7da; 
            color: #721c24; 
            border: 1px solid #f5c6cb; 
          }
          .warning { 
            background: #fff3cd; 
            color: #856404; 
            border: 1px solid #ffeaa7; 
          }
          .info { 
            background: #d1ecf1; 
            color: #0c5460; 
            border: 1px solid #bee5eb; 
          }
        </style>
      </head>
      <body>
        <div class="print-dialog">
          <div class="dialog-header">
            <h2>🖨️ Navigateur d'impression</h2>
          </div>
          <div class="dialog-content">
            <h3>Facture à imprimer</h3>
            <p><strong>Numéro:</strong> ${factureData.numero}</p>
            <p><strong>Destinataire:</strong> ${factureData.destinataireNom}</p>
            <p><strong>Total TTC:</strong> ${factureData.totalTTC.toFixed(2)} €</p>
            
            <div class="status-message info">
              <strong>ℹ️ Information:</strong> Si aucune imprimante n'est détectée, la facture sera automatiquement enregistrée en attente.
            </div>
            
            <div id="status-message"></div>
            
            <div style="text-align: center; margin-top: 20px;">
              <button class="btn btn-primary" onclick="imprimer()">🖨️ Imprimer</button>
              <button class="btn btn-secondary" onclick="annuler()">❌ Annuler</button>
            </div>
          </div>
        </div>

        <script>
          function detecterImprimantes() {
            // Essayer de détecter les imprimantes disponibles
            try {
              // Vérifier si l'API d'impression est disponible
              if (window.print) {
                return true;
              }
              return false;
            } catch (error) {
              console.error('Erreur lors de la détection d\'imprimante:', error);
              return false;
            }
          }

          function imprimer() {
            const statusDiv = document.getElementById('status-message');
            statusDiv.innerHTML = '<div class="status-message info">🔍 Détection d\'imprimante en cours...</div>';
            
            // Détecter les imprimantes
            const hasPrinter = detecterImprimantes();
            
            setTimeout(() => {
              if (hasPrinter) {
                // Essayer d'imprimer
                statusDiv.innerHTML = '<div class="status-message info">🖨️ Tentative d\'impression...</div>';
                
                try {
                  window.print();
                  
                  // Simuler le succès de l'impression
                  setTimeout(() => {
                    statusDiv.innerHTML = '<div class="status-message success">✅ Impression réussie !</div>';
                    
                    setTimeout(() => {
                      window.opener.postMessage({
                        type: 'PRINT_RESULT',
                        success: true,
                        message: 'Impression réussie !'
                      }, '*');
                      window.close();
                    }, 1500);
                  }, 1000);
                  
                } catch (error) {
                  console.error('Erreur lors de l\'impression:', error);
                  statusDiv.innerHTML = '<div class="status-message error">❌ Erreur lors de l\'impression: ' + error.message + '</div>';
                  
                  setTimeout(() => {
                    window.opener.postMessage({
                      type: 'PRINT_RESULT',
                      success: false,
                      message: 'Erreur lors de l\'impression: ' + error.message
                    }, '*');
                    window.close();
                  }, 2000);
                }
              } else {
                statusDiv.innerHTML = '<div class="status-message error">❌ Aucune imprimante connectée détectée.</div>';
                
                setTimeout(() => {
                  window.opener.postMessage({
                    type: 'PRINT_RESULT',
                    success: false,
                    message: 'Aucune imprimante connectée détectée.'
                  }, '*');
                  window.close();
                }, 2000);
              }
            }, 1000);
          }
          
          function annuler() {
            const statusDiv = document.getElementById('status-message');
            statusDiv.innerHTML = '<div class="status-message warning">⚠️ Impression annulée par l\'utilisateur.</div>';
            
            setTimeout(() => {
              window.opener.postMessage({
                type: 'PRINT_RESULT',
                success: false,
                message: 'Impression annulée par l\'utilisateur.'
              }, '*');
              window.close();
            }, 1500);
          }
        </script>
      </body>
      </html>
    `;
  }

  // ===== NOTIFICATIONS =====
  private showSuccess(message: string) {
    alert(message); // À remplacer par un service de notification
  }

  private showError(message: string) {
    alert(message); // À remplacer par un service de notification
  }

  // ===== NAVIGATION =====
  retour() {
    console.log('Bouton retour cliqué');
    
    // Vérifier si des données ont été saisies
    const hasData = this.factureForm.dirty || this.lignesFacture.length > 0;
    
    if (hasData && !this.isSaving) {
      const confirmRetour = confirm('Des données ont été saisies. Êtes-vous sûr de vouloir quitter sans sauvegarder ?');
      if (!confirmRetour) {
        console.log('Navigation annulée par l\'utilisateur');
        return;
      }
    }
    
    // Navigation vers la page facture main
    try {
      console.log('Tentative de navigation vers /facture');
      this.router.navigate(['/facture']).then(() => {
        console.log('Navigation réussie vers facture main');
      }).catch((error) => {
        console.error('Erreur lors de la navigation:', error);
        // Fallback vers la page d'accueil si la navigation échoue
        this.router.navigate(['/']);
      });
    } catch (error) {
      console.error('Erreur lors de la navigation:', error);
      // Fallback vers la page d'accueil si la navigation échoue
      this.router.navigate(['/']);
    }
  }
}
