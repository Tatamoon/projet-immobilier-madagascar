import React from 'react';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaRulerCombined, FaBed, FaTag } from 'react-icons/fa';

const AnnonceCard = ({ annonce }) => {
  const formatPrix = (prix) => {
    if (prix >= 1000000) {
      return `${(prix / 1000000).toFixed(1)} M Ar`;
    } else if (prix >= 1000) {
      return `${(prix / 1000).toFixed(0)} K Ar`;
    }
    return `${prix} Ar`;
  };

  const getStatutBadge = (statut) => {
    if (statut === 'à vendre') {
      return (
        <span className="absolute top-3 right-3 rounded-full bg-emerald-600/95 px-3 py-1 text-xs font-semibold text-white shadow-md">
          À vendre
        </span>
      );
    }
    return (
      <span className="absolute top-3 right-3 rounded-full bg-neutral-900/90 px-3 py-1 text-xs font-semibold text-white shadow-md">
        À louer
      </span>
    );
  };

  const getTypeBadge = (type) => {
    const colors = {
      villa: 'bg-emerald-50 text-emerald-700',
      appartement: 'bg-sky-50 text-sky-700',
      terrain: 'bg-lime-50 text-lime-700',
      bureau: 'bg-amber-50 text-amber-700',
      commerce: 'bg-rose-50 text-rose-700',
    };

    return (
      <span
        className={`${
          colors[type] || 'bg-neutral-100 text-neutral-700'
        } rounded-full px-2.5 py-1 text-xs font-medium`}
      >
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </span>
    );
  };

  const imageUrl = annonce.photo_principale || '/placeholder-house.jpg';

  return (
    <Link to={`/annonces/${annonce.id_annonce}`}>
      <div className="group cursor-pointer overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
        <div className="relative h-48 overflow-hidden">
          <img
            src={imageUrl}
            alt={annonce.titre}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            onError={(e) => {
              e.target.src =
                "https://via.placeholder.com/400x300/0f172a/ffffff?text=Pas+d'image";
            }}
          />

          {getStatutBadge(annonce.statut)}

         {(annonce.en_avant === 1 || annonce.en_avant === true || annonce.en_avant === '1') && (
            <span className="absolute top-3 left-3 rounded-full bg-amber-500/95 px-3 py-1 text-xs font-semibold text-white shadow-md">
              ⭐ Premium
            </span>
          )}
        </div>

        <div className="p-4">
          <h3 className="mb-2 line-clamp-2 text-lg font-semibold text-neutral-900 transition group-hover:text-neutral-700">
            {annonce.titre}
          </h3>

          <div className="mb-3">{getTypeBadge(annonce.type_bien)}</div>

          <div className="mb-3 flex items-center text-sm text-neutral-600">
            <FaMapMarkerAlt className="mr-2 text-neutral-500" />
            <span className="line-clamp-1">
              {annonce.quartier}, {annonce.ville}
            </span>
          </div>

          <div className="mb-3 flex items-center space-x-4 text-sm text-neutral-600">
            {annonce.surface > 0 && (
              <div className="flex items-center">
                <FaRulerCombined className="mr-1 text-neutral-400" />
                <span>{annonce.surface} m²</span>
              </div>
            )}
            {annonce.nombre_pieces > 0 && (
              <div className="flex items-center">
                <FaBed className="mr-1 text-neutral-400" />
                <span>{annonce.nombre_pieces} pièces</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-neutral-200 pt-3">
            <div className="flex items-center text-xl font-semibold text-neutral-900">
              <FaTag className="mr-2 text-neutral-500" />
              <span>{formatPrix(annonce.prix)}</span>
            </div>
            {annonce.statut === 'à louer' && (
              <span className="text-sm text-neutral-500">/mois</span>
            )}
          </div>

          {annonce.annonceur_nom && (
            <div className="mt-3 border-t border-neutral-200 pt-3">
              <p className="text-xs text-neutral-500">
                Par{' '}
                <span className="font-medium text-neutral-800">
                  {annonce.annonceur_nom}
                </span>
                {annonce.type_annonceur && (
                  <span className="ml-2 text-neutral-400">
                    ({annonce.type_annonceur})
                  </span>
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default AnnonceCard;