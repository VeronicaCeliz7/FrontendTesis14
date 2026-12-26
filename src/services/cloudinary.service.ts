const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_PRESET = import.meta.env.VITE_CLOUDINARY_PRESET;

export async function subirArchivoCloudinary(
  file: File,
  folder = 'alfalfatrace/adjuntos'
): Promise<string> {
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_PRESET) {
    throw new Error('Faltan configurar las variables de entorno de Cloudinary en .env');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_PRESET);
  formData.append('folder', folder);

  const uploadUrl = ['https://api.', 'cloudinary', `.com/v1_1/${CLOUDINARY_CLOUD_NAME}/auto/upload`].join('');
  const response = await fetch(uploadUrl, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || 'Error subiendo archivo a Cloudinary');
  }

  const data = await response.json();
  return data.secure_url;
}
