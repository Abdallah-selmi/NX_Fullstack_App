-- Migration pour créer la table factures
-- Date: 2024-12-19
-- Description: Création de la table factures avec toutes les colonnes nécessaires

CREATE TABLE factures (
  id VARCHAR(36) PRIMARY KEY,
  numero VARCHAR(50) UNIQUE NOT NULL,
  date DATE NOT NULL,
  type_destinataire ENUM('client', 'fournisseur') NOT NULL,
  destinataire_id VARCHAR(36) NOT NULL,
  destinataire_nom VARCHAR(255) NOT NULL,
  adresse TEXT,
  matricule_fiscal VARCHAR(50),
  registre_commerce VARCHAR(50),
  sous_total_ht DECIMAL(10,3) DEFAULT 0,
  total_remise DECIMAL(10,3) DEFAULT 0,
  total_ht DECIMAL(10,3) DEFAULT 0,
  total_tva DECIMAL(10,3) DEFAULT 0,
  timbre_fiscal DECIMAL(10,3) DEFAULT 1,
  total_ttc DECIMAL(10,3) DEFAULT 0,
  observations TEXT,
  status ENUM('brouillon', 'en attente', 'payée', 'annulée') DEFAULT 'brouillon',
  date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  date_modification TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table pour les lignes de facture
CREATE TABLE lignes_facture (
  id VARCHAR(36) PRIMARY KEY,
  facture_id VARCHAR(36) NOT NULL,
  article_id VARCHAR(36) NOT NULL,
  designation VARCHAR(255) NOT NULL,
  quantite INT NOT NULL,
  prix_unitaire DECIMAL(10,3) NOT NULL,
  remise DECIMAL(5,2) DEFAULT 0,
  tva_id VARCHAR(36) NOT NULL,
  prix_total DECIMAL(10,3) NOT NULL,
  date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (facture_id) REFERENCES factures(id) ON DELETE CASCADE,
  FOREIGN KEY (article_id) REFERENCES articles(id),
  FOREIGN KEY (tva_id) REFERENCES tva(id)
);

-- Index pour améliorer les performances
CREATE INDEX idx_factures_numero ON factures(numero);
CREATE INDEX idx_factures_date ON factures(date);
CREATE INDEX idx_factures_type_destinataire ON factures(type_destinataire);
CREATE INDEX idx_factures_status ON factures(status);
CREATE INDEX idx_factures_destinataire_id ON factures(destinataire_id);
CREATE INDEX idx_lignes_facture_facture_id ON lignes_facture(facture_id); 