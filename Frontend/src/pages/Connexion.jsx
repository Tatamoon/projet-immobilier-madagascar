import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaEnvelope, FaLock, FaPhone, FaBuilding } from 'react-icons/fa';
import { authAPI, handleAPIError } from '../services/api';
import { toast } from 'react-toastify';

const Connexion = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // login ou registerAnnonceur

  const [loginForm, setLoginForm] = useState({
    email: '',
    mot_de_passe: '',
  });

  const [registerAnnonceurForm, setRegisterAnnonceurForm] = useState({
    nom: '',
    email: '',
    telephone: '',
    type_annonceur: 'particulier',
    mot_de_passe: '',
    confirmer_mot_de_passe: '',
  });

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await authAPI.loginAnnonceur({
        identifiant: loginForm.email,
        mot_de_passe: loginForm.mot_de_passe
      });

      if (response.success) {
        toast.success('Connexion réussie !');
        navigate('/dashboard');
      }
    } catch (error) {
      toast.error(handleAPIError(error));
    }
  };

  const handleRegisterAnnonceur = async (e) => {
    e.preventDefault();

    if (registerAnnonceurForm.mot_de_passe !== registerAnnonceurForm.confirmer_mot_de_passe) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }

    try {
      const { confirmer_mot_de_passe, ...data } = registerAnnonceurForm;
      const response = await authAPI.registerAnnonceur(data);

      if (response.success) {
        toast.success('Inscription réussie ! Bienvenue !');
        navigate('/dashboard');
      }
    } catch (error) {
      toast.error(handleAPIError(error));
    }
  };

  // ✅ Style réutilisable pour les inputs (fond BLANC, texte NOIR)
  const inputClassName = "w-full rounded-lg border-2 border-neutral-200 bg-white px-4 py-3 text-neutral-900 placeholder-neutral-500 transition focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200";
  
  // ✅ Style réutilisable pour les selects
  const selectClassName = "w-full rounded-lg border-2 border-neutral-200 bg-white px-4 py-3 text-neutral-900 transition focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200";

  return (
    <div className="min-h-screen bg-neutral-50 py-12 px-4">
      <div className="mx-auto max-w-6xl">
        {/* En-tête */}
        <div className="mb-8 text-center">
          <h1 className="mb-4 text-3xl font-semibold text-neutral-900">
            Gérer vos annonces
          </h1>
          <p className="text-neutral-600 mb-6">
            Connectez-vous ou créez un compte pour publier vos biens
          </p>

          {/* Sélecteur de mode */}
          <div className="flex justify-center gap-3 flex-wrap">
            <button
              onClick={() => setMode('login')}
              className={
                mode === 'login'
                  ? 'btn-primary'
                  : 'btn-secondary'
              }
            >
              Connexion
            </button>
            <button
              onClick={() => setMode('registerAnnonceur')}
              className={
                mode === 'registerAnnonceur'
                  ? 'btn-primary'
                  : 'btn-secondary'
              }
            >
              S&apos;inscrire
            </button>
          </div>
        </div>

        <div className="mx-auto max-w-md">
          {/* ==================== FORMULAIRE DE CONNEXION ==================== */}
          {mode === 'login' && (
            <div className="card p-8">
              <div className="mb-6 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-100">
                  <FaUser className="text-xl text-primary-600" />
                </div>
                <h2 className="text-2xl font-semibold text-neutral-900">
                  Connexion Annonceur
                </h2>
                <p className="mt-2 text-sm text-neutral-600">
                  Accédez à votre tableau de bord
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">
                    <FaEnvelope className="mr-2 inline text-primary-600" />
                    Email ou Téléphone
                  </label>
                  <input
                    type="text"
                    value={loginForm.email}
                    onChange={(e) =>
                      setLoginForm({ ...loginForm, email: e.target.value })
                    }
                    required
                    placeholder="Email ou Téléphone"
                    className={inputClassName}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">
                    <FaLock className="mr-2 inline text-primary-600" />
                    Mot de passe
                  </label>
                  <input
                    type="password"
                    value={loginForm.mot_de_passe}
                    onChange={(e) =>
                      setLoginForm({ ...loginForm, mot_de_passe: e.target.value })
                    }
                    required
                    placeholder="••••••••"
                    className={inputClassName}
                  />
                </div>

                <button type="submit" className="btn-primary w-full">
                  Se connecter
                </button>
              </form>

             
            </div>
          )}

          {/* ==================== FORMULAIRE INSCRIPTION ANNONCEUR ==================== */}
          {mode === 'registerAnnonceur' && (
            <div className="card p-8">
              <div className="mb-6 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-100">
                  <FaBuilding className="text-xl text-primary-600" />
                </div>
                <h2 className="text-2xl font-semibold text-neutral-900">
                  Créer un compte
                </h2>
                <p className="mt-2 text-sm text-neutral-600">
                  Commencez à publier vos annonces
                </p>
              </div>

              <form onSubmit={handleRegisterAnnonceur} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">
                    <FaUser className="mr-2 inline text-primary-600" />
                    Nom complet / Nom de l&apos;agence
                  </label>
                  <input
                    type="text"
                    value={registerAnnonceurForm.nom}
                    onChange={(e) =>
                      setRegisterAnnonceurForm({
                        ...registerAnnonceurForm,
                        nom: e.target.value,
                      })
                    }
                    required
                    placeholder="Ex: Agence Immobilière Prestige"
                    className={inputClassName}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">
                    <FaEnvelope className="mr-2 inline text-primary-600" />
                    Email
                  </label>
                  <input
                    type="email"
                    value={registerAnnonceurForm.email}
                    onChange={(e) =>
                      setRegisterAnnonceurForm({
                        ...registerAnnonceurForm,
                        email: e.target.value,
                      })
                    }
                    required
                    placeholder="contact@agence.mg"
                    className={inputClassName}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">
                    <FaPhone className="mr-2 inline text-primary-600" />
                    Téléphone
                  </label>
                  <input
                    type="tel"
                    value={registerAnnonceurForm.telephone}
                    onChange={(e) =>
                      setRegisterAnnonceurForm({
                        ...registerAnnonceurForm,
                        telephone: e.target.value,
                      })
                    }
                    required
                    placeholder="+261 34 12 345 67"
                    className={inputClassName}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">
                    Type de compte
                  </label>
                  <select
                    value={registerAnnonceurForm.type_annonceur}
                    onChange={(e) =>
                      setRegisterAnnonceurForm({
                        ...registerAnnonceurForm,
                        type_annonceur: e.target.value,
                      })
                    }
                    required
                    className={selectClassName}
                  >
                    <option value="particulier">Particulier</option>
                    <option value="relais">Relais</option>
                    <option value="agence">Agence immobilière</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">
                    <FaLock className="mr-2 inline text-primary-600" />
                    Mot de passe
                  </label>
                  <input
                    type="password"
                    value={registerAnnonceurForm.mot_de_passe}
                    onChange={(e) =>
                      setRegisterAnnonceurForm({
                        ...registerAnnonceurForm,
                        mot_de_passe: e.target.value,
                      })
                    }
                    required
                    minLength={6}
                    placeholder="Minimum 6 caractères"
                    className={inputClassName}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">
                    <FaLock className="mr-2 inline text-primary-600" />
                    Confirmer le mot de passe
                  </label>
                  <input
                    type="password"
                    value={registerAnnonceurForm.confirmer_mot_de_passe}
                    onChange={(e) =>
                      setRegisterAnnonceurForm({
                        ...registerAnnonceurForm,
                        confirmer_mot_de_passe: e.target.value,
                      })
                    }
                    required
                    placeholder="Retapez le mot de passe"
                    className={inputClassName}
                  />
                </div>

                <button type="submit" className="btn-primary w-full">
                  Créer mon compte
                </button>
              </form>

              <div className="mt-6 text-center text-xs text-neutral-600">
                <p>
                  En créant un compte, vous acceptez nos conditions d&apos;utilisation
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Connexion;