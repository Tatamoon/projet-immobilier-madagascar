import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  FaCheck,
  FaTimes,
  FaHourglassHalf,
  FaCheckCircle,
} from 'react-icons/fa';

const AdminPaiements = () => {
  const [paiements, setPaiements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('en-attente'); // 'en-attente', 'paye', 'rejete', 'tous'
  const [rejetRaison, setRejetRaison] = useState({});

  useEffect(() => {
    loadPaiements();
  }, [activeTab]);

  const loadPaiements = async () => {
    try {
      setLoading(true);
      let url = 'http://localhost:5000/api/admin/paiements';

      if (activeTab === 'en-attente') {
        url = 'http://localhost:5000/api/admin/paiements/en-attente';
      }

      const response = await axios.get(url);
      if (response.data.success) {
        let filtered = response.data.data;

        if (activeTab !== 'en-attente' && activeTab !== 'tous') {
          filtered = filtered.filter((p) => p.statut === activeTab);
        }

        setPaiements(filtered);
      }
    } catch (error) {
      console.error('Erreur chargement paiements:', error);
      toast.error('Erreur lors du chargement des paiements');
    } finally {
      setLoading(false);
    }
  };

  const handleValider = async (id_paiement) => {
    if (!window.confirm('Êtes-vous sûr de valider ce paiement ?')) return;

    try {
      const response = await axios.post(
        `http://localhost:5000/api/admin/paiements/${id_paiement}/valider`,
      );

      if (response.data.success) {
        toast.success('Paiement validé. Annonce mise en avant.');
        loadPaiements();
      }
    } catch (error) {
      console.error('Erreur validation:', error);
      toast.error('Erreur lors de la validation du paiement');
    }
  };

  const handleRejeter = async (id_paiement) => {
    const raison = rejetRaison[id_paiement] || 'Non spécifiée';

    if (
      !window.confirm(
        `Êtes-vous sûr de rejeter ce paiement ?\nRaison: ${raison}`,
      )
    )
      return;

    try {
      const response = await axios.post(
        `http://localhost:5000/api/admin/paiements/${id_paiement}/rejeter`,
        { raison },
      );

      if (response.data.success) {
        toast.success('Paiement rejeté.');
        loadPaiements();
      }
    } catch (error) {
      console.error('Erreur rejet:', error);
      toast.error('Erreur lors du rejet du paiement');
    }
  };

  const formatPrix = (prix) => {
    if (prix >= 1000000) return `${(prix / 1000000).toFixed(1)} M Ar`;
    if (prix >= 1000) return `${(prix / 1000).toFixed(0)} K Ar`;
    return `${prix} Ar`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatutBadge = (statut) => {
    switch (statut) {
      case 'en_attente':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700">
            <FaHourglassHalf />
            <span>En attente</span>
          </span>
        );
      case 'paye':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            <FaCheckCircle />
            <span>Validé</span>
          </span>
        );
      case 'rejete':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
            <FaTimes />
            <span>Rejeté</span>
          </span>
        );
      default:
        return (
          <span className="text-xs text-neutral-500">
            Inconnu
          </span>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50">
        <div className="h-16 w-16 animate-spin rounded-full border-2 border-neutral-800 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <div className="section-inner">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-semibold text-neutral-900">
            Panel Admin — Gestion des paiements
          </h1>
          <p className="text-sm text-neutral-600">
            Validez les paiements en attente pour activer les abonnements
            Premium.
          </p>
        </div>

        <div className="card mb-6 p-0">
          <div className="border-b border-neutral-200">
            <div className="flex space-x-8 overflow-x-auto px-6 text-sm">
              {[
                'en-attente',
                'paye',
                'rejete',
                'tous',
              ].map((key) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`whitespace-nowrap border-b-2 py-4 px-2 font-medium transition ${
                    activeTab === key
                      ? 'border-neutral-900 text-neutral-900'
                      : 'border-transparent text-neutral-500 hover:text-neutral-700'
                  }`}
                >
                  {key === 'en-attente' && 'En attente'}
                  {key === 'paye' && 'Validés'}
                  {key === 'rejete' && 'Rejetés'}
                  {key === 'tous' && 'Tous'} ({paiements.length})
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {paiements.length === 0 ? (
              <div className="py-12 text-center text-sm text-neutral-600">
                Aucun paiement à afficher.
              </div>
            ) : (
              <div className="overflow-x-auto text-sm">
                <table className="w-full">
                  <thead className="bg-neutral-50">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-neutral-700">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-neutral-700">
                        Annonceur
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-neutral-700">
                        Annonce
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-neutral-700">
                        Forfait
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-neutral-700">
                        Montant
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-neutral-700">
                        Référence
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-neutral-700">
                        Statut
                      </th>
                      <th className="px-4 py-3 text-right font-semibold text-neutral-700">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {paiements.map((paiement) => (
                      <tr
                        key={paiement.id_paiement}
                        className="hover:bg-neutral-50"
                      >
                        <td className="px-4 py-4 text-xs text-neutral-600">
                          {formatDate(paiement.date_paiement)}
                        </td>
                        <td className="px-4 py-4">
                          <div className="text-sm font-semibold text-neutral-900">
                            {paiement.annonceur_nom}
                          </div>
                          <div className="text-xs text-neutral-500">
                            {paiement.annonceur_email}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-neutral-900">
                          {paiement.annonce_titre}
                        </td>
                        <td className="px-4 py-4 text-sm text-neutral-700">
                          {paiement.forfait_nom}
                        </td>
                        <td className="px-4 py-4 text-sm font-semibold text-neutral-900">
                          {formatPrix(paiement.montant)}
                        </td>
                        <td className="px-4 py-4 text-xs font-mono text-neutral-600">
                          {paiement.reference}
                        </td>
                        <td className="px-4 py-4">
                          {getStatutBadge(paiement.statut)}
                        </td>
                        <td className="px-4 py-4 text-right">
                          {paiement.statut === 'en_attente' ? (
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() =>
                                  handleValider(paiement.id_paiement)
                                }
                                className="inline-flex items-center gap-1 rounded-full bg-neutral-900 px-3 py-1 text-xs font-semibold text-white hover:bg-neutral-800"
                              >
                                <FaCheck />
                                <span>Valider</span>
                              </button>
                              <button
                                onClick={() =>
                                  handleRejeter(paiement.id_paiement)
                                }
                                className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-800 hover:bg-neutral-200"
                              >
                                <FaTimes />
                                <span>Rejeter</span>
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-neutral-500">
                              Traité
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="card text-xs text-neutral-600">
          <p>
            Les paiements en attente doivent être validés manuellement pour
            activer les mises en avant Premium des annonces correspondantes.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminPaiements;