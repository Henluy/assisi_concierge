/**
 * Centralized Translation System for Assisi Concierge
 * 
 * Supports: French (fr), English (en), Italian (it), German (de), Spanish (es)
 * Now uses separate JSON files for each locale for better maintainability.
 */

// Import locale files
import frLocale from '@/locales/fr.json';
import enLocale from '@/locales/en.json';
import itLocale from '@/locales/it.json';
import deLocale from '@/locales/de.json';
import esLocale from '@/locales/es.json';

export type Language = 'fr' | 'en' | 'it' | 'de' | 'es';

export const SUPPORTED_LANGUAGES: Language[] = ['fr', 'en', 'it', 'de', 'es'];

export const FLAGS: Record<Language, string> = {
    fr: '🇫🇷',
    en: '🇬🇧',
    it: '🇮🇹',
    de: '🇩🇪',
    es: '🇪🇸'
};

export const LANGUAGE_NAMES: Record<Language, string> = {
    fr: 'Français',
    en: 'English',
    it: 'Italiano',
    de: 'Deutsch',
    es: 'Español'
};

// Locale data indexed by language
const locales: Record<Language, typeof frLocale> = {
    fr: frLocale,
    en: enLocale,
    it: itLocale,
    de: deLocale,
    es: esLocale
};

