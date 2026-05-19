import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaHome, FaBuilding, FaMapMarkerAlt } from 'react-icons/fa';
import {
  HiOutlineHomeModern,
  HiOutlineMagnifyingGlass,
  HiOutlineShieldCheck,
} from 'react-icons/hi2';
import { annoncesAPI, handleAPIError } from '../services/api';
import { toast } from 'react-toastify';
import AnnonceCard from '../components/AnnonceCard';

/* ─── données des slides ─── */
const SLIDES = [
  {
    image: '/accueil.jpg',
    badge: 'Immobilier Premium à Madagascar',
    title: <>Trouvez le bien idéal<br />pour vivre ou investir.</>,
    sub: 'Des appartements, villas et terrains sélectionnés avec soin, dans les meilleurs quartiers de Madagascar.',
  },
  {
    image: '/accueil2.jpg',
    badge: 'Villas & Résidences',
    title: <>Des adresses d'exception<br />à Antananarivo.</>,
    sub: 'Découvrez les quartiers résidentiels les plus prisés de la capitale malgache.',
  },
  {
    image: '/accueil3.jpg',
    badge: 'Investissement immobilier',
    title: <>Investissez avec<br />confiance à Madagascar.</>,
    sub: 'Terrains, immeubles et commerces sélectionnés pour un investissement sûr et rentable.',
  },
];

const SLIDER_STYLE = `
  @keyframes heroFadeIn {
    from { opacity: 0; transform: scale(1.04); }
    to   { opacity: 1; transform: scale(1); }
  }
  @keyframes heroFadeOut {
    from { opacity: 1; transform: scale(1); }
    to   { opacity: 0; transform: scale(1.04); }
  }
  @keyframes textReveal {
    from { opacity: 0; transform: translateY(18px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .slide-entering {
    animation: heroFadeIn 1.2s cubic-bezier(0.4,0,0.2,1) forwards;
  }
  .slide-leaving {
    animation: heroFadeOut 1.2s cubic-bezier(0.4,0,0.2,1) forwards;
  }
  .text-reveal {
    animation: textReveal 0.8s cubic-bezier(0.4,0,0.2,1) both;
  }
  .dot-pill {
    transition: width 0.4s cubic-bezier(0.4,0,0.2,1), background 0.3s;
  }
  .arrow-btn {
    font-size: 28px;
    line-height: 1;
  }
`;

