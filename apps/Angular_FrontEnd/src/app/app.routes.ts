import { Routes } from '@angular/router';
import { Accueil } from '../Global_Style/Accueil/Accueil';
import { ClientTab } from '../client/client-tab/client-tab';
import { FournisseurTab } from '../fournisseur/fournisseur-tab/fournisseur-tab';
import { TvaTab } from '../tva/tva-tab/tva-tab';
import { FamilleArticleTab } from '../famille-article/famille-article-tab/famille-article-tab';
import { ArticleTab } from '../article/article-tab/article-tab';
import { FactureMainComponent } from '../Facture/facture-main/facture-main';
import { NvFactureComponent } from '../Facture/nouvelle-facture/nv-facture';
import { FactureErgtComponent } from '../Facture/facture-enrigistrer/facture-ergt';

export const routes: Routes = [
  { path: '', component: Accueil },
  { path: 'accueil', component: Accueil },
  { path: 'client', component: ClientTab },
  { path: 'fournisseur', component: FournisseurTab},
  { path: 'tva', component: TvaTab},
  { path: 'famille-article', component: FamilleArticleTab},
  { path: 'article', component: ArticleTab},
  { path: 'facture', component: FactureMainComponent },
  { path: 'facture/nouvelle', component: NvFactureComponent },
  { path: 'facture/enregistrees', component: FactureErgtComponent }
];