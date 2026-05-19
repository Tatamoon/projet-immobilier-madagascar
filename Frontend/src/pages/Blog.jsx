import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaCalendar, FaUser, FaArrowRight, FaStar, FaHome, FaMapMarkerAlt, FaTag } from 'react-icons/fa';
import axios from 'axios';

const Blog = () => {
  const [articles, setArticles] = useState([]);
  const [annoncesPremium, setAnnoncesPremium] = useState([]);
  const [categorieActive, setCategorieActive] = useState('Tous');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadArticles(), loadAnnoncesPremium()]);
    } catch (error) {
      console.error('Erreur chargement blog:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadArticles = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/blog');
      if (response.data.success) setArticles(response.data.data);
    } catch (error) {
      console.error('Erreur articles:', error);
    }
  };

  const loadAnnoncesPremium = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/annonces');
      if (response.data.success) {
        const premium = response.data.data.filter(a => a.en_avant === 1);
        setAnnoncesPremium(premium);
      }
    } catch (error) {
      console.error('Erreur annonces premium:', error);
    }
  };

  const formatPrix = (prix) => {
    if (prix >= 1000000) return `${(prix / 1000000).toFixed(1)} M Ar`;
    if (prix >= 1000) return `${(prix / 1000).toFixed(0)} K Ar`;
    return `${prix} Ar`;
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'long', year: 'numeric'
  });

  /* ── Image par défaut selon catégorie ── */
  const getImageArticle = (article) => {
    if (article.image_url) return article.image_url;
    const map = {
      'Quartiers': '/quartier.jpg',
      'Guides':    '/guide.jpg',
      'Marché':    '/marcher.jpg',
    };
    return map[article.categorie] || '/guide.JPG';
  };

  const categories = ['Tous', 'Guides', 'Marché', 'Quartiers'];

  const articlesFiltres = categorieActive === 'Tous'
    ? articles
    : articles.filter(a => a.categorie === categorieActive);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50">
        <div className="h-12 w-12 animate-spin rounded-full border-2 border-t-transparent" style={{ borderColor: '#01757A' }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">

      {/* En-tête */}
      <header className="bg-white border-b border-neutral-200 px-4 py-10">
        <div className="mx-auto max-w-7xl">
          <h1 className="mb-3 text-3xl font-semibold text-neutral-900">
            Blog Immobilier Madagascar
          </h1>
          <p className="text-sm text-neutral-600">
            Guides, analyses et conseils d&apos;experts pour réussir votre projet immobilier.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10">

        {/* ── Section Annonces Premium ── */}
        {annoncesPremium.length > 0 && (
          <section className="mb-12">
            <div className="mb-4 flex items-center gap-2">
              <FaStar className="text-yellow-400" />
              <h2 className="text-lg font-semibold text-neutral-900">Annonces à la une</h2>
              <span className="rounded-full px-2 py-0.5 text-xs font-semibold text-white" style={{ background: '#01757A' }}>
                Premium
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {annoncesPremium.map((annonce) => (
                <Link
                  key={annonce.id_annonce}
                  to={`/annonces/${annonce.id_annonce}`}
                  className="group relative overflow-hidden rounded-xl border border-yellow-200 bg-white shadow-sm transition hover:shadow-md"
                >
                  {/* Badge Premium */}
                  <div className="absolute top-3 left-3 z-10 flex items-center gap-1 rounded-full bg-yellow-400 px-2 py-0.5 text-xs font-bold text-yellow-900">
                    <FaStar className="text-[10px]" />
                    Premium
                  </div>
                  {/* Photo */}
                  <div className="h-44 overflow-hidden bg-neutral-100">
                    {annonce.photo_principale ? (
                      <img
                        src={annonce.photo_principale}
                        alt={annonce.titre}
                        className="h-full w-full object-cover transition group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-5xl">🏠</div>
                    )}
                  </div>
                  {/* Infos */}
                  <div className="p-4">
                    <h3 className="mb-1 line-clamp-1 font-semibold text-neutral-900 group-hover:text-teal-700">
                      {annonce.titre}
                    </h3>
                    <div className="mb-2 flex items-center gap-1 text-xs text-neutral-500">
                      <FaMapMarkerAlt className="text-teal-500" />
                      <span>{annonce.ville} — {annonce.quartier}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-teal-700">{formatPrix(annonce.prix)}</span>
                      <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs capitalize text-neutral-600">
                        {annonce.type_bien}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-1 text-xs font-semibold text-teal-600">
                      <span>Voir l'annonce</span>
                      <FaArrowRight className="text-[10px]" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ── Filtres catégories ── */}
        <div className="mb-8 flex flex-wrap gap-3 text-sm">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategorieActive(cat)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                categorieActive === cat
                  ? 'text-white shadow-sm'
                  : 'bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-50'
              }`}
              style={categorieActive === cat ? { background: '#01757A' } : {}}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* ── Articles ── */}
        {articlesFiltres.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-neutral-500">Aucun article dans cette catégorie pour l'instant.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {articlesFiltres.map((article) => (
              <article key={article.id_blog} className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm transition hover:shadow-md">
                {/* Image */}
                <div className="h-40 overflow-hidden bg-neutral-100">
                  <img
                    src={getImageArticle(article)}
                    alt={article.titre}
                    className="h-full w-full object-cover transition hover:scale-105"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                </div>
                <div className="p-5 text-sm">
                  <div className="mb-2 flex items-start justify-between">
                    <span className="rounded-full bg-neutral-100 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-neutral-700">
                      {article.categorie}
                    </span>
                  </div>
                  <h2 className="mb-2 line-clamp-2 text-base font-semibold text-neutral-900">
                    {article.titre}
                  </h2>
                  <p className="mb-3 line-clamp-3 text-xs text-neutral-600">
                    {article.contenu}
                  </p>
                  <div className="mb-3 space-y-1 border-t border-neutral-200 pt-3 text-xs text-neutral-500">
                    <div className="flex items-center gap-2">
                      <FaCalendar className="text-neutral-400" />
                      <span>{formatDate(article.date_publication)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FaUser className="text-neutral-400" />
                      <span>{article.auteur}</span>
                    </div>
                  </div>
                  <Link
                    to={`/blog/${article.id_blog}`}
                    className="inline-flex items-center gap-2 text-xs font-semibold hover:opacity-80"
                    style={{ color: '#01757A' }}
                  >
                    <span>Lire l&apos;article</span>
                    <FaArrowRight className="text-[11px]" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Blog;