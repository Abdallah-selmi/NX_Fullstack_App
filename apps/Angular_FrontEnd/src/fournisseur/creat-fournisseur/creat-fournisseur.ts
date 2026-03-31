import { Component, OnInit, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CreateFournisseurDto, UpdateFournisseurDto, IFournisseur } from '@mag-admin-fullstack-app/shared-models';
import { FournisseurService } from '../../app/services/fournisseur.service';

@Component({
  selector: 'app-creat-fournisseur',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './creat-fournisseur.html',
  styleUrl: './creat-fournisseur.css',
})
export class CreatFournisseur implements OnInit {
  @Input() fournisseurToEdit?: IFournisseur;
  @Output() fournisseurSaved = new EventEmitter<IFournisseur>();
  @Output() cancelForm = new EventEmitter<void>();

  fournisseurForm!: FormGroup;
  isEditing = false;
  loading = false;
  errorMessage = '';

  fb = inject(FormBuilder);
  fournisseurService = inject(FournisseurService);

  ngOnInit() {
    this.initForm();
    if (this.fournisseurToEdit) {
      this.isEditing = true;
      this.populateForm();
    }
  }

  initForm() {
    this.fournisseurForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      prenom: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(15)]],
      adresse: [''],
      ville: [''],
      codePostal: [''],
      pays: [''],
      statut: ['Actif'],
      notes: ['']
    });
  }

  populateForm() {
    if (this.fournisseurToEdit) {
      this.fournisseurForm.patchValue({
        nom: this.fournisseurToEdit.nom,
        prenom: this.fournisseurToEdit.prenom,
        email: this.fournisseurToEdit.email,
        telephone: this.fournisseurToEdit.telephone,
        adresse: this.fournisseurToEdit.adresse || '',
        ville: this.fournisseurToEdit.ville || '',
        codePostal: this.fournisseurToEdit.codePostal || '',
        pays: this.fournisseurToEdit.pays || '',
        statut: this.fournisseurToEdit.statut,
        notes: this.fournisseurToEdit.notes || ''
      });
    }
  }

  onSubmit() {
    if (this.fournisseurForm.valid) {
      this.loading = true;
      this.errorMessage = '';

      if (this.isEditing && this.fournisseurToEdit) {
        // Mise à jour
        const updateData: UpdateFournisseurDto = this.fournisseurForm.value;
        this.fournisseurService.updateFournisseur(this.fournisseurToEdit._id!, updateData).subscribe({
          next: (response) => {
            this.loading = false;
            if (response.success && response.data) {
              this.fournisseurSaved.emit(response.data);
            } else {
              this.errorMessage = response.message || 'Erreur lors de la mise à jour du fournisseur';
            }
          },
          error: (error) => {
            this.loading = false;
            this.errorMessage = 'Erreur lors de la mise à jour du fournisseur';
            console.error('Erreur mise à jour fournisseur:', error);
          }
        });
      } else {
        // Création
        const fournisseurData: CreateFournisseurDto = this.fournisseurForm.value;
        this.fournisseurService.createFournisseur(fournisseurData).subscribe({
          next: (response) => {
            this.loading = false;
            if (response.success && response.data) {
              this.fournisseurSaved.emit(response.data);
            } else {
              this.errorMessage = response.message || 'Erreur lors de la création du fournisseur';
            }
          },
          error: (error) => {
            this.loading = false;
            this.errorMessage = 'Erreur lors de la création du fournisseur';
            console.error('Erreur création fournisseur:', error);
          }
        });
      }
    }
  }

  onCancel() {
    this.cancelForm.emit();
  }

  getErrorMessage(fieldName: string): string {
    const field = this.fournisseurForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) return `${fieldName} est requis`;
      if (field.errors['email']) return 'Email invalide';
      if (field.errors['minlength']) return `${fieldName} doit contenir au moins ${field.errors['minlength'].requiredLength} caractères`;
      if (field.errors['maxlength']) return `${fieldName} ne doit pas dépasser ${field.errors['maxlength'].requiredLength} caractères`;
    }
    return '';
  }
}
