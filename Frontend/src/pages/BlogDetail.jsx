import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FaCalendar, FaUser, FaArrowLeft } from 'react-icons/fa';
import axios from 'axios';

const BlogDetail = () => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`http://localhost:5000/api/blog/${id}`)
      .then(res => { if (res.data.success) setArticle(res.data.data); })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  const formatDate = (d) => new Date(d).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'long', year: 'numeric'
  });

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-t-transparent" style={{ borderColor: '#01757A' }} />
    </div>
  );

  if (!article) return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-neutral-500">Article non trouvé.</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-neutral-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Link to="/blog" className="mb-6 inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-800">
          <FaArrowLeft /> Retour au blog
        </Link>
        <div className="rounded-xl border border-neutral-200 bg-white p-8 shadow-sm">
          <span className="mb-3 inline-block rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-neutral-700">
            {article.categorie}
          </span>
          <h1 className="mb-4 text-2xl font-bold text-neutral-900">{article.titre}</h1>
          <div className="mb-6 flex items-center gap-4 text-xs text-neutral-500">
            <span className="flex items-center gap-1"><FaCalendar /> {formatDate(article.date_publication)}</span>
            <span className="flex items-center gap-1"><FaUser /> {article.auteur}</span>
          </div>
          {article.image_url && (
            <img src={article.image_url} alt={article.titre} className="mb-6 w-full rounded-lg object-cover" style={{ maxHeight: 300 }} />
          )}
          <p className="text-sm leading-relaxed text-neutral-700">{article.contenu}</p>
        </div>
      </div>
    </div>
  );
};

export default BlogDetail;