const CLOUDINARY_CLOUD_NAME =
  import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'YOUR_CLOUD_NAME'
const CLOUDINARY_UPLOAD_PRESET =
  import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'YOUR_UPLOAD_PRESET'

export async function uploadToCloudinary(file) {
  if (!file) {
    throw new Error('No image file selected for upload.')
  }

  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
    {
      method: 'POST',
      body: formData,
    },
  )

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(
      data?.error?.message ||
        `Cloudinary upload failed (HTTP ${response.status}). Please verify your cloud name and upload preset.`,
    )
  }

  if (!data?.secure_url) {
    throw new Error('Cloudinary did not return a secure_url for the uploaded image.')
  }

  return data.secure_url
}
