// 📦 Import des modules nécessaires depuis Angular
import { Component, OnInit, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

// 📦 Import du service TVA
import { TvaService } from '../../app/services/tva.service';

// 📦 Import des interfaces et modèles partagés
import { ITva, ApiResponse } from '@mag-admin-fullstack-app/shared-models';

@Component({
  selector: 'app-creat-tva',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './creat-tva.html',
  styleUrl: './creat-tva.css',
})
export class CreatTva implements OnInit {
  // 📥 Input : TVA à modifier (optionnel, si undefined = création)
  @Input() tvaToEdit?: ITva;

  // 📤 Output : Événement émis quand une TVA est sauvegardée
  @Output() tvaSaved = new EventEmitter<ITva>();

  // 📤 Output : Événement émis quand l'utilisateur annule
  @Output() cancelForm = new EventEmitter<void>();

  // 📋 Formulaire réactif pour la TVA
  tvaForm!: FormGroup;

  // ⏳ Indicateur de chargement
  loading = false;

  // ⚠️ Message d'erreur
  errorMessage = '';

  // 💉 Injection des services
  private fb = inject(FormBuilder);
  private tvaService = inject(TvaService);

  ngOnInit() {
    this.initForm();
  }

  /**
   * 🏗️ Initialise le formulaire avec les validations
   */
  initForm() {
    this.tvaForm = this.fb.group({
      taux: ['', [Validators.required, Validators.min(0), Validators.max(100)]]
    });

    // Si on est en mode édition, on pré-remplit le formulaire
    if (this.tvaToEdit) {
      this.tvaForm.patchValue({
        taux: this.tvaToEdit.taux
      });
    }
  }

  /**
   * 📤 Soumission du formulaire
   */
  onSubmit() {
    if (this.tvaForm.valid) {
      this.loading = true;
      this.errorMessage = '';

      const formData = this.tvaForm.value;

      if (this.tvaToEdit) {
        // 🔄 Mode édition
        this.tvaService.updateTva(this.tvaToEdit._id!, formData).subscribe({
          next: (response: ApiResponse<ITva>) => {
            this.loading = false;
            if (response.success && response.data) {
              this.tvaSaved.emit(response.data);
            } else {
              this.errorMessage = response.message || 'Erreur lors de la mise à jour de la TVA';
            }
          },
          error: (error) => {
            this.loading = false;
            this.errorMessage = 'Erreur lors de la mise à jour de la TVA';
            console.error('Erreur mise à jour TVA:', error);
          }
        });
      } else {
        // ➕ Mode création
        this.tvaService.createTva(formData).subscribe({
          next: (response: ApiResponse<ITva>) => {
            this.loading = false;
            if (response.success && response.data) {
              this.tvaSaved.emit(response.data);
            } else {
              this.errorMessage = response.message || 'Erreur lors de la création de la TVA';
            }
          },
          error: (error) => {
            this.loading = false;
            this.errorMessage = 'Erreur lors de la création de la TVA';
            console.error('Erreur création TVA:', error);
          }
        });
      }
    } else {
      // ⚠️ Formulaire invalide
      this.markFormGroupTouched();
    }
  }

  /**
   * ❌ Annuler l'opération
   */
  onCancel() {
    this.cancelForm.emit();
  }

  /**
   * 🔍 Obtenir le message d'erreur pour un champ
   */
  getErrorMessage(fieldName: string): string {
    const field = this.tvaForm.get(fieldName);
    if (field && field.errors && field.touched) {
      if (field.errors['required']) {
        return `${this.getFieldLabel(fieldName)} est requis`;
      }
      if (field.errors['min']) {
        return `${this.getFieldLabel(fieldName)} doit être au moins ${field.errors['min'].min}`;
      }
      if (field.errors['max']) {
        return `${this.getFieldLabel(fieldName)} ne peut pas dépasser ${field.errors['max'].max}`;
      }
    }
    return '';
  }

  /**
   * 🏷️ Obtenir le label d'un champ
   */
  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      taux: 'Le taux'
    };
    return labels[fieldName] || fieldName;
  }

  /**
   * ✅ Marquer tous les champs comme touchés pour afficher les erreurs
   */
  private markFormGroupTouched() {
    Object.keys(this.tvaForm.controls).forEach(key => {
      const control = this.tvaForm.get(key);
      control?.markAsTouched();
    });
  }

  /**
   * 🔍 Vérifier si un champ est invalide
   */
  isFieldInvalid(fieldName: string): boolean {
    const field = this.tvaForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  /**
   * 📋 Obtenir le titre du formulaire
   */
  getFormTitle(): string {
    return this.tvaToEdit ? 'Modifier la TVA' : 'Créer une nouvelle TVA';
  }

  /**
   * 📋 Obtenir le texte du bouton de soumission
   */
  getSubmitButtonText(): string {
    return this.loading 
      ? (this.tvaToEdit ? 'Modification...' : 'Création...')
      : (this.tvaToEdit ? 'Modifier' : 'Créer');
  }
} 