// 🔽 Importation des modules nécessaires depuis Angular
import { Component, OnInit, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';             // Fournit les directives Angular de base comme *ngIf, *ngFor
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms'; // Gestion des formulaires réactifs

// 🔽 Service pour interagir avec l'API des familles d'articles
import { FamilleArticleService } from '../../app/services/famille-article.service';

// 🔽 Interfaces et modèles partagés
import { IFamilleArticle, CreateFamilleArticleDto, UpdateFamilleArticleDto, ApiResponse } from '@mag-admin-fullstack-app/shared-models';

@Component({
  selector: 'app-creat-famille-article',                    // 🏷️ Sélecteur utilisé dans le HTML
  imports: [CommonModule, ReactiveFormsModule],            // 📦 Modules importés dans ce composant
  templateUrl: './creat-famille-article.html',              // 🔗 Fichier HTML lié à ce composant
  styleUrl: './creat-famille-article.css',                  // 🎨 Fichier CSS lié à ce composant
})
export class CreatFamilleArticle implements OnInit {
  // 📥 Input : famille d'article à modifier (optionnel, undefined = création)
  @Input() familleArticleToEdit?: IFamilleArticle;

  // 📤 Output : événement émis quand la famille d'article est sauvegardée
  @Output() familleArticleSaved = new EventEmitter<IFamilleArticle>();

  // 📤 Output : événement émis quand l'utilisateur annule
  @Output() cancelForm = new EventEmitter<void>();

  // 📋 Formulaire réactif pour la famille d'article
  familleArticleForm!: FormGroup;

  // ⏳ Indicateur de chargement
  loading = false;

  // ⚠️ Message d'erreur éventuel
  errorMessage = '';

  // 💉 Injection des services avec la nouvelle méthode `inject()`
  private fb = inject(FormBuilder);
  private familleArticleService = inject(FamilleArticleService);

  // 🔁 Méthode appelée automatiquement lors de l'initialisation du composant
  ngOnInit() {
    this.initForm(); // 🏗️ Initialiser le formulaire
  }

  /**
   * 🏗️ Initialise le formulaire avec les validations
   */
  initForm() {
    this.familleArticleForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]]
    });

    // Si on est en mode édition, on pré-remplit le formulaire
    if (this.familleArticleToEdit) {
      this.familleArticleForm.patchValue({
        nom: this.familleArticleToEdit.nom
      });
    }
  }

  /**
   * ✅ Soumission du formulaire (création ou mise à jour)
   */
  onSubmit() {
    if (this.familleArticleForm.valid) {
      this.loading = true;
      this.errorMessage = '';

      const formData = this.familleArticleForm.value;

      if (this.familleArticleToEdit) {
        // 🔄 Mode édition : mise à jour
        const updateDto: UpdateFamilleArticleDto = {
          nom: formData.nom
        };

        this.familleArticleService.updateFamilleArticle(this.familleArticleToEdit._id!, updateDto).subscribe({
          next: (response: ApiResponse<IFamilleArticle>) => {
            this.loading = false;
            if (response && response.success && response.data) {
              this.familleArticleSaved.emit(response.data);
            } else {
              this.errorMessage = response?.message || 'Erreur lors de la mise à jour';
            }
          },
          error: (error) => {
            this.loading = false;
            this.errorMessage = 'Erreur lors de la mise à jour de la famille d\'article';
            console.error('Erreur mise à jour famille d\'article:', error);
          }
        });
      } else {
        // ➕ Mode création : nouvelle famille d'article
        const createDto: CreateFamilleArticleDto = {
          nom: formData.nom
        };

        this.familleArticleService.createFamilleArticle(createDto).subscribe({
          next: (response: ApiResponse<IFamilleArticle>) => {
            this.loading = false;
            if (response && response.success && response.data) {
              this.familleArticleSaved.emit(response.data);
            } else {
              this.errorMessage = response?.message || 'Erreur lors de la création';
            }
          },
          error: (error) => {
            this.loading = false;
            this.errorMessage = 'Erreur lors de la création de la famille d\'article';
            console.error('Erreur création famille d\'article:', error);
          }
        });
      }
    } else {
      // ⚠️ Formulaire invalide → marquer tous les champs comme touchés pour afficher les erreurs
      this.markFormGroupTouched();
    }
  }

  /**
   * ❌ Annuler la création/modification
   */
  onCancel() {
    this.cancelForm.emit();
  }

  /**
   * 🔍 Obtenir le message d'erreur pour un champ
   */
  getErrorMessage(fieldName: string): string {
    const field = this.familleArticleForm.get(fieldName);
    if (field && field.errors && field.touched) {
      if (field.errors['required']) {
        return `${this.getFieldLabel(fieldName)} est requis`;
      }
      if (field.errors['minlength']) {
        return `${this.getFieldLabel(fieldName)} doit contenir au moins ${field.errors['minlength'].requiredLength} caractères`;
      }
      if (field.errors['maxlength']) {
        return `${this.getFieldLabel(fieldName)} ne peut pas dépasser ${field.errors['maxlength'].requiredLength} caractères`;
      }
    }
    return '';
  }

  /**
   * 🏷️ Obtenir le label d'un champ
   */
  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      nom: 'Le nom'
    };
    return labels[fieldName] || fieldName;
  }

  /**
   * 🎯 Marquer tous les champs du formulaire comme touchés pour afficher les erreurs
   */
  private markFormGroupTouched() {
    Object.keys(this.familleArticleForm.controls).forEach(key => {
      const control = this.familleArticleForm.get(key);
      control?.markAsTouched();
    });
  }

  /**
   * ✅ Vérifier si un champ est invalide
   */
  isFieldInvalid(fieldName: string): boolean {
    const field = this.familleArticleForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  /**
   * 📝 Obtenir le titre du formulaire selon le mode (création ou édition)
   */
  getFormTitle(): string {
    return this.familleArticleToEdit ? 'Modifier la Famille d\'Article' : 'Nouvelle Famille d\'Article';
  }

  /**
   * 🎯 Obtenir le texte du bouton de soumission selon le mode
   */
  getSubmitButtonText(): string {
    return this.familleArticleToEdit ? 'Mettre à jour' : 'Créer';
  }
} 