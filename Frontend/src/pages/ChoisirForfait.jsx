import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate, useParams } from 'react-router-dom';

const ChoisirForfait = () => {
  const navigate = useNavigate();
  const { id_annonce } = useParams();
  const [forfaits, setForfaits] = useState([]);
  const [forfaitChoisi, setForfaitChoisi] = useState(null);
  const currentUser = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    loadForfaits();
  }, []);

  const loadForfaits = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/forfaits');
      setForfaits(response.data.data);
    } catch (error) {
      console.error('Erreur chargement forfaits:', error);
      toast.error('Erreur lors du chargement des forfaits');
    }
  };

  const handlePaiementSimule = async () => {
    if (!forfaitChoisi) {
      toast.error('Veuillez choisir un forfait');
      return;
    }

    try {
      const response = await axios.post(
        'http://localhost:5000/api/paiements/simuler',
        {
          id_annonceur: currentUser.id_annonceur,
          id_forfait: forfaitChoisi.id_forfait,
          id_annonce,
          montant: forfaitChoisi.prix,
        },
      );

      if (response.data.success) {
        toast.success(
          `Paiement simulé : ${forfaitChoisi.prix.toLocaleString()} Ar`,
        );
        toast.info('Annonce en attente de validation.');
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Erreur paiement:', error);
      toast.error('Erreur lors du paiement');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 py-12">
      <div className="section-inner">
        <h1 className="mb-6 text-center text-3xl font-semibold text-neutral-900">
          Choisissez votre forfait
        </h1>

        <div className="card mb-8 text-xs text-neutral-600">
          <p>
            Mode démonstration : le paiement est simulé. En production, une
            intégration MVola / Orange Money sera utilisée.
          </p>
        </div>

        <div className="mb-8 grid gap-6 md:grid-cols-3">
          {forfaits.map((forfait) => (
            <div
              key={forfait.id_forfait}
              onClick={() => setForfaitChoisi(forfait)}
              className={`card cursor-pointer border-2 transition ${
                forfaitChoisi?.id_forfait === forfait.id_forfait
                  ? 'border-neutral-900'
                  : 'border-neutral-200 hover:border-neutral-400'
              }`}
            >
              <h3 className="mb-2 text-xl font-semibold text-neutral-900">
                {forfait.nom}
              </h3>
              <div className="mb-4 text-3xl font-semibold text-neutral-900">
                {forfait.prix === 0
                  ? 'Gratuit'
                  : `${forfait.prix.toLocaleString()} Ar`}
              </div>
              <ul className="mb-3 space-y-1 text-sm text-neutral-700">
                <li>{forfait.duree_jours} jours</li>
                <li>{forfait.nb_photos} photos max</li>
                {forfait.mise_en_avant && <li>Mise en avant</li>}
                {forfait.mise_en_avant && <li>Badge Premium</li>}
              </ul>
              <p className="text-xs text-neutral-500">{forfait.description}</p>
            </div>
          ))}
        </div>

        <div className="text-center">
          <button
            onClick={handlePaiementSimule}
            disabled={!forfaitChoisi}
            className={`btn-primary px-8 text-base ${
              !forfaitChoisi ? 'cursor-not-allowed opacity-60' : ''
            }`}
          >
            {forfaitChoisi?.prix === 0
              ? 'Confirmer (Gratuit)'
              : `Simuler le paiement - ${
                  forfaitChoisi?.prix.toLocaleString() || 0
                } Ar`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChoisirForfait;