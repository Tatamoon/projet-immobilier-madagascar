import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FaShieldAlt, FaCheck, FaTimes, FaTrash } from 'react-icons/fa';

const AdminAnnonces = () => {
  const [annonces, setAnnonces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [onglet, setOnglet] = useState('en_attente');
  const [message, setMessage] = useState('');

  useEffect(() => {
    chargerAnnonces();
  }, []);

  const chargerAnnonces = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/admin/annonces');
      setAnnonces(res.data.data);
    } catch (err) {
      console.error('Erreur chargement annonces:', err);
    } finally {
      setLoading(false);
    }
  };

  const validerAnnonce = async (id) => {
    try {
      await axios.post(
        `http://localhost:5000/api/admin/annonces/${id}/valider`,
      );
      setMessage('Annonce validée avec succès.');
      chargerAnnonces();
      setTimeout(() => setMessage(''), 3000);
    } catch {
      setMessage('Erreur lors de la validation.');
    }
  };

  const rejeterAnnonce = async (id) => {
    if (!window.confirm('Voulez-vous vraiment rejeter cette annonce ?')) return;
    try {
      await axios.post(
        `http://localhost:5000/api/admin/annonces/${id}/rejeter`,
      );
      setMessage('Annonce rejetée.');
      chargerAnnonces();
      setTimeout(() => setMessage(''), 3000);
    } catch {
      setMessage('Erreur lors du rejet.');
    }
  };

  const supprimerAnnonce = async (id) => {
    if (
      !window.confirm(
        'Voulez-vous vraiment supprimer définitivement cette annonce ?',
      )
    )
      return;
    try {
      await axios.delete(
        `http://localhost:5000/api/admin/annonces/${id}/supprimer`,
      );
      setMessage('Annonce supprimée définitivement.');
      chargerAnnonces();
      setTimeout(() => setMessage(''), 3000);
    } catch {
      setMessage('Erreur lors de la suppression.');
    }
  };

  const annoncesFiltrees = annonces.filter((a) => {
    if (onglet === 'en_attente') return a.validee === 0;
    if (onglet === 'validees') return a.validee === 1;
    if (onglet === 'rejetees') return a.validee === -1;
    return true;
  });

  const compter = (val) => annonces.filter((a) => a.validee === val).length;

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="bg-neutral-900 py-6 text-white">
        <div className="section-inner flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FaShieldAlt className="text-2xl" />
            <div>
              <h1 className="text-xl font-semibold">
                Panel Admin — Gestion des annonces
              </h1>
              <p className="text-xs text-neutral-300">
                Validez ou rejetez les annonces publiées.
              </p>
            </div>
          </div>
          <div className="flex gap-3 text-sm">
            <Link
              to="/admin/paiements"
              className="btn-secondary bg-white text-neutral-900 hover:bg-neutral-100"
            >
              Paiements
            </Link>
            <Link
              to="/dashboard"
              className="btn-secondary bg-neutral-800 text-white hover:bg-neutral-700"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="section-wrapper">
        <div className="section-inner">
          {message && (
            <div className="mb-4 rounded-lg border border-neutral-200 bg-white p-4 text-sm font-medium text-neutral-800">
              {message}
            </div>
          )}

          <div className="mb-6 grid gap-4 md:grid-cols-4">
            <div className="card text-center">
              <div className="text-2xl font-semibold text-neutral-900">
                {annonces.length}
              </div>
              <div className="mt-1 text-xs text-neutral-500">Total annonces</div>
            </div>
            <div className="card text-center">
              <div className="text-2xl font-semibold text-neutral-900">
                {compter(0)}
              </div>
              <div className="mt-1 text-xs text-neutral-500">En attente</div>
            </div>
            <div className="card text-center">
              <div className="text-2xl font-semibold text-neutral-900">
                {compter(1)}
              </div>
              <div className="mt-1 text-xs text-neutral-500">Validées</div>
            </div>
            <div className="card text-center">
              <div className="text-2xl font-semibold text-neutral-900">
                {compter(-1)}
              </div>
              <div className="mt-1 text-xs text-neutral-500">Rejetées</div>
            </div>
          </div>

          <div className="mb-4 flex flex-wrap gap-2 text-sm">
            {[
              { key: 'en_attente', label: `En attente (${compter(0)})` },
              { key: 'validees', label: `Validées (${compter(1)})` },
              { key: 'rejetees', label: `Rejetées (${compter(-1)})` },
              { key: 'toutes', label: `Toutes (${annonces.length})` },
            ].map((o) => (
              <button
                key={o.key}
                onClick={() => setOnglet(o.key)}
                className={`rounded-full border px-4 py-2 font-medium transition ${
                  onglet === o.key
                    ? 'border-neutral-900 bg-neutral-900 text-white'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>

          <div className="card p-0 overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-sm text-neutral-500">
                Chargement...
              </div>
            ) : annoncesFiltrees.length === 0 ? (
              <div className="p-8 text-center text-sm text-neutral-500">
                Aucune annonce dans cet onglet.
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="border-b border-neutral-200 bg-neutral-50">
                  <tr>
                    <th className="p-3 text-left font-semibold text-neutral-700">
                      Date
                    </th>
                    <th className="p-3 text-left font-semibold text-neutral-700">
                      Annonceur
                    </th>
                    <th className="p-3 text-left font-semibold text-neutral-700">
                      Titre
                    </th>
                    <th className="p-3 text-left font-semibold text-neutral-700">
                      Type
                    </th>
                    <th className="p-3 text-left font-semibold text-neutral-700">
                      Prix
                    </th>
                    <th className="p-3 text-left font-semibold text-neutral-700">
                      Forfait
                    </th>
                    <th className="p-3 text-left font-semibold text-neutral-700">
                      Statut
                    </th>
                    <th className="p-3 text-left font-semibold text-neutral-700">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {annoncesFiltrees.map((annonce) => (
                    <tr
                      key={annonce.id_annonce}
                      className="border-b border-neutral-100 hover:bg-neutral-50"
                    >
                      <td className="p-3 text-xs text-neutral-500">
                        {new Date(
                          annonce.date_publication,
                        ).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="p-3">
                        <div className="text-sm font-semibold text-neutral-900">
                          {annonce.annonceur_nom}
                        </div>
                        <div className="text-xs text-neutral-500">
                          {annonce.annonceur_email}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="text-sm font-semibold text-neutral-900">
                          {annonce.titre}
                        </div>
                        <div className="text-xs text-neutral-500">
                          {annonce.ville}
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="rounded-full bg-neutral-100 px-2 py-1 text-xs text-neutral-700">
                          {annonce.type_bien}
                        </span>
                      </td>
                      <td className="p-3 text-sm font-semibold text-neutral-900">
                        {annonce.prix
                          ? `${Number(
                              annonce.prix,
                            ).toLocaleString()} Ar`
                          : 'N/A'}
                      </td>
                      <td className="p-3">
                        <span className="rounded-full bg-neutral-100 px-2 py-1 text-xs font-semibold text-neutral-700">
                          {annonce.forfait_nom || 'Gratuit'}
                        </span>
                      </td>
                      <td className="p-3">
                        {annonce.validee === 0 && (
                          <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-700">
                            En attente
                          </span>
                        )}
                        {annonce.validee === 1 && (
                          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                            Validée
                          </span>
                        )}
                        {annonce.validee === -1 && (
                          <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                            Rejetée
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-2 text-xs">
                          {annonce.validee === 0 && (
                            <>
                              <button
                                onClick={() =>
                                  validerAnnonce(annonce.id_annonce)
                                }
                                className="inline-flex items-center gap-1 rounded-full bg-neutral-900 px-3 py-1 text-xs font-semibold text-white hover:bg-neutral-800"
                              >
                                <FaCheck className="text-[10px]" />
                                <span>Valider</span>
                              </button>
                              <button
                                onClick={() =>
                                  rejeterAnnonce(annonce.id_annonce)
                                }
                                className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-800 hover:bg-neutral-200"
                              >
                                <FaTimes className="text-[10px]" />
                                <span>Rejeter</span>
                              </button>
                            </>
                          )}
                          <button
                            onClick={() =>
                              supprimerAnnonce(annonce.id_annonce)
                            }
                            className="inline-flex items-center gap-1 rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700"
                          >
                            <FaTrash className="text-[10px]" />
                            <span>Supprimer</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="mt-4 card text-xs text-neutral-600">
            ℹ️ Les annonces sont d&apos;abord en attente. Validez-les pour
            qu&apos;elles apparaissent sur le site public.
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminAnnonces;