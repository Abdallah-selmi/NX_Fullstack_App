# MagAdmin Fullstack Application

Une application fullstack moderne construite avec Nx, Angular et NestJS pour la gestion administrative.

## 🏗️ Architecture

Ce projet utilise une architecture monorepo avec Nx pour gérer efficacement :

- **Frontend** : Angular 20+ avec TypeScript
- **Backend** : NestJS avec TypeScript
- **Shared Models** : Librairie partagée pour les DTOs, Models et ApiResponse

## 📁 Structure du Projet

```
├── apps/
│   ├── Angular_FrontEnd/     # Application Angular (Frontend)
│   └── api/                  # Application NestJS (Backend)
├── shared-models/            # Librairie partagée
├── dist/                     # Builds de production
└── .github/workflows/        # CI/CD avec GitHub Actions
```

## 🚀 Démarrage Rapide

### Prérequis

- Node.js 20+ (voir `.nvmrc`)
- npm 9+

### Installation

```bash
# Cloner le repository
git clone <repository-url>
cd MagAdmin_fullstack_app

# Installer les dépendances
npm install

# Construire la librairie partagée
nx build shared-models

# Démarrer le backend
npm run serve:backend

# Démarrer le frontend (dans un autre terminal)
npm run serve:frontend
```

## 📜 Scripts Disponibles

### Développement
```bash
npm run serve:frontend    # Démarrer le frontend Angular
npm run serve:backend     # Démarrer le backend NestJS
npm run serve:all         # Démarrer les deux applications
```

### Build
```bash
npm run build             # Construire tous les projets
npm run build:affected    # Construire seulement les projets affectés
```

### Tests
```bash
npm run test              # Lancer tous les tests
npm run test:affected     # Lancer les tests des projets affectés
```

### Linting
```bash
npm run lint              # Vérifier le code avec ESLint
npm run lint:affected     # Linter seulement les projets affectés
npm run lint:fix          # Corriger automatiquement les erreurs ESLint
```

### Analyse
```bash
npm run graph             # Ouvrir le graphe de dépendances
npm run dep-graph         # Générer le graphe de dépendances
npm run affected:graph    # Voir l'impact des changements
```

### Maintenance
```bash
npm run clean             # Nettoyer les caches et builds
npm run format            # Formater le code avec Prettier
```

## 🏷️ Tags des Projets

Les projets sont organisés avec des tags pour une meilleure gestion :

- **Frontend** : `type:app`, `scope:frontend`, `framework:angular`
- **Backend** : `type:app`, `scope:backend`, `framework:nestjs`
- **Shared Models** : `type:lib`, `scope:shared`, `npm:private`

## 🔧 Configuration

### ESLint
Configuration centralisée avec règles Nx pour :
- Enforcing module boundaries
- Validation des dépendances entre projets
- Standards de code TypeScript/Angular

### Jest
Configuration optimisée avec :
- Couverture de code (70% minimum)
- Rapports JUnit pour CI/CD
- Support Angular avec jest-preset-angular

### CI/CD
Pipeline GitHub Actions avec :
- Tests et linting parallèles
- Build des applications
- Audit de sécurité
- Validation de la structure Nx
- Déploiement automatique

## 📊 Métriques et Qualité

- **Couverture de code** : 70% minimum
- **Linting** : ESLint avec règles strictes
- **Tests** : Jest avec rapports détaillés
- **Sécurité** : Audit automatique des dépendances

## 🔄 Workflow de Développement

1. **Feature Branch** : Créer une branche depuis `develop`
2. **Développement** : Utiliser `nx affected` pour optimiser les builds
3. **Tests** : Les tests s'exécutent automatiquement sur les changements
4. **Review** : Pull Request avec validation CI/CD
5. **Merge** : Intégration dans `develop` puis `master`

## 📚 Documentation

- [Documentation Nx](https://nx.dev)
- [Guide Angular](https://angular.io/docs)
- [Guide NestJS](https://docs.nestjs.com)

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.