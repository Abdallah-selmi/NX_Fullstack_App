// ✅ Importation des décorateurs de validation de la bibliothèque 'class-validator'
// Ces décorateurs permettent de valider les données automatiquement à l'aide d'annotations.
import {
  IsEmail,     // Vérifie que la valeur est un email valide
  IsNotEmpty,  // Vérifie que le champ n’est pas vide
  IsOptional,  // Indique que le champ est optionnel
  IsString,    // Vérifie que la valeur est une chaîne de caractères
  MinLength,   // Longueur minimale d'une chaîne
  MaxLength    // Longueur maximale d'une chaîne
} from 'class-validator';


// ✅ Classe pour la création d’un client
// Elle définit les champs requis et leur validation
export class CreateClientDto {
  @IsNotEmpty()     // Le champ ne doit pas être vide
  @IsString()       // Le champ doit être une chaîne de caractères
  nom!: string;     // Nom du client (obligatoire)

  @IsNotEmpty()
  @IsString()
  prenom!: string;  // Prénom du client (obligatoire)

  @IsNotEmpty()
  @IsEmail()        // Vérifie que l'email est au bon format (ex : test@gmail.com)
  email!: string;   // Email du client (obligatoire)

  @IsNotEmpty()
  @IsString()
  @MinLength(8)     // Le numéro de téléphone doit faire exactement 8 caractères
  @MaxLength(8)
  telephone!: string;

  @IsOptional()     // Champ non obligatoire
  @IsString()
  adresse?: string; // Adresse du client (optionnel)

  @IsOptional()
  @IsString()
  ville?: string;   // Ville (optionnel)

  @IsOptional()
  @IsString()
  codePostal?: string;  // Code postal (optionnel)

  @IsOptional()
  @IsString()
  pays?: string;     // Pays (optionnel)

  @IsOptional()
  @IsString()
  statut?: string;   // Statut du client (ex : actif/inactif) (optionnel)

  @IsOptional()
  @IsString()
  notes?: string;    // Notes ou remarques sur le client (optionnel)
}


// ✅ Classe pour la mise à jour d’un client
// Elle reprend les mêmes champs que CreateClientDto mais tous sont optionnels,
// car on peut modifier un seul champ à la fois.
export class UpdateClientDto {
  @IsOptional()
  @IsString()
  nom?: string;

  @IsOptional()
  @IsString()
  prenom?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(8)
  telephone?: string;

  @IsOptional()
  @IsString()
  adresse?: string;

  @IsOptional()
  @IsString()
  ville?: string;

  @IsOptional()
  @IsString()
  codePostal?: string;

  @IsOptional()
  @IsString()
  pays?: string;

  @IsOptional()
  @IsString()
  statut?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