// Translation keys organized by page/component
export const translations = {
    // Common / Shared
    common: {
        backHome: { fr: '← Retour', en: '← Back', it: '← Indietro', de: '← Zurück', es: '← Volver' },
        loading: { fr: 'Chargement...', en: 'Loading...', it: 'Caricamento...', de: 'Laden...', es: 'Cargando...' },
        error: { fr: 'Erreur', en: 'Error', it: 'Errore', de: 'Fehler', es: 'Error' },
        save: { fr: 'Enregistrer', en: 'Save', it: 'Salva', de: 'Speichern', es: 'Guardar' },
        cancel: { fr: 'Annuler', en: 'Cancel', it: 'Annulla', de: 'Abbrechen', es: 'Cancelar' },
        search: { fr: 'Rechercher...', en: 'Search...', it: 'Cerca...', de: 'Suchen...', es: 'Buscar...' },
        all: { fr: 'Tous', en: 'All', it: 'Tutti', de: 'Alle', es: 'Todos' },
        askConcierge: { fr: 'Parler au Concierge', en: 'Talk to Concierge', it: 'Parla col Concierge', de: 'Mit Concierge sprechen', es: 'Hablar con el Conserje' },
        askPlaceholder: { fr: 'Chiedimi qualsiasi cosa su Assisi...', en: 'Ask me anything about Assisi...', it: 'Chiedimi qualsiasi cosa su Assisi...', de: 'Fragen Sie mich alles über Assisi...', es: 'Pregúntame cualquier cosa sobre Asís...' }
    },

    // Auth Page
    auth: {
        welcomeBack: { fr: 'Bon retour', en: 'Welcome Back', it: 'Bentornato', de: 'Willkommen zurück', es: 'Bienvenido' },
        welcome: { fr: 'Bienvenue', en: 'Welcome', it: 'Benvenuto', de: 'Willkommen', es: 'Bienvenido' },
        loginSubtitle: { fr: 'Accédez à votre journal de voyage', en: 'Access your travel diary', it: 'Accedi al tuo diario di viaggio', de: 'Zugang zu Ihrem Reisetagebuch', es: 'Accede a tu diario de viaje' },
        registerSubtitle: { fr: 'Créez votre profil voyageur', en: 'Create your traveler profile', it: 'Crea il tuo profilo viaggiatore', de: 'Erstellen Sie Ihr Reiseprofil', es: 'Crea tu perfil de viajero' },
        login: { fr: 'Connexion', en: 'Login', it: 'Accedi', de: 'Anmelden', es: 'Iniciar sesión' },
        register: { fr: 'Inscription', en: 'Sign Up', it: 'Registrati', de: 'Registrieren', es: 'Registrarse' },
        email: { fr: 'Email', en: 'Email', it: 'Email', de: 'E-Mail', es: 'Correo electrónico' },
        password: { fr: 'Mot de passe', en: 'Password', it: 'Password', de: 'Passwort', es: 'Contraseña' },
        magicLink: { fr: 'Lien Magique', en: 'Magic Link', it: 'Link Magico', de: 'Magischer Link', es: 'Enlace Mágico' },
        sendMagicLink: { fr: 'Envoyer le lien', en: 'Send Link', it: 'Invia Link', de: 'Link senden', es: 'Enviar enlace' },
        createAccount: { fr: 'Créer un compte', en: 'Create Account', it: 'Crea Account', de: 'Konto erstellen', es: 'Crear cuenta' },
        processing: { fr: 'Traitement...', en: 'Processing...', it: 'Elaborazione...', de: 'Verarbeitung...', es: 'Procesando...' },
        magicLinkSent: { fr: '✅ Lien envoyé ! Vérifiez votre email.', en: '✅ Link sent! Check your email.', it: '✅ Link inviato! Controlla la tua email.', de: '✅ Link gesendet! Prüfen Sie Ihre E-Mail.', es: '✅ Enlace enviado! Revisa tu correo.' },
        confirmEmail: { fr: '✅ Vérifiez votre email pour confirmer.', en: '✅ Check your email to confirm.', it: '✅ Controlla la tua email per confermare.', de: '✅ Prüfen Sie Ihre E-Mail zur Bestätigung.', es: '✅ Revisa tu correo para confirmar.' },
        pendingApproval: { fr: '⏳ Votre compte est en attente d\'approbation par un administrateur.', en: '⏳ Your account is pending approval by an administrator.', it: '⏳ Il tuo account è in attesa di approvazione da parte di un amministratore.', de: '⏳ Ihr Konto wartet auf die Genehmigung durch einen Administrator.', es: '⏳ Tu cuenta está pendiente de aprobación por un administrador.' },
        continueWithGoogle: { fr: 'Continuer avec Google', en: 'Continue with Google', it: 'Continua con Google', de: 'Weiter mit Google', es: 'Continuar con Google' }
    },

    // Map Page
    map: {
        title: { fr: 'Carte Interactive', en: 'Interactive Map', it: 'Mappa Interattiva', de: 'Interaktive Karte', es: 'Mapa Interactivo' },
        placesToDiscover: { fr: 'lieux à découvrir', en: 'places to discover', it: 'luoghi da scoprire', de: 'Orte zu entdecken', es: 'lugares por descubrir' },
        searchPlace: { fr: 'Rechercher un lieu...', en: 'Search a place...', it: 'Cerca un luogo...', de: 'Ort suchen...', es: 'Buscar un lugar...' },
        getDirections: { fr: 'Obtenir l\'itinéraire', en: 'Get Directions', it: 'Ottieni Indicazioni', de: 'Route abrufen', es: 'Obtener direcciones' },
        askAI: { fr: 'Demander à l\'IA', en: 'Ask the AI', it: 'Chiedi all\'AI', de: 'KI fragen', es: 'Preguntar a la IA' }
    },

    // Chat Page
    chat: {
        title: { fr: 'Concierge IA', en: 'AI Concierge', it: 'Concierge IA', de: 'KI-Concierge', es: 'Conserje IA' },
        placeholder: { fr: 'Posez votre question sur Assise...', en: 'Ask your question about Assisi...', it: 'Fai la tua domanda su Assisi...', de: 'Stellen Sie Ihre Frage zu Assisi...', es: 'Haz tu pregunta sobre Asís...' },
        send: { fr: 'Envoyer', en: 'Send', it: 'Invia', de: 'Senden', es: 'Enviar' },
        thinking: { fr: 'Réflexion en cours...', en: 'Thinking...', it: 'Sto pensando...', de: 'Denke nach...', es: 'Pensando...' },
        saveToFavorites: { fr: 'Sauvegarder', en: 'Save', it: 'Salva', de: 'Speichern', es: 'Guardar' },
        welcomeMessage: { fr: 'Bonjour ! Je suis votre concierge IA pour Assise. Comment puis-je vous aider ?', en: 'Hello! I\'m your AI concierge for Assisi. How can I help you?', it: 'Ciao! Sono il tuo concierge IA per Assisi. Come posso aiutarti?', de: 'Hallo! Ich bin Ihr KI-Concierge für Assisi. Wie kann ich Ihnen helfen?', es: '¡Hola! Soy tu conserje IA para Asís. ¿Cómo puedo ayudarte?' }
    },

    // My Travels / Traveler Hub
    myTravels: {
        title: { fr: 'Mon Espace Voyage', en: 'My Travel Hub', it: 'Il Mio Hub Viaggio', de: 'Mein Reise-Hub', es: 'Mi Centro de Viaje' },
        subtitle: { fr: 'Vos favoris et conversations', en: 'Your favorites and conversations', it: 'I tuoi preferiti e conversazioni', de: 'Ihre Favoriten und Gespräche', es: 'Tus favoritos y conversaciones' },
        favorites: { fr: 'Mes Favoris', en: 'My Favorites', it: 'I Miei Preferiti', de: 'Meine Favoriten', es: 'Mis Favoritos' },
        chatHistory: { fr: 'Historique des Chats', en: 'Chat History', it: 'Cronologia Chat', de: 'Chat-Verlauf', es: 'Historial de Chats' },
        noFavorites: { fr: 'Aucun favori pour le moment', en: 'No favorites yet', it: 'Nessun preferito ancora', de: 'Noch keine Favoriten', es: 'Sin favoritos aún' },
        noChats: { fr: 'Aucune conversation', en: 'No conversations yet', it: 'Nessuna conversazione', de: 'Noch keine Gespräche', es: 'Sin conversaciones' },
        startChatting: { fr: 'Commencer à discuter', en: 'Start chatting', it: 'Inizia a chattare', de: 'Chat starten', es: 'Comenzar a chatear' },
        logout: { fr: 'Déconnexion', en: 'Logout', it: 'Esci', de: 'Abmelden', es: 'Cerrar sesión' }
    },

    // Dashboard (Merchant)
    dashboard: {
        title: { fr: 'Tableau de Bord', en: 'Dashboard', it: 'Dashboard', de: 'Dashboard', es: 'Panel de Control' },
        welcome: { fr: 'Bienvenue', en: 'Welcome', it: 'Benvenuto', de: 'Willkommen', es: 'Bienvenido' },
        stats: { fr: 'Statistiques', en: 'Statistics', it: 'Statistiche', de: 'Statistiken', es: 'Estadísticas' },
        referrals: { fr: 'Références', en: 'Referrals', it: 'Referenze', de: 'Empfehlungen', es: 'Referencias' },
        revenue: { fr: 'Revenus', en: 'Revenue', it: 'Ricavi', de: 'Einnahmen', es: 'Ingresos' },
        recentActivity: { fr: 'Activité Récente', en: 'Recent Activity', it: 'Attività Recente', de: 'Letzte Aktivität', es: 'Actividad Reciente' }
    },

    // Login Page (Merchant)
    login: {
        title: { fr: 'Espace Commerçant', en: 'Merchant Area', it: 'Area Commercianti', de: 'Händlerbereich', es: 'Área de Comerciantes' },
        subtitle: { fr: 'Accédez à votre tableau de bord', en: 'Access your dashboard', it: 'Accedi alla tua dashboard', de: 'Zugang zu Ihrem Dashboard', es: 'Accede a tu panel' },
        chooseMethod: { fr: 'Choisissez votre méthode de connexion', en: 'Choose your login method', it: 'Scegli come accedere', de: 'Wählen Sie Ihre Anmeldemethode', es: 'Elige tu método de acceso' },
        noAccount: { fr: 'Pas encore de compte ?', en: 'No account yet?', it: 'Non hai ancora un account?', de: 'Noch kein Konto?', es: '¿Sin cuenta aún?' },
        createPartner: { fr: 'Créer un compte partenaire', en: 'Create a partner account', it: 'Crea un account partner', de: 'Partnerkonto erstellen', es: 'Crear cuenta de socio' }
    },

    // Auth Callback Page
    callback: {
        title: { fr: 'Finaliser Connexion', en: 'Finalize Login', it: 'Finalizza Accesso', de: 'Anmeldung abschließen', es: 'Finalizar sesión' },
        aboutToSignIn: { fr: 'Vous êtes sur le point de vous connecter.', en: 'You are about to sign in.', it: 'Stai per accedere al tuo account.', de: 'Sie sind im Begriff, sich anzumelden.', es: 'Estás a punto de iniciar sesión.' },
        clickToFinalize: { fr: 'Cliquez ci-dessous pour sécuriser votre session.', en: 'Click below to secure your session.', it: 'Clicca sotto per rendere sicura la tua sessione.', de: 'Klicken Sie unten, um Ihre Sitzung zu sichern.', es: 'Haz clic abajo per asegurar tu sesión.' },
        finalizeBtn: { fr: 'Finaliser Access', en: 'Finalize Login', it: 'Finalizza Accesso', de: 'Anmeldung abschließen', es: 'Finalizar sesión' },
        missingCode: { fr: 'Code manquant. Veuillez demander un nouveau lien.', en: 'Missing code. Please request a new link.', it: 'Codice mancante. Richiedi un nuovo link.', de: 'Code fehlt. Bitte fordern Sie einen neuen Link an.', es: 'Falta el código. Solicite un nuevo enlace.' },
        welcomeBack: { fr: 'Bon retour !', en: 'Welcome back!', it: 'Bentornato!', de: 'Willkommen zurück!', es: '¡Bienvenido de nuevo!' },
        redirecting: { fr: 'Redirection...', en: 'Redirecting...', it: 'Reindirizzamento...', de: 'Weiterleitung...', es: 'Redirigiendo...' },
        backToLogin: { fr: 'Retour au Login', en: 'Back to Login', it: 'Torna al Login', de: 'Zurück zum Login', es: 'Volver al Login' }
    },

    // Home Page
    home: {
        subtitle: { fr: 'Votre guide touristique intelligent à Assise.', en: 'Your intelligent tourist guide in Assisi.', it: 'La tua guida turistica intelligente ad Assisi.', de: 'Ihr intelligenter Reiseführer in Assisi.', es: 'Tu guía turístico intelligente en Asís.' },
        description: { fr: 'Découvrez les meilleurs restaurants, lieux secrets et histoires locales grâce à notre IA.', en: 'Discover the best restaurants, secret spots, and local stories with our AI.', it: 'Scopri i migliori ristoranti, luoghi segreti e storie locali grazie alla nostra IA.', de: 'Entdecken Sie die besten Restaurants, geheimen Orte und lokalen Geschichten mit unserer KI.', es: 'Descubre los mejores restaurantes, lugares secretos e historias locales con nuestra IA.' },
        botTitle: { fr: '🤖 Chatbot Telegram', en: '🤖 Telegram Chatbot', it: '🤖 Chatbot Telegram', de: '🤖 Telegram Chatbot', es: '🤖 Chatbot Telegram' },
        botDesc: { fr: 'Posez vos questions et recevez des réponses instantanées.', en: 'Ask your questions and get instant answers.', it: 'Fai le tue domande e ricevi risposte immediate.', de: 'Stellen Sie Ihre Fragen und erhalten Sie sofort Antworten.', es: 'Haz tus preguntas y recibe respuestas instantáneas.' },
        botBtn: { fr: 'Lancer le Bot', en: 'Launch Bot', it: 'Avvia Bot', de: 'Bot starten', es: 'Iniciar Bot' },
        mapTitle: { fr: '🗺️ Carte Interactive', en: '🗺️ Interactive Map', it: '🗺️ Mappa Interattiva', de: '🗺️ Interaktive Karte', es: '🗺️ Mapa Interactivo' },
        mapDesc: { fr: "Explorez tous les lieux d'Assise sur une carte.", en: 'Explore all places in Assisi on a map.', it: 'Esplora tutti i luoghi di Assisi sulla mappa.', de: 'Erkunden Sie alle Orte in Assisi auf einer Karte.', es: 'Explora todos los lugares de Asís en un mapa.' },
        mapBtn: { fr: 'Ouvrir la Carte', en: 'Open Map', it: 'Apri Mappa', de: 'Karte öffnen', es: 'Abrir Mapa' },
        travelerTitle: { fr: '🌍 Espace Voyageur', en: '🌍 Traveler Hub', it: '🌍 Area Viaggiatori', de: '🌍 Reisezentrum', es: '🌍 Centro de Viajeros' },
        travelerDesc: { fr: 'Sauvegardez vos favoris et retrouvez vos échanges.', en: 'Save your favorites and view chat history.', it: 'Salva i preferiti e rivedi le tue conversazioni.', de: 'Speichern Sie Favoriten und sehen Sie den Verlauf.', es: 'Guarda tus favoritos y revisa tus chats.' },
        travelerBtn: { fr: 'Connexion / Inscription', en: 'Login / Sign Up', it: 'Accedi / Registrati', de: 'Anmelden / Registrieren', es: 'Iniciar sesión / Registrarse' },
        merchantTitle: { fr: '📊 Espace Commerçant', en: '📊 Merchant Area', it: '📊 Area Commercianti', de: '📊 Händlerbereich', es: '📊 Área de Comerciantes' },
        merchantDesc: { fr: 'Suivez vos statistiques et commissions.', en: 'Track your statistics and commissions.', it: 'Monitora le tue statistiche e commissioni.', de: 'Verfolgen Sie Ihre Statistiken und Provisionen.', es: 'Sigue tus estadísticas y comisiones.' },
        merchantBtn: { fr: 'Accéder au Dashboard', en: 'Access Dashboard', it: 'Accedi alla Dashboard', de: 'Dashboard aufrufen', es: 'Acceder al Dashboard' },
        newsTitle: { fr: '📅 Nouveautés du Centenaire 2026', en: "📅 2026 Centenary News", it: '📅 Novità del Centenario 2026', de: '📅 Neuigkeiten zum 100-jährigen Jubiläum 2026', es: '📅 Novedades del Centenario 2026' },
        newsItem1: { fr: 'Ostension de Saint François : Programme complet.', en: 'Ostension of St. Francis: Full program.', it: 'Ostensione di San Francesco: Programma completo.', de: 'Ausstellung des Hl. Franziskus: Vollständiges Programm.', es: 'Ostensión de San Francisco: Programa completo.' },
        newsItem2: { fr: 'WTE 2026 : Le World Tourism Event revient.', en: 'WTE 2026: World Tourism Event returns.', it: 'WTE 2026: Torna il World Tourism Event.', de: 'WTE 2026: Welttourismus-Event kehrt zurück.', es: 'WTE 2026: Regresa el World Tourism Event.' },
        newsItem3: { fr: 'Calendimaggio : Édition spéciale 800 ans.', en: 'Calendimaggio: Special 800th anniversary edition.', it: 'Calendimaggio: Edizione speciale 800 anni.', de: 'Calendimaggio: Sonderausgabe zum 800. Jubiläum.', es: 'Calendimaggio: Edición especial 800 años.' },
        guideTitle: { fr: '🚗 Guide Pratique Assise', en: '🚗 Assisi Practical Guide', it: '🚗 Guida Pratica Assisi', de: '🚗 Praktischer Reiseführer Assisi', es: '🚗 Guía Práctica de Asís' },
        guideIntro: { fr: 'Obtenez des infos immédiates sur :', en: 'Get instant info on:', it: 'Ottieni info immediate su:', de: 'Erhalten Sie sofortige Informationen zu:', es: 'Obtén información inmediata sobre:' },
        guideAsk: { fr: 'Demandez au Concierge : "Où se garer aujourd\'hui ?"', en: 'Ask the Concierge: "Where can I park today?"', it: 'Chiedi al Concierge: "Dove parcheggio oggi?"', de: 'Fragen Sie den Concierge: "Wo kann ich heute parken?"', es: 'Pregunta al Conserje: "¿Dónde puedo aparcar hoy?"' },
        guideParking: { fr: 'Parkings 2025/26', en: 'Parking 2025/26', it: 'Parcheggi 2025/26', de: 'Parkplätze 2025/26', es: 'Aparcamientos 2025/26' },
        guideZtl: { fr: 'Horaires ZTL', en: 'ZTL Hours', it: 'Orari ZTL', de: 'ZTL-Zeiten', es: 'Horarios ZTL' },
        guideLifts: { fr: 'Ascenseurs Porta Nuova', en: 'Porta Nuova Lifts', it: 'Ascensori Porta Nuova', de: 'Aufzüge Porta Nuova', es: 'Ascensores Porta Nuova' },
        b2bTitle: { fr: '🏨 Êtes-vous un Hôtel ou un Commerçant ?', en: '🏨 Are you a Hotel or Merchant?', it: '🏨 Sei un Hotel o un Commerciante?', de: '🏨 Sind Sie ein Hotel oder Händler?', es: '🏨 ¿Es usted un hotel o comerciante?' },
        b2bDesc: { fr: 'Découvrez comment intégrer le Concierge IA.', en: 'Discover how to integrate the AI Concierge.', it: "Scopri come integrare l'AI Concierge.", de: 'Erfahren Sie, wie man den KI-Concierge integriert.', es: 'Descubre cómo integrar el Conserje IA.' },
        b2bBtn: { fr: 'Devenir Partner →', en: 'Become a Partner →', it: 'Diventa Partner →', de: 'Partner werden →', es: 'Convertirse en Socio →' },
        b2bProgram: { fr: 'Programme Partner B2B', en: 'B2B Partner Program', it: 'Programma Partner B2B', de: 'B2B-Partnerprogramm', es: 'Programa de Socios B2B' }
    }
};

