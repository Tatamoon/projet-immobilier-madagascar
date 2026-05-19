import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  FaHome,
  FaMapMarkerAlt,
  FaTag,
  FaRulerCombined,
  FaBed,
  FaFileAlt,
  FaCheckCircle,
} from 'react-icons/fa';
import { annoncesAPI, authAPI, handleAPIError } from '../services/api';
import { toast } from 'react-toastify';
import PhotoUpload from '../components/PhotoUpload';

const Publier = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = authAPI.getCurrentUser();
  const forfaitChoisi = location.state?.forfaitChoisi;

  const [formData, setFormData] = useState({
    titre: '',
    description: '',
    statut: 'à vendre',
    type_bien: 'appartement',
    region: 'Analamanga',
    ville: 'Antananarivo',
    quartier: '',
    localisation: '',
    prix: '',
    surface: '',
    nombre_pieces: '',
    chambres: '',
    salles_bain: '',
    parking: false,
    piscine: false,
    etage: '',
    meuble: false,
  });

  const [photos, setPhotos] = useState([]);
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async () => {
    if (!currentUser || !currentUser.id_annonceur) {
      toast.error("Vous devez être connecté en tant qu'annonceur");
      navigate('/connexion');
      return;
    }

    // Validation manuelle
    if (!formData.titre || !formData.prix || !formData.description) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    try {
      setSubmitting(true);

      const localisationComplete = `${formData.quartier}, ${formData.ville}, ${formData.region}`;

      const annonceData = {
        ...formData,
        localisation: localisationComplete,
        id_annonceur: currentUser.id_annonceur,
        id_forfait: forfaitChoisi?.id_forfait || 1,
        prix: parseFloat(formData.prix),
        surface: parseFloat(formData.surface) || null,
        nombre_pieces: parseInt(formData.nombre_pieces) || 0,
        chambres: parseInt(formData.chambres) || 0,
        salles_bain: parseInt(formData.salles_bain) || 0,
        etage: parseInt(formData.etage) || null,
        photos: photos,
      };

      const response = await annoncesAPI.create(annonceData);

      if (response.success) {
        const nouvelleAnnonceId = response.data.id_annonce;

        if (forfaitChoisi && forfaitChoisi.id_forfait !== 1) {
          try {
            const paiementResponse = await fetch('http://localhost:5000/api/paiements/simuler', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                id_annonceur: currentUser.id_annonceur,
                id_forfait: forfaitChoisi.id_forfait,
                id_annonce: nouvelleAnnonceId,
                montant: forfaitChoisi.prix,
              }),
            });
            const paiementData = await paiementResponse.json();
            if (paiementData.success) {
              toast.success(`Annonce créée avec forfait ${forfaitChoisi.nom} ! En attente de validation admin.`);
            } else {
              toast.warning('Annonce créée mais erreur lors du paiement.');
            }
          } catch {
            toast.warning('Annonce créée mais erreur lors du paiement.');
          }
        } else {
          toast.success('Annonce gratuite créée ! En attente de validation.');
        }
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Erreur:', error);
      if (error.response?.data?.code === 'QUOTA_REACHED') {
        toast.error(error.response.data.message);
        navigate('/choisir-forfait-avant-publication');
      } else {
        toast.error(handleAPIError(error));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const nextStep = () => { if (step < 3) setStep(step + 1); };
  const prevStep = () => { if (step > 1) setStep(step - 1); };

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">

        {/* En-tête */}
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-semibold text-neutral-900">Publier une annonce</h1>
          <p className="text-sm text-neutral-600">Remplissez le formulaire pour publier votre bien immobilier</p>
          {forfaitChoisi && (
            <div className="mt-4 rounded-lg border border-neutral-200 bg-white p-4 text-sm text-neutral-700">
              <p>
                <strong>Forfait sélectionné :</strong> {forfaitChoisi.nom}
                {forfaitChoisi.prix > 0 && ` - ${forfaitChoisi.prix.toLocaleString()} Ar`}
              </p>
            </div>
          )}
        </div>

        {/* Indicateur d'étapes */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex flex-1 items-center">
                <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                  step >= s ? 'bg-gray-800 text-white' : 'bg-neutral-200 text-neutral-600'
                }`}>
                  {step > s ? <FaCheckCircle /> : s}
                </div>
                {s < 3 && <div className={`mx-2 h-px flex-1 ${step > s ? 'bg-gray-800' : 'bg-neutral-200'}`} />}
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs text-neutral-600">
            <span className={step >= 1 ? 'font-medium text-neutral-900' : ''}>Informations générales</span>
            <span className={step >= 2 ? 'font-medium text-neutral-900' : ''}>Localisation</span>
            <span className={step >= 3 ? 'font-medium text-neutral-900' : ''}>Détails et options</span>
          </div>
        </div>

        {/* Contenu des étapes - SANS form */}
        <div className="card mb-6">

          {/* Étape 1 */}
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="mb-4 flex items-center text-xl font-semibold text-neutral-900">
                <FaHome className="mr-2 text-neutral-500" />Informations générales
              </h2>
              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-700">Titre *</label>
                <input type="text" name="titre" value={formData.titre} onChange={handleChange}
                  placeholder="Ex: Belle villa moderne avec piscine" className="input-field" />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">Statut *</label>
                  <select name="statut" value={formData.statut} onChange={handleChange} className="select-field">
                    <option value="à vendre">À vendre</option>
                    <option value="à louer">À louer</option>
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">Type de bien *</label>
                  <select name="type_bien" value={formData.type_bien} onChange={handleChange} className="select-field">
                    <option value="appartement">Appartement</option>
                    <option value="villa">Villa</option>
                    <option value="terrain">Terrain</option>
                    <option value="bureau">Bureau</option>
                    <option value="commerce">Local commercial</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-2 flex items-center text-sm font-medium text-neutral-700">
                  <FaTag className="mr-2" />Prix (Ariary) *
                </label>
                <input type="number" name="prix" value={formData.prix} onChange={handleChange}
                  placeholder={formData.statut === 'à louer' ? 'Prix par mois' : 'Prix de vente'} className="input-field" />
              </div>
              <div>
                <label className="mb-2 flex items-center text-sm font-medium text-neutral-700">
                  <FaFileAlt className="mr-2" />Description *
                </label>
                <textarea name="description" value={formData.description} onChange={handleChange}
                  rows={6} placeholder="Décrivez votre bien en détail..." className="input-field" />
              </div>
            </div>
          )}

          {/* Étape 2 */}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="mb-4 flex items-center text-xl font-semibold text-neutral-900">
                <FaMapMarkerAlt className="mr-2 text-neutral-500" />Localisation
              </h2>
              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-700">Région *</label>
                <select name="region" value={formData.region} onChange={handleChange} className="select-field">
                  <option value="Analamanga">Analamanga</option>
                  <option value="Vakinankaratra">Vakinankaratra</option>
                  <option value="Atsinanana">Atsinanana</option>
                  <option value="Diana">Diana</option>
                  <option value="Atsimo Andrefana">Atsimo Andrefana</option>
                  <option value="Boeny">Boeny</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-700">Ville *</label>
                <input type="text" name="ville" value={formData.ville} onChange={handleChange}
                  placeholder="Ex: Antananarivo" className="input-field" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-700">Quartier *</label>
                <input type="text" name="quartier" value={formData.quartier} onChange={handleChange}
                  placeholder="Ex: Ivandry, Analakely..." className="input-field" />
              </div>
            </div>
          )}

          {/* Étape 3 */}
          {step === 3 && (
            <div className="space-y-6">
              <h2 className="mb-4 flex items-center text-xl font-semibold text-neutral-900">
                <FaRulerCombined className="mr-2 text-neutral-500" />Détails du bien
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">Surface (m²)</label>
                  <input type="number" name="surface" value={formData.surface} onChange={handleChange}
                    placeholder="Ex: 120" className="input-field" />
                </div>
                <div>
                  <label className="mb-2 flex items-center text-sm font-medium text-neutral-700">
                    <FaBed className="mr-2" />Nombre de pièces
                  </label>
                  <input type="number" name="nombre_pieces" value={formData.nombre_pieces} onChange={handleChange}
                    placeholder="Ex: 4" className="input-field" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">Chambres</label>
                  <input type="number" name="chambres" value={formData.chambres} onChange={handleChange}
                    placeholder="Ex: 3" className="input-field" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">Salles de bain</label>
                  <input type="number" name="salles_bain" value={formData.salles_bain} onChange={handleChange}
                    placeholder="Ex: 2" className="input-field" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">Étage</label>
                  <input type="number" name="etage" value={formData.etage} onChange={handleChange}
                    placeholder="Ex: 3" className="input-field" />
                </div>
              </div>

              <div>
                <label className="mb-3 block text-sm font-medium text-neutral-700">Options et équipements</label>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {[
                    { name: 'parking', label: 'Parking' },
                    { name: 'piscine', label: 'Piscine' },
                    { name: 'meuble', label: 'Meublé' },
                  ].map((opt) => (
                    <label key={opt.name} className="flex items-center gap-3 rounded-lg border border-neutral-200 p-3 text-sm text-neutral-800 hover:bg-neutral-50">
                      <input type="checkbox" name={opt.name} checked={formData[opt.name]} onChange={handleChange}
                        className="h-4 w-4 rounded border-neutral-300" />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* ✅ PHOTOS */}
              <PhotoUpload photos={photos} setPhotos={setPhotos} />

              <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-xs text-neutral-600">
                <p><strong>Note :</strong> Votre annonce sera soumise à validation par un administrateur avant d&apos;être publiée.</p>
              </div>
            </div>
          )}
        </div>

        {/* ✅ BOUTONS EN DEHORS DU FORM */}
        <div className="flex items-center justify-between">
          {step > 1 ? (
            <button type="button" onClick={prevStep} className="btn-secondary">Précédent</button>
          ) : (
            <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary">Annuler</button>
          )}
          {step < 3 ? (
            <button type="button" onClick={nextStep} className="btn-primary">Suivant</button>
          ) : (
            <button type="button" onClick={handleSubmit} disabled={submitting}
              className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
              {submitting ? 'Publication en cours...' : "Publier l'annonce"}
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

export default Publier;