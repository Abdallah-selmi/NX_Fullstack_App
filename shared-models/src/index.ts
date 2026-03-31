// ✅ Exporte tout le contenu du fichier `client.model.ts`
// Ce fichier contient l'interface `IClient`, représentant la structure d'un client
export * from './lib/model/client.model';


// ✅ Exporte tout le contenu du fichier `client.dto.ts`
// Ce fichier contient les DTOs (CreateClientDto, UpdateClientDto) utilisés côté backend pour valider les données entrantes
export * from './lib/dto/client.dto';


// ✅ Exporte l'objet `ApiResponse` (typiquement un wrapper générique)
// Cela permet de normaliser toutes les réponses HTTP du backend (succès, message, data)
export * from './lib/api-response';


// ✅ Exporte d'autres modèles ou interfaces partagées supplémentaires
// Ce fichier peut contenir des types transversaux comme des enums, interfaces utilitaires, etc.
export * from './lib/shared-models';


// ✅ Exporte tout le contenu du fichier `fournisseur.model.ts`
// Contient l'interface `IFournisseur` pour représenter les fournisseurs dans le front et le back
export * from './lib/model/fournisseur.model';


// ✅ Exporte les DTOs liés aux fournisseurs (`CreateFournisseurDto`, `UpdateFournisseurDto`, etc.)
// Utilisé côté backend pour valider les données fournies pour un fournisseur
export * from './lib/dto/fournisseur.dto';

// ✅ Exporte tout le contenu du fichier `tva.model.ts`
// Contient l'interface `ITva` pour représenter les TVA dans le front et le back
export * from './lib/model/tva.model';

// ✅ Exporte les DTOs liés aux TVA (`CreateTvaDto`, `UpdateTvaDto`, etc.)
// Utilisé côté backend pour valider les données fournies pour une TVA
export * from './lib/dto/tva.dto';

// ✅ Exporte tout le contenu du fichier `famille-article.model.ts`
// Contient l'interface `IFamilleArticle` pour représenter les familles d'articles dans le front et le back
export * from './lib/model/famille-article.model';

// ✅ Exporte les DTOs liés aux familles d'articles (`CreateFamilleArticleDto`, `UpdateFamilleArticleDto`, etc.)
// Utilisé côté backend pour valider les données fournies pour une famille d'article
export * from './lib/dto/famille-article.dto';

export * from './lib/model/article.model';
export * from './lib/dto/article.dto';

export * from './lib/model/facture.model';
export * from './lib/dto/facture.dto';

// ✅ Exporte l'enum StatutFacture pour la gestion des statuts
export { StatutFacture } from './lib/model/facture.model';