// Helper function to get translation
export function t(key: string, lang: Language): string {
    const keys = key.split('.');
    let result: any = translations;

    for (const k of keys) {
        if (result[k] === undefined) {
            console.warn(`Translation missing: ${key}`);
            return key;
        }
        result = result[k];
    }

    if (typeof result === 'object' && result[lang]) {
        return result[lang];
    }

    return key;
}

// Hook for browser language detection
export function detectBrowserLanguage(): Language {
    if (typeof window === 'undefined') return 'it'; // Default to Italian on server

    const browserLang = navigator.language.split('-')[0];
    if (SUPPORTED_LANGUAGES.includes(browserLang as Language)) {
        return browserLang as Language;
    }
    return 'it'; // Default to Italian
}

/**
 * New translation function using JSON locale files
 * Usage: tLocale('common.backHome', 'fr') => "← Retour"
 */
export function tLocale(key: string, lang: Language): string {
    const locale = locales[lang] || locales.it;
    const keys = key.split('.');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let result: any = locale;

    for (const k of keys) {
        if (result && typeof result === 'object' && k in result) {
            result = result[k];
        } else {
            console.warn(`[i18n] Missing key: ${key} for lang: ${lang}`);
            return key;
        }
    }

    return typeof result === 'string' ? result : key;
}

/**
 * Get all translations for a specific section in a given language
 * Usage: getSection('home', 'fr') => { subtitle: "...", description: "...", ... }
 */
export function getSection(section: string, lang: Language): Record<string, string> {
    const locale = locales[lang] || locales.it;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sectionData = (locale as any)[section];
    return sectionData || {};
}

// ========= BACKWARD COMPATIBILITY FOR CHAT PAGE =========
// This format is used by the existing chat page

export const TRANSLATIONS = {
    fr: {
        welcome_chat: "Bonjour ! Je suis votre concierge IA pour Assise. Comment puis-je vous aider aujourd'hui ?",
        placeholder: "Posez votre question sur Assise...",
        send: "Envoyer",
        thinking: "Réflexion en cours...",
        error: "Une erreur est survenue. Veuillez réessayer.",
        save: "Sauvegarder",
        audio: "Audio Guide"
    },
    en: {
        welcome_chat: "Hello! I'm your AI concierge for Assisi. How can I help you today?",
        placeholder: "Ask your question about Assisi...",
        send: "Send",
        thinking: "Thinking...",
        error: "An error occurred. Please try again.",
        save: "Save",
        audio: "Audio Guide"
    },
    it: {
        welcome_chat: "Ciao! Sono il tuo concierge IA per Assisi. Come posso aiutarti oggi?",
        placeholder: "Fai la tua domanda su Assisi...",
        send: "Invia",
        thinking: "Sto pensando...",
        error: "Si è verificato un errore. Riprova.",
        save: "Salva",
        audio: "Audio Guida"
    },
    de: {
        welcome_chat: "Hallo! Ich bin Ihr KI-Concierge für Assisi. Wie kann ich Ihnen helfen?",
        placeholder: "Stellen Sie Ihre Frage zu Assisi...",
        send: "Senden",
        thinking: "Denke nach...",
        error: "Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.",
        save: "Speichern",
        audio: "Audioguide"
    },
    es: {
        welcome_chat: "¡Hola! Soy tu conserje IA para Asís. ¿Cómo puedo ayudarte hoy?",
        placeholder: "Haz tu pregunta sobre Asís...",
        send: "Enviar",
        thinking: "Pensando...",
        error: "Ha ocurrido un error. Por favor, inténtalo de nuevo.",
        save: "Guardar",
        audio: "Audioguía"
    }
};
