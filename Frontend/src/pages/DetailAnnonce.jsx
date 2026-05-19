import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FaMapMarkerAlt,
  FaRulerCombined,
  FaBed,
  FaTag,
  FaUser,
  FaPhone,
  FaEnvelope,
  FaArrowLeft,
  FaCheckCircle,
  FaStar,
} from 'react-icons/fa';
import { annoncesAPI, contactAPI, authAPI, handleAPIError } from '../services/api';
import { toast } from 'react-toastify';

const DetailAnnonce = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [annonce, setAnnonce] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showContactForm, setShowContactForm] = useState(false);

  const currentUser = authAPI.getCurrentUser();
  const role = authAPI.getRole();

  // ✅ Formulaire étendu avec nom, email, téléphone
  const [contactForm, setContactForm] = useState({
    nom: currentUser?.nom || '',
    email: currentUser?.email || '',
    telephone: currentUser?.telephone || '',
    message: '',
  });

  useEffect(() => {
    loadAnnonce();
  }, [id]);

  const loadAnnonce = async () => {
    try {
      setLoading(true);
      const response = await annoncesAPI.getById(id);
      if (response.success) {
        setAnnonce(response.data);
      }
    } catch (error) {
      toast.error(handleAPIError(error));
      navigate('/annonces');
    } finally {
      setLoading(false);
    }
  };

  const formatPrix = (prix) => {
    if (prix >= 1000000) {
      return `${(prix / 1000000).toFixed(1)} M Ar`;
    } else if (prix >= 1000) {
      return `${(prix / 1000).toFixed(0)} K Ar`;
    }
    return `${prix} Ar`;
  };

  // ✅ Plus de vérification de connexion — tout visiteur peut contacter
  const handleContactSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await contactAPI.send({
        nom: contactForm.nom,
        email: contactForm.email,
        telephone: contactForm.telephone,
        message: contactForm.message,
        id_annonce: annonce.id_annonce,
      });
      if (response.success) {
        toast.success('Message envoyé avec succès !');
        setContactForm({ nom: '', email: '', telephone: '', message: '' });
        setShowContactForm(false);
      }
    } catch (error) {
      toast.error(handleAPIError(error));
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-page-50">
        <div className="h-16 w-16 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  if (!annonce) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-page-50">
        <div className="text-center">
          <h2 className="mb-4 text-2xl font-semibold text-neutral-900">
            Annonce non trouvée
          </h2>
          <button
            onClick={() => navigate('/annonces')}
            className="btn-primary px-6"
          >
            Retour aux annonces
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-page-50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Bouton retour */}
        <button
          onClick={() => navigate('/annonces')}
          className="mb-6 flex items-center space-x-2 text-sm font-medium text-primary-600 hover:text-primary-700"
        >
          <FaArrowLeft />
          <span>Retour aux annonces</span>
        </button>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Colonne principale */}
          <div className="space-y-6 lg:col-span-2">
            {/* Galerie photos */}
            <div className="overflow-hidden rounded-3xl border border-white bg-white shadow-card">
              {annonce.photos && annonce.photos.length > 0 ? (
                <>
                  <div className="h-96 bg-neutral-100">
                    <img
                      src={
                        annonce.photos[selectedImage]?.url_photo ||
                        annonce.photos[0]?.url_photo
                      }
                      alt={annonce.titre}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.target.src =
                          "https://via.placeholder.com/800x600/1f2937/ffffff?text=Pas+d'image";
                      }}
                    />
                  </div>
                  {annonce.photos.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto p-4">
                      {annonce.photos.map((photo, index) => (
                        <img
                          key={index}
                          src={photo.url_photo}
                          alt={`Photo ${index + 1}`}
                          onClick={() => setSelectedImage(index)}
                          className={`h-20 w-20 cursor-pointer rounded-lg object-cover transition ${
                            selectedImage === index
                              ? 'ring-2 ring-primary-500'
                              : 'opacity-80 hover:opacity-100'
                          }`}
                          onError={(e) => {
                            e.target.src =
                              'https://via.placeholder.com/100/1f2937/ffffff?text=Image';
                          }}
                        />
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="flex h-96 items-center justify-center bg-neutral-100">
                  <span className="text-lg text-neutral-500">
                    Aucune photo disponible
                  </span>
                </div>
              )}
            </div>

            {/* Informations principales */}
            <div className="rounded-3xl border border-white bg-white p-6 shadow-card">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <h1 className="mb-2 text-2xl font-semibold text-neutral-900 md:text-3xl">
                    {annonce.titre}
                  </h1>
                  <div className="mb-4 flex items-center text-sm text-neutral-600">
                    <FaMapMarkerAlt className="mr-2 text-primary-500" />
                    <span>
                      {annonce.quartier}, {annonce.ville}, {annonce.region}
                    </span>
                  </div>
                </div>
                <span
                  className={`rounded-full px-4 py-2 text-xs font-semibold text-white ${
                    annonce.statut === 'à vendre'
                      ? 'bg-primary-500'
                      : 'bg-neutral-900'
                  }`}
                >
                  {annonce.statut === 'à vendre' ? 'À vendre' : 'À louer'}
                </span>
              </div>

              <div className="mb-6 flex items-center text-3xl font-semibold text-primary-600">
                <FaTag className="mr-3 text-primary-500" />
                <span>{formatPrix(annonce.prix)}</span>
                {annonce.statut === 'à louer' && (
                  <span className="ml-2 text-xl text-neutral-500">/mois</span>
                )}
              </div>

              {/* Caractéristiques */}
              <div className="mb-6 grid grid-cols-2 gap-4 rounded-2xl bg-page-50 p-4 text-sm md:grid-cols-4">
                <div className="text-center">
                  <div className="mb-1 text-xs uppercase tracking-wide text-neutral-500">
                    Type
                  </div>
                  <div className="font-semibold capitalize text-neutral-900">
                    {annonce.type_bien}
                  </div>
                </div>
                {annonce.surface > 0 && (
                  <div className="text-center">
                    <div className="mb-1 text-xs uppercase tracking-wide text-neutral-500">
                      Surface
                    </div>
                    <div className="flex items-center justify-center font-semibold text-neutral-900">
                      <FaRulerCombined className="mr-1 text-neutral-400" />
                      {annonce.surface} m²
                    </div>
                  </div>
                )}
                {annonce.nombre_pieces > 0 && (
                  <div className="text-center">
                    <div className="mb-1 text-xs uppercase tracking-wide text-neutral-500">
                      Pièces
                    </div>
                    <div className="flex items-center justify-center font-semibold text-neutral-900">
                      <FaBed className="mr-1 text-neutral-400" />
                      {annonce.nombre_pieces}
                    </div>
                  </div>
                )}
                {annonce.chambres > 0 && (
                  <div className="text-center">
                    <div className="mb-1 text-xs uppercase tracking-wide text-neutral-500">
                      Chambres
                    </div>
                    <div className="font-semibold text-neutral-900">
                      {annonce.chambres}
                    </div>
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <h2 className="mb-3 text-lg font-semibold text-neutral-900">
                  Description
                </h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-700">
                  {annonce.description}
                </p>
              </div>

              {/* Équipements */}
              <div className="mt-6">
                <h2 className="mb-3 text-lg font-semibold text-neutral-900">
                  Équipements
                </h2>
                <div className="grid grid-cols-2 gap-3 text-sm md:grid-cols-3">
                  {annonce.parking && (
                    <div className="flex items-center text-primary-600">
                      <FaCheckCircle className="mr-2" />
                      <span>Parking</span>
                    </div>
                  )}
                  {annonce.piscine && (
                    <div className="flex items-center text-primary-600">
                      <FaCheckCircle className="mr-2" />
                      <span>Piscine</span>
                    </div>
                  )}
                  {annonce.meuble && (
                    <div className="flex items-center text-primary-600">
                      <FaCheckCircle className="mr-2" />
                      <span>Meublé</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar contact */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-3xl border border-white bg-white p-6 shadow-card">
              <h3 className="mb-4 text-lg font-semibold text-neutral-900">
                Contact annonceur
              </h3>
              <div className="mb-6 space-y-3 text-sm">
                <div className="flex items-center text-neutral-800">
                  <FaUser className="mr-3 text-primary-600" />
                  <span className="font-medium">{annonce.annonceur_nom}</span>
                </div>
                <div className="flex items-center text-neutral-800">
                  <FaPhone className="mr-3 text-primary-600" />
                  <a
                    href={`tel:${annonce.annonceur_telephone}`}
                    className="hover:text-primary-600"
                  >
                    {annonce.annonceur_telephone}
                  </a>
                </div>
                <div className="flex items-center text-neutral-800">
                  <FaEnvelope className="mr-3 text-primary-600" />
                  <a
                    href={`mailto:${annonce.annonceur_email}`}
                    className="break-all hover:text-primary-600"
                  >
                    {annonce.annonceur_email}
                  </a>
                </div>
              </div>

              {/* Bouton Booster */}
              {currentUser && currentUser.id_annonceur === annonce.id_annonceur && (
                <Link
                  to={`/choisir-forfait/${annonce.id_annonce}`}
                  className="mb-3 flex w-full items-center justify-center space-x-2 rounded-full bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600"
                >
                  <FaStar />
                  <span>Booster cette annonce</span>
                </Link>
              )}

              {/* ✅ Formulaire de contact ouvert à tous */}
              {!showContactForm ? (
                <button
                  onClick={() => setShowContactForm(true)}
                  className="btn-primary w-full py-3 text-sm"
                >
                  Envoyer un message
                </button>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-3">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-neutral-700">
                      Nom <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={contactForm.nom}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, nom: e.target.value })
                      }
                      required
                      placeholder="Votre nom"
                      className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 shadow-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-neutral-700">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={contactForm.email}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, email: e.target.value })
                      }
                      required
                      placeholder="votre@email.com"
                      className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 shadow-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-neutral-700">
                      Téléphone
                    </label>
                    <input
                      type="tel"
                      value={contactForm.telephone}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, telephone: e.target.value })
                      }
                      placeholder="034 XX XXX XX"
                      className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 shadow-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-neutral-700">
                      Message <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={contactForm.message}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, message: e.target.value })
                      }
                      required
                      rows="4"
                      placeholder="Bonjour, je suis intéressé(e) par ce bien..."
                      className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 shadow-sm placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
                    />
                  </div>
                  <div className="flex space-x-2">
                    <button
                      type="submit"
                      className="flex-1 rounded-full bg-primary-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-600"
                    >
                      Envoyer
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowContactForm(false)}
                      className="rounded-full bg-neutral-100 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-200"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailAnnonce;