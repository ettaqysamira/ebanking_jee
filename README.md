# Projet E-Banking & Assistant IA (RAG + Telegram)

Ce projet est une application complète de gestion bancaire intégrant un backend Spring Boot sécurisé, un client web Angular moderne avec tableau de bord (Chart.js), et un chatbot IA basé sur le RAG  connecté à Telegram et intégré dans l'interface web.

---

## Table des Matières

1. [Architecture Globale](#-architecture-globale)
2. [Vérification des Exigences du Projet](#-vérification-des-exigences-du-projet)
3. [Détail des Fonctionnalités Supplémentaires](#-détail-des-fonctionnalités-supplémentaires)
4. [Structure du Projet](#-structure-du-projet)
5. [Guide de Démarrage Rapide](#-guide-de-démarrage-rapide)
6. [Documentation des Services REST (Swagger)](#-documentation-des-services-rest-swagger)

---

##  Architecture Globale

L'application est découpée en plusieurs composants indépendants communiquant via des APIs REST :

*   **Backend Principal (Port 8085)** : Expose les APIs REST sécurisées avec Spring Security et JWT. Il s'appuie sur une base de données H2 (en mémoire) via JPA/Hibernate.
*   **Serveur MCP (Port 8989)** : Un serveur de protocole de contexte de modèle (Model Context Protocol) pour exposer les outils de l'agent IA.
*   **Chatbot Telegram & RAG (Port 8087)** : Gère le chatbot IA en s'appuyant sur Spring AI, OpenAI GPT-4o, et un Vector Store (chargé avec le document `RAG.pdf` pour le RAG). Il sert également d'API de chat pour l'interface Angular et de webhook pour Telegram.
*   **Client Angular (Port 4200)** : Une interface web moderne d'administration bancaire, contenant le tableau de bord avec Chart.js, la gestion des clients, des comptes et l'intégration du Chatbot IA.

---

## Vérification des Exigences du Projet

Voici comment chaque partie demandée par le professeur est implémentée dans la base de code :

### Partie 1 : Backend (Spring Boot 3)
*   **Projet Spring Boot** : Initialisé sous Spring Boot `3.3.4` (Java 21) dans [`ebanking-backend/ebanking-backend`](./ebanking-backend/ebanking-backend).
*   **Entités JPA** : `Customer`, `BankAccount`, `SavingAccount`, `CurrentAccount` et `AccountOperation` définies dans [`entities`](./ebanking-backend/ebanking-backend/src/main/java/org/exemple/ebanking_backend/entities).
*   **Interfaces JPA Repository** : Implémentées avec Spring Data JPA dans [`repositories`](./ebanking-backend/ebanking-backend/src/main/java/org/exemple/ebanking_backend/repositories) (`CustomerRepository`, `BankAccountRepository`, `AccountOperationRepository`).
*   **Couche Service & DTOs** : Gérées dans [`services`](./ebanking-backend/ebanking-backend/src/main/java/org/exemple/ebanking_backend/services) (`BankAccountService` et `BankAccountServiceImpl`) et [`dtos`](./ebanking-backend/ebanking-backend/src/main/java/org/exemple/ebanking_backend/dtos) pour assurer une séparation propre.
*   **RestController** : APIs REST exposées par [`CustomerRestController.java`](./ebanking-backend/ebanking-backend/src/main/java/org/exemple/ebanking_backend/web/CustomerRestController.java) et [`BankAccountRestAPI.java`](./ebanking-backend/ebanking-backend/src/main/java/org/exemple/ebanking_backend/web/BankAccountRestAPI.java).
*   **Swagger/OpenAPI** : Intégration de SpringDoc OpenAPI Starter `2.1.0` comme demandé. Configuré et prêt pour les tests.

### Partie 2 : Client Angular
*   Développé sous la forme d'un projet Angular complet dans [`digital-banking-web/digital-banking-web`](./digital-banking-web/digital-banking-web).
*   Comprend la navigation par routeur (`AppRoutingModule`), des services pour communiquer avec le backend, et des templates conviviaux basés sur Bootstrap.

### Partie 3 : Sécurité (Spring Security & JWT)
*   **Authentification JWT** : Implémentée côté backend dans le package `security` avec :
    *   [`SecurityConfig`](./ebanking-backend/ebanking-backend/src/main/java/org/exemple/ebanking_backend/security/config/SecurityConfig.java) pour configurer les règles d'accès.
    *   [`JwtUtil`](./ebanking-backend/ebanking-backend/src/main/java/org/exemple/ebanking_backend/security/jwt/JwtUtil.java) pour la génération, validation et extraction des tokens.
    *   [`JwtAuthFilter`](./ebanking-backend/ebanking-backend/src/main/java/org/exemple/ebanking_backend/security/jwt/JwtAuthFilter.java) pour intercepter et authentifier chaque requête REST.
*   **Client Web Sécurisé** : L'application Angular dispose de composants de connexion (`LoginComponent`), d'un guard de route (`AuthGuard`) pour empêcher les accès non autorisés, et d'un intercepteur (`AppHttpInterceptor`) pour ajouter automatiquement le token JWT à chaque requête sortante.

### Partie 4 : Chatbot AI (RAG & Telegram)
*   **Projet dédié** : Développé dans le module [`chatbot-telegram/chatbot-telegram`](./chatbot-telegram/chatbot-telegram) basé sur **Spring AI**.
*   **Intégration du RAG** : 
    *   Utilisation de `SimpleVectorStore` et `PagePdfDocumentReader` pour lire et indexer un fichier PDF (situé dans `resources/pdfs/RAG.pdf`).
    *   Configuration d'un `AIAgent` avec un `QuestionAnswerAdvisor` lié au Vector Store pour baser les réponses de l'IA sur le document fourni (RAG).
*   **Client Telegram** : Implémenté via [`TelegramBot.java`](./chatbot-telegram/chatbot-telegram/src/main/java/net/samira/chatbot/telegram/TelegramBot.java) qui écoute les messages des utilisateurs, consulte l'IA et renvoie les réponses sur Telegram.
*   **Clé OpenAI** : Configurée en toute sécurité dans le fichier `application.properties` local avec le modèle `gpt-4o`.

### Partie 5 : Intégration du Chatbot dans l'application web
*   Le chatbot est disponible directement dans le client Angular via un composant interactif flottant ([`chatbot`](./digital-banking-web/digital-banking-web/src/app/chatbot)). Il communique en temps réel avec le service RAG.

---

##  Détail des Fonctionnalités Supplémentaires

Pour valoriser le projet et répondre aux demandes avancées du professeur, plusieurs fonctionnalités importantes ont été ajoutées :

1.  **Gestion complète des Clients** :
    *   Ajout de nouveaux clients via un formulaire Angular (`NewCustomerComponent`).
    *   Recherche de clients par mot-clé en temps réel.
    *   **Édition en ligne** (modification du nom/email directement dans le tableau des clients).
    *   Suppression sécurisée avec confirmation.
2.  **Gestion et Administration des Comptes** :
    *   Consultation détaillée des comptes avec historique paginé des opérations (débits/crédits).
    *   Possibilité de créer dynamiquement de nouveaux comptes (comptes courants avec découvert, comptes épargne avec taux d'intérêt) directement depuis le profil d'un client dans Angular (`CustomerAccountsComponent`).
    *   Exécution des opérations financières directement depuis l'interface (Débit, Crédit et Virement de compte à compte).
3.  **Traçabilité des Opérations (Audit)** :
    *   Chaque entité (`Customer`, `BankAccount`, `Customer`, `AccountOperation`) dispose d'un attribut `createdBy` en base de données.
    *   Lors de l'enregistrement, l'identifiant de l'utilisateur authentifié (via le contexte Spring Security) est automatiquement récupéré et persisté.
4.  **Changement de mot de passe utilisateur** :
    *   Un utilisateur authentifié peut modifier son mot de passe directement depuis la page de profil.
    *   L'opération est sécurisée côté backend par le biais de l'API `/auth/change-password` et validée côté frontend par comparaison des champs.
5.  **Tableau de Bord interactif (Dashboard - ChartJS)** :
    *   Création d'une vue statistique complète (`DashboardComponent`) affichant :
        *   Des KPI (nombre total de clients, total des comptes, solde global, volume des transactions).
        *   Un graphique **doughnut** représentant la répartition des comptes (Courant vs Épargne).
        *   Un graphique **barres** comparant les volumes totaux des opérations de Crédit vs Débit.
    *   Utilisation directe de la bibliothèque **Chart.js** pour des rendus fluides et esthétiques.

---





## Documentation des Services REST (Swagger)

Une fois le backend démarré, la documentation interactive Swagger est accessible à l'adresse suivante :
*   **Swagger UI** : [http://localhost:8085/swagger-ui/index.html](http://localhost:8085/swagger-ui/index.html)

Vous pouvez y tester tous les contrôleurs REST et observer le schéma de sécurité JWT requis pour les endpoints protégés.
