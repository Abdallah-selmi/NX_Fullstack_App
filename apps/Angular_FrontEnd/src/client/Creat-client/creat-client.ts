import { Component, OnInit, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ClientService } from '../../app/services/client.service';
import { IClient, CreateClientDto, UpdateClientDto } from '@mag-admin-fullstack-app/shared-models';

@Component({
  selector: 'app-creat-client',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './creat-client.html',
  styleUrl: './creat-client.css',
})
export class CreatClient implements OnInit {
  @Input() clientToEdit?: IClient;
  @Output() clientSaved = new EventEmitter<IClient>();
  @Output() cancelForm = new EventEmitter<void>();

  clientForm!: FormGroup;
  isEditing = false;
  loading = false;
  errorMessage = '';

  fb = inject(FormBuilder);
  clientService = inject(ClientService);

  ngOnInit() {
    this.initForm();
    if (this.clientToEdit) {
      this.isEditing = true;
      this.populateForm();
    }
  }

  initForm() {
    this.clientForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      prenom: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(8)]],
      adresse: [''],
      ville: [''],
      codePostal: [''],
      pays: [''],
      statut: ['Actif'],
      notes: ['']
    });
  }

  populateForm() {
    if (this.clientToEdit) {
      this.clientForm.patchValue({
        nom: this.clientToEdit.nom,
        prenom: this.clientToEdit.prenom,
        email: this.clientToEdit.email,
        telephone: this.clientToEdit.telephone,
        adresse: this.clientToEdit.adresse || '',
        ville: this.clientToEdit.ville || '',
        codePostal: this.clientToEdit.codePostal || '',
        pays: this.clientToEdit.pays || '',
        statut: this.clientToEdit.statut,
        notes: this.clientToEdit.notes || ''
      });
    }
  }

  onSubmit() {
    if (this.clientForm.valid) {
      this.loading = true;
      this.errorMessage = '';

      if (this.isEditing && this.clientToEdit) {
        // Mise à jour
        const updateData: UpdateClientDto = this.clientForm.value;
        console.log('Données client à mettre à jour:', updateData);
        
        this.clientService.updateClient(this.clientToEdit._id!, updateData).subscribe({
          next: (updatedClient) => {
            this.loading = false;
            this.clientSaved.emit(updatedClient.data!);
          },
          error: (error) => {
            this.loading = false;
            console.error('Erreur mise à jour client:', error);
            
            // Amélioration de l'affichage d'erreur
            if (error.status === 400) {
              if (error.error && error.error.message) {
                this.errorMessage = `Erreur de validation: ${error.error.message.join(', ')}`;
              } else {
                this.errorMessage = 'Erreur de validation: Vérifiez que tous les champs requis sont remplis correctement';
              }
            } else {
              this.errorMessage = 'Erreur lors de la mise à jour du client';
            }
          }
        });
      } else {
        // Création
        const clientData: CreateClientDto = this.clientForm.value;
        console.log('Données client à envoyer:', clientData);
        
        this.clientService.createClient(clientData).subscribe({
          next: (newClient) => {
            this.loading = false;
            this.clientSaved.emit(newClient.data!);
          },
          error: (error) => {
            this.loading = false;
            console.error('Erreur création client:', error);
            
            // Amélioration de l'affichage d'erreur
            if (error.status === 400) {
              if (error.error && error.error.message) {
                this.errorMessage = `Erreur de validation: ${error.error.message.join(', ')}`;
              } else {
                this.errorMessage = 'Erreur de validation: Vérifiez que tous les champs requis sont remplis correctement';
              }
            } else {
              this.errorMessage = 'Erreur lors de la création du client';
            }
          }
        });
      }
    }
  }

  onCancel() {
    this.cancelForm.emit();
  }

  getErrorMessage(fieldName: string): string {
    const field = this.clientForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) return `${fieldName} est requis`;
      if (field.errors['email']) return 'Email invalide';
      if (field.errors['minlength']) return `${fieldName} doit contenir au moins ${field.errors['minlength'].requiredLength} caractères`;
      if (field.errors['maxlength']) return `${fieldName} doit contenir au maximum ${field.errors['maxlength'].requiredLength} caractères`;
      if (fieldName === 'telephone' && field.errors['minlength']) return 'Le téléphone doit contenir exactement 8 chiffres';
      if (fieldName === 'telephone' && field.errors['maxlength']) return 'Le téléphone doit contenir exactement 8 chiffres';
    }
    return '';
  }
}
