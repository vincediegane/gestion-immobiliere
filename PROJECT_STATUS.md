# Gestion Immobiliere SaaS - Etat du Projet

## Position actuelle

Le projet est entre **MVP demo client** et **professionnalisation V2**.

Le backend, le frontend, PostgreSQL, l'authentification JWT, les migrations Flyway et les principales fonctionnalites metier sont presents.

## Fonctionnalites implementees

### Backend

- Authentification JWT avec roles `PLATFORM_SUPERADMIN`, `ORG_ADMIN`, `MANAGER`, `OWNER`, `TENANT` et compatibilite des anciens roles `ADMIN`/`GESTIONNAIRE`.
- Isolation applicative par `organization_id`.
- Scoping applicatif des portails proprietaire et locataire.
- Modules Owner, Property, Unit, Tenant, Lease, Billing/Payment, Receipt, Reminder et Dashboard.
- Images principales sur les biens immobiliers.
- Documents rattaches aux contrats de bail via metadonnees et lien document.
- Generation idempotente des echeances mensuelles manquantes.
- Paiements avec verrou pessimiste de l'echeance et cle d'idempotence.
- Un seul bail actif par unite via validation applicative et contrainte SQL.
- Quittance PDF pour les echeances soldees.
- Preparation de lien WhatsApp sans envoi automatique.
- Documentation OpenAPI/Swagger.
- Tests unitaires backend.

### Frontend

- Authentification.
- Dashboard.
- CRUD principaux.
- Selection des relations par listes/autocomplete.
- Navigation responsive.
- Interface modernisee avec Tailwind CSS et Material UI.

### Infrastructure

- Docker Compose.
- PostgreSQL non expose sur l'hote par defaut.
- Backend et frontend buildables en conteneurs.
- Migrations Flyway `V1` a `V9`, dont un seed local de demonstration, les profils professionnels V2, les images de biens et les documents de bail.
- Secrets obligatoires via variables d'environnement.

## Sprint V2-01 applique

- Ajout du role plateforme `PLATFORM_SUPERADMIN`.
- Remplacement fonctionnel des profils internes par `ORG_ADMIN` et `MANAGER`.
- Ajout des comptes `OWNER` et `TENANT` rattaches respectivement a un proprietaire ou a un locataire.
- Ajout des claims JWT `owner_id` et `tenant_id`.
- Restriction backend des lectures selon le role connecte : un proprietaire voit ses biens, unites, locataires lies, baux, echeances et dashboard ; un locataire voit ses baux/echeances/dashboard.
- Restriction backend des ecritures : les roles portail ne creent, modifient ni suppriment les donnees metier.
- Adaptation frontend : menus et actions visibles selon le role connecte.

## Refonte frontend et documents appliquee

- Remplacement de la liste simple des biens par une grille de cards avec image, type, statut, ville et actions.
- Ajout d'un champ `imageUrl` sur les biens.
- Ajout d'un espace Documents accessible depuis la navigation.
- Ajout de documents de bail typés : contrat, avenant, piece d'identite, justificatif de paiement ou autre.
- Les documents sont scopes par bail et par organisation, avec lecture possible selon les droits deja appliques aux baux.
- Les profils internes peuvent ajouter et archiver des documents ; les profils portail restent en consultation.

## Stabilisation appliquee

- Paiements concurrents proteges par verrou transactionnel pessimiste.
- Idempotence de paiement renforcee : une meme cle avec un contenu different est refusee.
- Scheduler multi-organisation sans dependance au contexte HTTP.
- Traitement scheduler isole par organisation.
- Rattrapage des echeances historiques pour baux actifs et termines.
- Terminaison de bail refusee si date future ou anterieure au debut.
- Dashboard : les impayes comptent uniquement les echeances echues non soldees.
- React Router mis a jour pour supprimer les vulnerabilites npm connues.

## Dettes restantes avant pilote client

- Ajouter des tests d'integration PostgreSQL/Testcontainers pour la concurrence paiement, Flyway et l'isolation multi-tenant.
- Revalider le statut utilisateur/organisation pendant la vie du JWT ou raccourcir fortement la duree du jeton.
- Ajouter rate limiting sur `/api/auth/login`.
- Versionner l'API en `/api/v1` ou documenter explicitement le maintien temporaire de `/api`.
- Ajouter snapshot des donnees de quittance pour rendre les PDF historiques immuables.
- Ajouter une politique CSP et des en-tetes de securite Nginx.
- Decouper le bundle frontend si la taille devient un probleme.
- Construire les vrais ecrans dedies portail proprietaire et portail locataire.
- Ajouter les APIs d'administration plateforme pour exploiter pleinement `PLATFORM_SUPERADMIN`.
- Ajouter un endpoint lecture/telechargement quittance compatible portail, sans action `POST`.
- Remplacer les liens `documentUrl` par un stockage de fichiers securise avec antivirus, controle de taille/type MIME et URLs signees.
- Ajouter une galerie multi-images par bien avec ordre, image principale et images publiques/privees.
- Lancer le chantier conformite juridique des contrats Senegal dans un sprint dedie.

## Parcours demo a revalider

```txt
Owner
 -> Property
 -> Unit
 -> Tenant
 -> Lease
 -> Payment
 -> Receipt PDF
 -> Dashboard
```
