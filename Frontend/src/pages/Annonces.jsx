import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaFilter, FaThLarge, FaList, FaSearch, FaChevronDown, FaMapMarkerAlt, FaTimes, FaCheck } from 'react-icons/fa';
import { annoncesAPI, handleAPIError } from '../services/api';
import { toast } from 'react-toastify';
import AnnonceCard from '../components/AnnonceCard';

/* ── Données ── */
const VILLES = [
  'Antananarivo', 'Toamasina', 'Antsirabe', 'Fianarantsoa',
  'Mahajanga', 'Toliara', 'Antsiranana', 'Ambositra', 'Ambatolampy', 'Moramanga',
];

const QUARTIERS = [
  'Ivandry', 'Ambohidratrimo', 'Ankorondrano', 'Andraharo', 'Ambanidia',
  'Behoririka', 'Analakely', 'Tsaralalàna', 'Ankadivato', 'Ambodivona',
  'Faravohitra', 'Isoraka', 'Mahamasina', 'Isotry', 'Ampefiloha',
  'Barikadimy', 'Tanambao', 'Ambodiriana', 'Morafeno', 'Andranomanalina',
  'Sahanivotry', 'Antsenakely', 'Ambozontany', 'Mahabibo', 'Amborovy',
  'Mangarivotra', 'Mahavatse', 'Tsimenatse', 'Lazaretto', 'Orangea',
];

/* ══════════════════════════════════════
   Composant LocationButton
   — bouton compact, panel au clic
══════════════════════════════════════ */
const LocationButton = ({ label, value, onChange, options }) => {
  const [open, setOpen]     = useState(false);
  const [search, setSearch] = useState('');
  const ref      = useRef(null);
  const inputRef = useRef(null);

  const filtered = options.filter(o =>
    o.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (open) {
      setSearch('');
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  const select = (val) => { onChange(val); setOpen(false); };
  const clear  = (e)   => { e.stopPropagation(); onChange(''); };

  return (
    <div ref={ref} className="relative">

      {/* ── Bouton compact ── */}
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={`
          w-full flex items-center justify-between gap-1.5
          rounded-lg border px-2.5 py-2 text-xs font-medium
          transition-all duration-200 shadow-sm
          ${open
            ? 'border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-100'
            : value
              ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
              : 'border-neutral-200 bg-neutral-50 text-neutral-500 hover:border-emerald-300 hover:bg-white hover:text-neutral-700'
          }
        `}
      >
        <span className="flex items-center gap-1.5 truncate min-w-0">
          <FaMapMarkerAlt
            className={value ? 'text-emerald-500 shrink-0' : 'text-neutral-400 shrink-0'}
            style={{ fontSize: '10px' }}
          />
          <span className="truncate">{value || label}</span>
        </span>
        <span className="flex items-center gap-1 shrink-0">
          {value && (
            <span
              onClick={clear}
              className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-200 hover:bg-red-200 hover:text-red-600 text-emerald-600 cursor-pointer transition-colors"
            >
              <FaTimes style={{ fontSize: '7px' }} />
            </span>
          )}
          <FaChevronDown
            className={`transition-transform duration-200 ${open ? 'rotate-180 text-emerald-500' : 'text-neutral-400'}`}
            style={{ fontSize: '9px' }}
          />
        </span>
      </button>

      {/* ── Panel déroulant ── */}
      {open && (
        <div
          className="absolute left-0 z-50 mt-1.5 rounded-xl border border-neutral-200 bg-white shadow-2xl overflow-hidden"
          style={{
            minWidth: '200px',
            animation: 'locDrop 0.15s cubic-bezier(0.4,0,0.2,1) both',
          }}
        >
          {/* Barre de recherche */}
          <div className="p-2 border-b border-neutral-100">
            <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5">
              <FaSearch className="text-neutral-400 shrink-0" style={{ fontSize: '10px' }} />
              <input
                ref={inputRef}
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={`Rechercher…`}
                className="flex-1 bg-transparent text-xs text-neutral-700 outline-none placeholder:text-neutral-400 min-w-0"
              />
              {search && (
                <FaTimes
                  onClick={() => setSearch('')}
                  className="text-neutral-400 hover:text-neutral-600 cursor-pointer shrink-0"
                  style={{ fontSize: '9px' }}
                />
              )}
            </div>
          </div>

          {/* Liste des options */}
          <ul className="max-h-48 overflow-y-auto py-1">
            <li>
              <button
                type="button"
                onClick={() => select('')}
                className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs text-left transition-colors
                  ${!value
                    ? 'bg-emerald-50 text-emerald-600 font-semibold'
                    : 'text-neutral-400 hover:bg-neutral-50'
                  }`}
              >
                <span className="w-3 shrink-0">
                  {!value && <FaCheck style={{ fontSize: '8px' }} />}
                </span>
                <span className="italic">Tous / Indifférent</span>
              </button>
            </li>

            {filtered.length === 0 ? (
              <li className="px-3 py-3 text-center text-xs text-neutral-400">
                Aucun résultat pour « {search} »
              </li>
            ) : (
              filtered.map(opt => (
                <li key={opt}>
                  <button
                    type="button"
                    onClick={() => select(opt)}
                    className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs text-left transition-colors
                      ${value === opt
                        ? 'bg-emerald-50 text-emerald-700 font-semibold'
                        : 'text-neutral-700 hover:bg-neutral-50 hover:text-emerald-600'
                      }`}
                  >
                    <span className="w-3 shrink-0">
                      {value === opt && <FaCheck className="text-emerald-500" style={{ fontSize: '8px' }} />}
                    </span>
                    <FaMapMarkerAlt
                      className={value === opt ? 'text-emerald-400 shrink-0' : 'text-neutral-300 shrink-0'}
                      style={{ fontSize: '9px' }}
                    />
                    <span className="truncate">{opt}</span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}

      <style>{`
        @keyframes locDrop {
          from { opacity: 0; transform: translateY(-5px) scaleY(0.96); }
          to   { opacity: 1; transform: translateY(0) scaleY(1); }
        }
      `}</style>
    </div>
  );
};

/* ══════════════════════════════════════
   Page Annonces
══════════════════════════════════════ */
const Annonces = () => {
  const [searchParams] = useSearchParams();
  const [annonces, setAnnonces]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [viewMode, setViewMode]       = useState('grid');
  const [showFilters, setShowFilters] = useState(true);

  const [filtres, setFiltres] = useState({
    statut: searchParams.get('statut') || '',
    type_bien: searchParams.get('type_bien') || '',
    ville: searchParams.get('ville') || '',
    quartier: '',
    prix_min: '',
    prix_max: '',
    surface_min: '',
    nombre_pieces_min: '',
    parking: false,
    piscine: false,
    meuble: false,
  });

  useEffect(() => {
    rechercherAnnonces();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rechercherAnnonces = async () => {
    try {
      setLoading(true);
      const filtresActifs = {};
      Object.keys(filtres).forEach(key => {
        if (filtres[key] !== '' && filtres[key] !== false) filtresActifs[key] = filtres[key];
      });
      const response = await annoncesAPI.recherche(filtresActifs);
      if (response.success) {
        const resultatsTries = response.data.sort((a, b) => {
          if (a.en_avant && !b.en_avant) return -1;
          if (!a.en_avant && b.en_avant) return 1;
          return new Date(b.date_publication) - new Date(a.date_publication);
        });
        setAnnonces(resultatsTries);
      }
    } catch (error) {
      toast.error(handleAPIError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFiltres({ ...filtres, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    rechercherAnnonces();
  };

  const resetFilters = () => {
    setFiltres({
      statut: '', type_bien: '', ville: '', quartier: '',
      prix_min: '', prix_max: '', surface_min: '', nombre_pieces_min: '',
      parking: false, piscine: false, meuble: false,
    });
  };

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* En-tête */}
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-semibold text-neutral-900">
            Toutes les annonces immobilières
          </h1>
          <p className="text-sm text-neutral-600">
            {loading ? 'Chargement...' : `${annonces.length} bien(s) trouvé(s)`}
          </p>
        </div>

        <div className="flex flex-col gap-6 lg:flex-row">

          {/* ── Sidebar Filtres ── */}
          <div className={`lg:w-80 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="sticky top-24 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">

              <div className="mb-6 flex items-center justify-between">
                <h2 className="flex items-center text-xl font-semibold text-neutral-900">
                  <FaFilter className="mr-2 text-neutral-500" />
                  Filtres
                </h2>
                <button
                  onClick={resetFilters}
                  className="text-xs font-medium text-neutral-500 hover:text-neutral-700"
                >
                  Réinitialiser
                </button>
              </div>

              <form onSubmit={handleSearch} className="space-y-4">

                {/* Statut */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">Statut</label>
                  <select
                    name="statut"
                    value={filtres.statut}
                    onChange={handleFilterChange}
                    className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  >
                    <option value="">Tous</option>
                    <option value="à vendre">À vendre</option>
                    <option value="à louer">À louer</option>
                  </select>
                </div>

                {/* Type de bien */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">Type de bien</label>
                  <select
                    name="type_bien"
                    value={filtres.type_bien}
                    onChange={handleFilterChange}
                    className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  >
                    <option value="">Tous les types</option>
                    <option value="appartement">Appartement</option>
                    <option value="villa">Villa</option>
                    <option value="terrain">Terrain</option>
                    <option value="bureau">Bureau</option>
                    <option value="commerce">Commerce</option>
                  </select>
                </div>

                {/* ── Ville & Quartier : boutons compacts côte à côte ── */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">Localisation</label>
                  <div className="grid grid-cols-2 gap-2">
                    <LocationButton
                      label="Ville"
                      value={filtres.ville}
                      onChange={(val) => setFiltres(prev => ({ ...prev, ville: val }))}
                      options={VILLES}
                    />
                    <LocationButton
                      label="Quartier"
                      value={filtres.quartier}
                      onChange={(val) => setFiltres(prev => ({ ...prev, quartier: val }))}
                      options={QUARTIERS}
                    />
                  </div>
                </div>

                {/* Prix */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">Prix (Ar)</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      name="prix_min"
                      value={filtres.prix_min}
                      onChange={handleFilterChange}
                      placeholder="Min"
                      className="rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 shadow-sm placeholder:text-neutral-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                    />
                    <input
                      type="number"
                      name="prix_max"
                      value={filtres.prix_max}
                      onChange={handleFilterChange}
                      placeholder="Max"
                      className="rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 shadow-sm placeholder:text-neutral-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                    />
                  </div>
                </div>

                {/* Surface */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">Surface minimum (m²)</label>
                  <input
                    type="number"
                    name="surface_min"
                    value={filtres.surface_min}
                    onChange={handleFilterChange}
                    placeholder="Ex: 50"
                    className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 shadow-sm placeholder:text-neutral-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                {/* Nombre de pièces */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">Pièces minimum</label>
                  <select
                    name="nombre_pieces_min"
                    value={filtres.nombre_pieces_min}
                    onChange={handleFilterChange}
                    className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  >
                    <option value="">Indifférent</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                    <option value="5">5+</option>
                  </select>
                </div>

                {/* Critères supplémentaires */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">Critères supplémentaires</label>
                  <div className="space-y-2">
                    {[['parking', 'Parking'], ['piscine', 'Piscine'], ['meuble', 'Meublé']].map(([name, label]) => (
                      <label key={name} className="flex items-center text-sm text-neutral-700">
                        <input
                          type="checkbox"
                          name={name}
                          checked={filtres[name]}
                          onChange={handleFilterChange}
                          className="mr-2 rounded border-neutral-300 text-emerald-600 focus:ring-emerald-500"
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Bouton recherche */}
                <button type="submit" className="btn-primary w-full py-3 text-sm">
                  <FaSearch />
                  <span>Appliquer les filtres</span>
                </button>

              </form>
            </div>
          </div>

          {/* ── Contenu principal ── */}
          <div className="flex-1">

            {/* Barre d'outils */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center space-x-2 text-sm font-medium text-emerald-600 hover:text-emerald-700 lg:hidden"
              >
                <FaFilter />
                <span>Filtres</span>
              </button>

              <div className="flex items-center space-x-2">
                <span className="text-sm text-neutral-600">Affichage :</span>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md border text-sm ${
                    viewMode === 'grid'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                      : 'border-neutral-200 bg-neutral-100 text-neutral-600'
                  }`}
                >
                  <FaThLarge />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-md border text-sm ${
                    viewMode === 'list'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                      : 'border-neutral-200 bg-neutral-100 text-neutral-600'
                  }`}
                >
                  <FaList />
                </button>
              </div>
            </div>

            {/* Résultats */}
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="h-16 w-16 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
              </div>
            ) : annonces.length === 0 ? (
              <div className="rounded-xl border border-neutral-200 bg-white p-12 text-center shadow-sm">
                <div className="mb-4 text-5xl">🏠</div>
                <h3 className="mb-2 text-xl font-semibold text-neutral-900">Aucune annonce trouvée</h3>
                <p className="mb-6 text-sm text-neutral-600">Essayez de modifier vos critères de recherche.</p>
                <button onClick={resetFilters} className="btn-primary px-6">
                  Réinitialiser les filtres
                </button>
              </div>
            ) : (
              <div className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3'
                  : 'space-y-4'
              }>
                {annonces.map((annonce) => (
                  <AnnonceCard key={annonce.id_annonce} annonce={annonce} />
                ))}
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default Annonces;