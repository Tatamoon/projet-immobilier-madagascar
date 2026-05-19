import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { authAPI } from '../services/api';
import { FaArrowLeft, FaCheck } from 'react-icons/fa';

const ChoisirForfaitAvantPublication = () => {
  const navigate = useNavigate();
  const [forfaits, setForfaits] = useState([]);
  const [currentForfait, setCurrentForfait] = useState(null);
  const [annoncesThisMonth, setAnnoncesThisMonth] = useState(0);
  const [loading, setLoading] = useState(true);
  const currentUser = authAPI.getCurrentUser();

  useEffect(() => {
    if (!currentUser || !currentUser.id_annonceur) {
      toast.error('Vous devez être connecté');
      navigate('/connexion');
      return;
    }
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      const forfaitsResponse = await axios.get('http://localhost:5000/api/forfaits');
      setForfaits(forfaitsResponse.data.data);

      try {
        const paiementsResponse = await axios.get(
          `http://localhost:5000/api/annonceur/${currentUser.id_annonceur}/paiements`,
        );

        if (paiementsResponse.data.data && paiementsResponse.data.data.length > 0) {
          const dernierPaiement = paiementsResponse.data.data[0];
          const forfaitActuel = forfaitsResponse.data.data.find(
            (f) => f.id_forfait === dernierPaiement.id_forfait,
          );
          setCurrentForfait(forfaitActuel || null);
        } else {
          const forfaitGratuit = forfaitsResponse.data.data.find(
            (f) => f.id_forfait === 1,
          );
          setCurrentForfait(forfaitGratuit || null);
        }
      } catch {
        const forfaitGratuit = forfaitsResponse.data.data.find(
          (f) => f.id_forfait === 1,
        );
        setCurrentForfait(forfaitGratuit || null);
      }

      try {
        const annoncesResponse = await axios.get('http://localhost:5000/api/annonces');
        if (annoncesResponse.data.success) {
          const maintenant = new Date();
          const moisActuel = maintenant.getMonth();
          const anneeActuelle = maintenant.getFullYear();

          const mesAnnoncesThisMonth = annoncesResponse.data.data.filter((a) => {
            if (a.id_annonceur !== currentUser.id_annonceur) return false;
            const d = new Date(a.date_publication);
            return d.getMonth() === moisActuel && d.getFullYear() === anneeActuelle;
          });

          setAnnoncesThisMonth(mesAnnoncesThisMonth.length);
        }
      } catch {
        setAnnoncesThisMonth(0);
      }
    } catch (error) {
      console.error('Erreur chargement data:', error);
      toast.error('Erreur lors du chargement des données');
      const forfaitGratuit = {
        id_forfait: 1,
        nom: 'Gratuit',
        quota_annonces: 2,
        prix: 0,
      };
      setCurrentForfait(forfaitGratuit);
      setAnnoncesThisMonth(0);
    } finally {
      setLoading(false);
    }
  };

  const handleContinuer = (forfait) => {
    if (annoncesThisMonth >= forfait.quota_annonces) {
      toast.error(
        `Quota atteint pour ${forfait.nom} (${annoncesThisMonth}/${forfait.quota_annonces} annonces)`,
      );
      return;
    }
    navigate('/publier', { state: { forfaitChoisi: forfait } });
  };

  const formatPrix = (prix) => {
    if (prix >= 1000000) return `${(prix / 1000000).toFixed(1)} M Ar`;
    if (prix >= 1000) return `${(prix / 1000).toFixed(0)} K Ar`;
    return `${prix} Ar`;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50">
        <div className="h-16 w-16 animate-spin rounded-full border-2 border-neutral-800 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-12">
      <div className="section-inner">
        <button
          onClick={() => navigate('/')}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-neutral-700 hover:text-neutral-900"
        >
          <FaArrowLeft />
          <span>Retour à l&apos;accueil</span>
        </button>

        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-semibold text-neutral-900">
            Choisissez votre forfait
          </h1>
          <p className="text-sm text-neutral-600">
            Sélectionnez un forfait pour publier votre annonce immobilière.
          </p>
        </div>

        {currentForfait && (
          <div className="card mb-8">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-xs text-neutral-500">Forfait actuel</p>
                <p className="mt-1 text-2xl font-semibold text-neutral-900">
                  {currentForfait.nom}
                </p>
              </div>
              <div>
                <p className="text-xs text-neutral-500">
                  Annonces publiées ce mois
                </p>
                <p className="mt-1 text-2xl font-semibold text-neutral-900">
                  {annoncesThisMonth}
                </p>
              </div>
              <div>
                <p className="text-xs text-neutral-500">Quota disponible</p>
                <p className="mt-1 text-2xl font-semibold text-neutral-900">
                  {Math.max(
                    0,
                    currentForfait.quota_annonces - annoncesThisMonth,
                  )}
                  /{currentForfait.quota_annonces}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mb-8 grid gap-6 md:grid-cols-3">
          {forfaits.map((forfait) => {
            const quotaAtteint = annoncesThisMonth >= forfait.quota_annonces;
            const isCurrent =
              currentForfait && currentForfait.id_forfait === forfait.id_forfait;

            return (
              <div
                key={forfait.id_forfait}
                className={`card transition ${
                  isCurrent ? 'border-neutral-900' : ''
                } ${quotaAtteint && !isCurrent ? 'opacity-60' : ''}`}
              >
                {isCurrent && (
                  <div className="mb-3 inline-flex items-center gap-1 rounded-full bg-neutral-900 px-3 py-1 text-xs font-semibold text-white">
                    <FaCheck />
                    <span>Forfait actuel</span>
                  </div>
                )}
                <h3 className="mb-1 text-xl font-semibold text-neutral-900">
                  {forfait.nom}
                </h3>
                <div className="mb-4 text-3xl font-semibold text-neutral-900">
                  {forfait.prix === 0 ? 'Gratuit' : formatPrix(forfait.prix)}
                </div>
                <ul className="mb-4 space-y-1 text-sm text-neutral-700">
                  <li>{forfait.quota_annonces} annonces / mois</li>
                  <li>{forfait.nb_photos} photos max</li>
                  <li>{forfait.duree_jours} jours de validité</li>
                  {forfait.mise_en_avant && <li>Mise en avant + badge Premium</li>}
                </ul>
                {forfait.description && (
                  <p className="mb-4 text-xs text-neutral-500 italic">
                    {forfait.description}
                  </p>
                )}
                <button
                  onClick={() => handleContinuer(forfait)}
                  disabled={quotaAtteint && !isCurrent}
                  className={`btn-primary w-full ${
                    quotaAtteint && !isCurrent
                      ? 'cursor-not-allowed opacity-60'
                      : ''
                  }`}
                >
                  {isCurrent
                    ? 'Continuer avec ce forfait'
                    : `Choisir ${forfait.nom}`}
                </button>
              </div>
            );
          })}
        </div>

        <div className="card text-xs text-neutral-600">
          <p>
            Votre quota se réinitialise chaque mois. Si vous atteignez la
            limite de votre forfait, passez à un forfait supérieur pour publier
            davantage d&apos;annonces.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChoisirForfaitAvantPublication;