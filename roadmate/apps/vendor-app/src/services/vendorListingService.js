import axios from 'axios';


































const API_URL = 'http://localhost:5000/api/services';

export const syncServicesForCustomerApp = async (
vendorId,
services) =>
{
  const visible = services.filter((s) => s.status === 'Visible');
  const formatted = visible.map((s) => ({
    id: `${vendorId}-${s.id}`,
    name: s.name,
    category: s.category || 'Garage',
    subcategory: s.subcategory || s.subCategory || 'General',
    price: Number(s.offerPrice || s.actualPrice || s.startingPrice || 0),
    description: s.shortDescription || s.detailedDescription,
    images: s.bannerImage ? [s.bannerImage, ...(s.gallery || [])] : [],
    businessName: 'Speedy Auto Care',
    businessLogo: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=150',
    rating: 4.8,
    verified: true,
    status: s.status
  }));

  try {
    await axios.post(`${API_URL}/sync-all`, { vendorId, services: formatted });
  } catch (e) {

    // Offline
  }
  return formatted;
};

export const syncFullVendorProfileToBackend = async (
payload) =>
{
  try {
    const res = await axios.post(`${API_URL}/sync-all`, payload);
    return res.data?.success || false;
  } catch (e) {
    return false;
  }
};