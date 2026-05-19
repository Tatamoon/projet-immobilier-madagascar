import axios from 'axios';

// Configuration de base
const API_URL = 'http://localhost:5000/api';

// Instance axios avec configuration
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Intercepteur pour ajouter le token d'authentification
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ==================== ANNONCES ====================

export const annoncesAPI = {
  // Récupérer toutes les annonces
  getAll: async (params = {}) => {
    const response = await api.get('/annonces', { params });
    return response.data;
  },

  // Récupérer une annonce par ID
  getById: async (id) => {
    const response = await api.get(`/annonces/${id}`);
    return response.data;
  },

  // Recherche avec filtres
  recherche: async (filtres) => {
    const response = await api.post('/annonces/recherche', filtres);
    return response.data;
  },

  // Créer une annonce
  create: async (annonce) => {
    const response = await api.post('/annonces', annonce);
    return response.data;
  },

  // Modifier une annonce
  update: async (id, annonce) => {
    const response = await api.put(`/annonces/${id}`, annonce);
    return response.data;
  },

  // Supprimer une annonce
  delete: async (id) => {
    const response = await api.delete(`/annonces/${id}`);
    return response.data;
  }
};

// ==================== AUTHENTIFICATION ====================

export const authAPI = {
  // Connexion annonceur
  loginAnnonceur: async (credentials) => {
    const response = await api.post('/auth/annonceur/login', credentials);
    if (response.data.success) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.utilisateur));
      localStorage.setItem('role', 'annonceur');
    }
    return response.data;
  },

  // Inscription annonceur
  registerAnnonceur: async (data) => {
    const response = await api.post('/auth/annonceur/register', data);
    if (response.data.success) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.utilisateur));
      localStorage.setItem('role', 'annonceur');
    }
    return response.data;
  },

  // Inscription acquéreur
  registerAcquereur: async (data) => {
    const response = await api.post('/auth/acquereur/register', data);
    if (response.data.success) {
      localStorage.setItem('user', JSON.stringify(response.data.data.utilisateur));
      localStorage.setItem('role', 'acquereur');
    }
    return response.data;
  },

  // Déconnexion
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
  },

  // Récupérer l'utilisateur connecté
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  // Vérifier si connecté
  isAuthenticated: () => {
    return localStorage.getItem('token') !== null;
  },

  // Récupérer le rôle
  getRole: () => {
    return localStorage.getItem('role');
  }
};

// ==================== CONTACT ====================

export const contactAPI = {
  // Envoyer un message
  send: async (data) => {
    const response = await api.post('/contact', data);
    return response.data;
  },

  // Récupérer les messages d'un annonceur
  getMessages: async (annonceurId) => {
    const response = await api.get(`/annonceur/${annonceurId}/messages`);
    return response.data;
  }
};

// ==================== STATISTIQUES ====================

export const statsAPI = {
  // Récupérer les statistiques admin
  getAdminStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  }
};

// Gestion des erreurs
export const handleAPIError = (error) => {
  if (error.response) {
    // Erreur avec réponse du serveur
    return error.response.data.message || 'Une erreur est survenue';
  } else if (error.request) {
    // Erreur sans réponse
    return 'Impossible de contacter le serveur. Vérifiez votre connexion.';
  } else {
    // Autre erreur
    return error.message || 'Une erreur inattendue est survenue';
  }
};

export default api;