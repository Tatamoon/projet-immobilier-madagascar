import React, { useState } from 'react';
import { FaCloudUploadAlt, FaTrash, FaSpinner } from 'react-icons/fa';

const CLOUDINARY_CLOUD_NAME = 'dyaaxhh8x';
const CLOUDINARY_UPLOAD_PRESET = 'immobilier_madagascar';

const PhotoUpload = ({ photos, setPhotos }) => {
  const [uploading, setUploading] = useState(false);

  const uploadPhoto = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    formData.append('folder', 'annonces');

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: 'POST', body: formData }
    );

    const data = await response.json();
    return data.secure_url;
  };

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    // Max 5 photos
    const remaining = 5 - photos.length;
    const filesToUpload = files.slice(0, remaining);

    setUploading(true);
    try {
      const uploadedUrls = await Promise.all(
        filesToUpload.map(async (file) => {
          const url = await uploadPhoto(file);
          return { url };
        })
      );
      setPhotos([...photos, ...uploadedUrls]);
    } catch (error) {
      console.error('Erreur upload:', error);
      alert('Erreur lors de l\'upload. Vérifiez votre connexion.');
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (index) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  return (
    <div>
      <label className="mb-3 block text-sm font-medium text-neutral-700">
        Photos du bien (max 5)
      </label>

      {/* Zone d'upload */}
      <label className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition ${
        uploading ? 'border-neutral-300 bg-neutral-50' : 'border-neutral-300 hover:border-neutral-400 hover:bg-neutral-50'
      }`}>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className="hidden"
          disabled={uploading || photos.length >= 5}
        />
        {uploading ? (
          <div className="flex flex-col items-center space-y-2 text-neutral-500">
            <FaSpinner className="animate-spin text-3xl" style={{ color: '#01757A' }} />
            <span className="text-sm">Upload en cours...</span>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-2 text-neutral-500">
            <FaCloudUploadAlt className="text-4xl" style={{ color: '#01757A' }} />
            <span className="text-sm font-medium">Cliquez pour ajouter des photos</span>
            <span className="text-xs text-neutral-400">JPG, PNG — Max 5 photos</span>
          </div>
        )}
      </label>

      {/* Aperçu des photos */}
      {photos.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-3">
          {photos.map((photo, index) => (
            <div key={index} className="relative group rounded-lg overflow-hidden border border-neutral-200">
              <img
                src={photo.url}
                alt={`Photo ${index + 1}`}
                className="h-24 w-full object-cover"
              />
              {index === 0 && (
                <span className="absolute top-1 left-1 rounded bg-black/60 px-2 py-0.5 text-xs text-white">
                  Principale
                </span>
              )}
              <button
                type="button"
                onClick={() => removePhoto(index)}
                className="absolute top-1 right-1 rounded-full bg-red-500 p-1 text-white opacity-0 group-hover:opacity-100 transition"
              >
                <FaTrash className="text-xs" />
              </button>
            </div>
          ))}
        </div>
      )}

      {photos.length > 0 && (
        <p className="mt-2 text-xs text-neutral-500">
          {photos.length}/5 photo(s) — La première photo sera la photo principale
        </p>
      )}
    </div>
  );
};

export default PhotoUpload;