const Home = () => {
  const navigate = useNavigate();
  const [annoncesRecentes, setAnnoncesRecentes] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ─── slider state ─── */
  const [current, setCurrent]     = useState(0);
  const [prev, setPrev]           = useState(null);
  const [animating, setAnimating] = useState(false);

  /* refs pour éviter les closures périmées dans setInterval */
  const currentRef   = useRef(0);
  const animatingRef = useRef(false);
  const timerRef     = useRef(null);

  const [searchForm, setSearchForm] = useState({
    ville: '',
    type_bien: '',
    statut: '',
  });

  /* ─── goTo : stable grâce à useCallback + refs ─── */
  const goTo = useCallback((idx) => {
    if (animatingRef.current) return;
    if (idx === currentRef.current) return;
    animatingRef.current = true;
    setAnimating(true);
    setPrev(currentRef.current);
    currentRef.current = idx;
    setCurrent(idx);
    setTimeout(() => {
      setPrev(null);
      setAnimating(false);
      animatingRef.current = false;
    }, 1200);
  }, []);

  /* ─── autoplay — ne dépend QUE de goTo (stable) ─── */
  useEffect(() => {
    timerRef.current = setInterval(() => {
      const next = (currentRef.current + 1) % SLIDES.length;
      goTo(next);
    }, 5000);
    return () => clearInterval(timerRef.current);
  }, [goTo]);

  useEffect(() => {
    loadAnnoncesRecentes();
  }, []);

  const loadAnnoncesRecentes = async () => {
    try {
      setLoading(true);
      const response = await annoncesAPI.getAll();
      if (response.success) {
        setAnnoncesRecentes(response.data.slice(0, 6));
      }
    } catch (error) {
      toast.error(handleAPIError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchForm.ville)     params.append('ville', searchForm.ville);
    if (searchForm.type_bien) params.append('type_bien', searchForm.type_bien);
    if (searchForm.statut)    params.append('statut', searchForm.statut);
    navigate(`/annonces?${params.toString()}`);
  };

  const handleQuickFilter = (statut) => navigate(`/annonces?statut=${statut}`);

  return (
    <div className="min-h-screen bg-page-50">

      <style>{SLIDER_STYLE}</style>

      {/* ══════════════════════════════════════
          HERO SECTION — crossfade slider
      ══════════════════════════════════════ */}
      <section
        className="relative flex items-center overflow-hidden"
        style={{ height: '100vh', minHeight: '100vh' }}
      >
        {/* ── calques de photos animées ── */}
        {SLIDES.map((slide, idx) => {
          const isActive  = idx === current;
          const isLeaving = idx === prev;
          if (!isActive && !isLeaving) return null;
          return (
            <div
              key={idx}
              className={isActive ? 'slide-entering' : 'slide-leaving'}
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `url(${slide.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                zIndex: isActive ? 1 : 0,
              }}
            />
          );
        })}

        {/* ── overlay ── */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to right, rgba(0,0,0,0.70) 0%, rgba(0,0,0,0.40) 55%, rgba(0,0,0,0.12) 100%)',
            zIndex: 2,
          }}
        />

        {/* ── contenu ── */}
        <div
          className="relative mx-auto w-full max-w-7xl flex flex-col items-center justify-center px-4 text-center md:items-start md:text-left"
          style={{ zIndex: 3 }}
        >
          {/* Badge */}
          <div
            key={`badge-${current}`}
            className="text-reveal mb-4"
            style={{ animationDelay: '0.1s' }}
          >
            <span className="inline-flex items-center rounded-full bg-white/95 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-blue-700 shadow-lg backdrop-blur-sm">
              {SLIDES[current].badge}
            </span>
          </div>

          {/* Titre */}
          <h1
            key={`title-${current}`}
            className="text-reveal mb-3 max-w-4xl text-3xl font-black leading-tight text-white drop-shadow-lg md:text-4xl lg:text-5xl xl:text-6xl"
            style={{ animationDelay: '0.22s' }}
          >
            {SLIDES[current].title}
          </h1>

          {/* Sous-titre */}
          <p
            key={`sub-${current}`}
            className="text-reveal mb-5 max-w-2xl text-base font-light text-gray-100 drop-shadow-md md:text-lg"
            style={{ animationDelay: '0.36s' }}
          >
            {SLIDES[current].sub}
          </p>

          {/* Formulaire */}
          <div className="w-full max-w-4xl rounded-2xl bg-white/98 p-4 shadow-2xl backdrop-blur-md md:p-6">
            <form onSubmit={handleSearch} className="space-y-3">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800">
                    <FaMapMarkerAlt className="mr-1.5 inline text-blue-600" />
                    Localisation
                  </label>
                  <input
                    type="text"
                    placeholder="Ville ou quartier"
                    value={searchForm.ville}
                    onChange={(e) => setSearchForm({ ...searchForm, ville: e.target.value })}
                    className="w-full rounded-xl border-2 border-neutral-200 bg-white px-3 py-2.5 text-neutral-900 placeholder-neutral-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800">
                    <FaHome className="mr-1.5 inline text-blue-600" />
                    Type de bien
                  </label>
                  <select
                    value={searchForm.type_bien}
                    onChange={(e) => setSearchForm({ ...searchForm, type_bien: e.target.value })}
                    className="w-full rounded-xl border-2 border-neutral-200 bg-white px-3 py-2.5 text-neutral-900 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  >
                    <option value="">Tous les types</option>
                    <option value="appartement">Appartement</option>
                    <option value="villa">Villa</option>
                    <option value="terrain">Terrain</option>
                    <option value="immeuble">Immeuble</option>
                    <option value="bureau">Bureau</option>
                    <option value="commerce">Commerce</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800">
                    <FaBuilding className="mr-1.5 inline text-blue-600" />
                    Statut
                  </label>
                  <select
                    value={searchForm.statut}
                    onChange={(e) => setSearchForm({ ...searchForm, statut: e.target.value })}
                    className="w-full rounded-xl border-2 border-neutral-200 bg-white px-3 py-2.5 text-neutral-900 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  >
                    <option value="">Tous</option>
                    <option value="à vendre">À vendre</option>
                    <option value="à louer">À louer</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl py-3 text-base font-bold text-white shadow-xl transition duration-300 hover:shadow-2xl hover:opacity-95"
                style={{ background: 'linear-gradient(to right, #1e3a8a, #2563eb, #06b6d4)' }}
              >
                <FaSearch className="mr-2 inline" />
                Rechercher un bien
              </button>
            </form>

            <div className="mt-3 flex flex-wrap justify-center gap-3 md:justify-start">
              <button
                onClick={() => handleQuickFilter('à vendre')}
                className="rounded-lg px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90"
                style={{ background: 'linear-gradient(to right, #1e3a8a, #2563eb)' }}
              >
                Biens en vente
              </button>
              <button
                onClick={() => handleQuickFilter('à louer')}
                className="rounded-lg px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90"
                style={{ background: 'linear-gradient(to right, #2563eb, #06b6d4)' }}
              >
                Biens en location
              </button>
            </div>
          </div>
        </div>

        {/* ── dots ── */}
        <div
          className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2"
          style={{ zIndex: 4 }}
        >
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => goTo(idx)}
              aria-label={`Slide ${idx + 1}`}
              className="dot-pill h-2 rounded-full"
              style={{
                width: idx === current ? '28px' : '8px',
                background: idx === current ? '#ffffff' : 'rgba(255,255,255,0.45)',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
              }}
            />
          ))}
        </div>

        {/* ── flèches ── */}
        <button
          onClick={() => goTo((currentRef.current - 1 + SLIDES.length) % SLIDES.length)}
          aria-label="Slide précédent"
          className="arrow-btn absolute left-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition hover:bg-white/35"
          style={{ zIndex: 4 }}
        >
          ‹
        </button>
        <button
          onClick={() => goTo((currentRef.current + 1) % SLIDES.length)}
          aria-label="Slide suivant"
          className="arrow-btn absolute right-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition hover:bg-white/35"
          style={{ zIndex: 4 }}
        >
          ›
        </button>
      </section>

      {/* ══════════════════════════════════════
          ANNONCES RÉCENTES
      ══════════════════════════════════════ */}
      <section className="bg-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="mb-3 text-3xl font-bold text-neutral-900 md:text-4xl">
              Annonces récentes
            </h2>
            <p className="text-base text-neutral-600 md:text-lg">
              Les dernières opportunités sélectionnées pour vous.
            </p>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
            </div>
          ) : annoncesRecentes.length > 0 ? (
            <>
              <div className="mb-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {annoncesRecentes.map((annonce) => (
                  <AnnonceCard key={annonce.id_annonce} annonce={annonce} />
                ))}
              </div>
              <div className="text-center">
                <button
                  onClick={() => navigate('/annonces')}
                  className="inline-flex items-center gap-2 rounded-xl px-8 py-3 text-base font-semibold text-white shadow-lg hover:shadow-xl transition"
                  style={{ background: 'linear-gradient(to right, #1e3a8a, #2563eb)' }}
                >
                  <span>Voir toutes les annonces</span>
                  <FaSearch className="text-sm" />
                </button>
              </div>
            </>
          ) : null}
        </div>
      </section>

      {/* ══════════════════════════════════════
          AVANTAGES
      ══════════════════════════════════════ */}
      <section className="bg-neutral-50 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="mb-3 text-3xl font-bold text-neutral-900 md:text-4xl">
              Pourquoi choisir notre plateforme ?
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="rounded-2xl bg-white p-8 text-center shadow-md hover:shadow-lg transition">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                <HiOutlineHomeModern className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="mb-2 text-xl font-bold text-neutral-900">Large choix</h3>
              <p className="text-neutral-600">De nombreux biens dans les quartiers les plus recherchés.</p>
            </div>
            <div className="rounded-2xl bg-white p-8 text-center shadow-md hover:shadow-lg transition">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                <HiOutlineMagnifyingGlass className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="mb-2 text-xl font-bold text-neutral-900">Recherche précise</h3>
              <p className="text-neutral-600">Des filtres clairs pour trouver rapidement le bien adapté.</p>
            </div>
            <div className="rounded-2xl bg-white p-8 text-center shadow-md hover:shadow-lg transition">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                <HiOutlineShieldCheck className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="mb-2 text-xl font-bold text-neutral-900">Annonces vérifiées</h3>
              <p className="text-neutral-600">Des annonces contrôlées pour plus de confiance et de sérénité.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          CALL TO ACTION
      ══════════════════════════════════════ */}
      <section
        className="py-16 md:py-24"
        style={{ background: 'linear-gradient(to right, #1e3a8a, #2563eb, #06b6d4)' }}
      >
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h2 className="mb-4 text-3xl font-bold text-white md:text-4xl">
            Vous souhaitez publier une annonce ?
          </h2>
          <p className="mb-8 text-lg text-blue-100">
            Créez votre compte gratuitement et mettez en avant vos biens auprès d'une audience qualifiée.
          </p>
          <button
            onClick={() => navigate('/connexion')}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 text-base font-bold text-blue-700 shadow-xl transition hover:shadow-2xl hover:scale-105"
          >
            Publier une annonce
          </button>
        </div>
      </section>

    </div>
  );
};

export default Home;