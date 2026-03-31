import { Component, OnInit, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ArticleService } from '../../app/services/article.service';
import { FournisseurService } from '../../app/services/fournisseur.service';
import { FamilleArticleService } from '../../app/services/famille-article.service';
import { TvaService } from '../../app/services/tva.service';
import { IArticle, CreateArticleDto, UpdateArticleDto, ApiResponse, IFamilleArticle, ITva } from '@mag-admin-fullstack-app/shared-models';

@Component({
  selector: 'app-creat-article',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './creat-article.html',
  styleUrl: './creat-article.css',
})
export class CreatArticle implements OnInit {
  @Input() articleToEdit?: IArticle;
  @Output() articleSaved = new EventEmitter<IArticle>();
  @Output() cancelForm = new EventEmitter<void>();

  articleForm!: FormGroup;
  loading = false;
  errorMessage = '';

  fournisseurs: any[] = [];
  familles: IFamilleArticle[] = [];
  tvas: ITva[] = [];

  private fb = inject(FormBuilder);
  private articleService = inject(ArticleService);
  private fournisseurService = inject(FournisseurService);
  private familleService = inject(FamilleArticleService);
  private tvaService = inject(TvaService);

  private getId(val: any): string {
    return typeof val === 'string' ? val : val?._id;
  }

  ngOnInit() {
    this.initForm();
    this.loadSelectLists();
  }

  initForm() {
    this.articleForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      fournisseurId: ['', Validators.required],
      tvaId: ['', Validators.required],
      prix: ['', [Validators.required, Validators.min(0), Validators.max(999999.999)]],
      familleId: ['', Validators.required]
    });
    if (this.articleToEdit) {
      this.articleForm.patchValue({
        nom: this.articleToEdit.nom,
        fournisseurId: this.getId(this.articleToEdit.fournisseurId),
        tvaId: this.getId(this.articleToEdit.tvaId),
        prix: this.articleToEdit.prix,
        familleId: this.getId(this.articleToEdit.familleId)
      });
    }
  }

  loadSelectLists() {
    this.fournisseurService.getFournisseurs().subscribe({
      next: (res: any) => { this.fournisseurs = res.data || []; },
      error: () => { this.fournisseurs = []; }
    });
    this.familleService.getFamilleArticleList().subscribe({
      next: (res: any) => { this.familles = res.data || []; },
      error: () => { this.familles = []; }
    });
    this.tvaService.getTvaList().subscribe({
      next: (res: any) => { this.tvas = res.data || []; },
      error: () => { this.tvas = []; }
    });
  }

  onSubmit() {
    if (this.articleForm.valid) {
      this.loading = true;
      this.errorMessage = '';
      const formData = this.articleForm.value;
      
      // Arrondir le prix à 3 décimales
      if (formData.prix) {
        formData.prix = Math.round(formData.prix * 1000) / 1000;
      }

      if (this.articleToEdit) {
        const updateDto: UpdateArticleDto = { ...formData };
        this.articleService.updateArticle(this.articleToEdit._id!, updateDto).subscribe({
          next: (response: ApiResponse<IArticle>) => {
            this.loading = false;
            if (response && response.success && response.data) {
              this.articleSaved.emit(response.data);
            } else {
              this.errorMessage = response?.message || 'Erreur lors de la mise à jour';
            }
          },
          error: (error) => {
            this.loading = false;
            this.errorMessage = 'Erreur lors de la mise à jour de l\'article';
            console.error('Erreur mise à jour article:', error);
          }
        });
      } else {
        const createDto: CreateArticleDto = { ...formData };
        this.articleService.createArticle(createDto).subscribe({
          next: (response: ApiResponse<IArticle>) => {
            this.loading = false;
            if (response && response.success && response.data) {
              this.articleSaved.emit(response.data);
            } else {
              this.errorMessage = response?.message || 'Erreur lors de la création';
            }
          },
          error: (error) => {
            this.loading = false;
            this.errorMessage = 'Erreur lors de la création de l\'article';
            console.error('Erreur création article:', error);
          }
        });
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel() {
    this.cancelForm.emit();
  }

  getErrorMessage(fieldName: string): string {
    const field = this.articleForm.get(fieldName);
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
      if (field.errors['min']) {
        return `${this.getFieldLabel(fieldName)} doit être au moins ${field.errors['min'].min}`;
      }
      if (field.errors['max']) {
        return `${this.getFieldLabel(fieldName)} ne peut pas dépasser ${field.errors['max'].max}`;
      }
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      nom: "La désignation",
      fournisseurId: 'Le fournisseur',
      tvaId: 'Le taux TVA',
      prix: 'Le prix',
      familleId: 'La famille'
    };
    return labels[fieldName] || fieldName;
  }

  private markFormGroupTouched() {
    Object.keys(this.articleForm.controls).forEach(key => {
      const control = this.articleForm.get(key);
      control?.markAsTouched();
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.articleForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getFormTitle(): string {
    return this.articleToEdit ? "Modifier l'article" : "Nouvel Article";
  }

  getSubmitButtonText(): string {
    return this.articleToEdit ? 'Mettre à jour' : 'Créer';
  }
} 