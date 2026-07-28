import { Tabs } from 'antd';
import { useLocation, useNavigate } from 'react-router-dom';
import CategoriesPage from './CategoriesPage';
import ServicesPage from './ServicesPage';
import ListingsPage from './ListingsPage';

export default function VehicleServicesManagementPage() {
  const location = useLocation();
  const navigate = useNavigate();

  // Map route path to active tab key
  let activeTab = 'categories';
  if (location.pathname === '/services' || location.pathname === '/services-management') {
    activeTab = 'services';
  } else if (location.pathname === '/listings') {
    activeTab = 'listings';
  }

  const handleTabChange = (key) => {
    if (key === 'categories') navigate('/categories');
    else if (key === 'services') navigate('/services');
    else if (key === 'listings') navigate('/listings');
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100/50">
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight mb-0.5" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            🚗 Vehicle Services
          </h1>
          <p className="text-slate-400 text-sm mb-0 font-medium">Configure global service categories, master catalogs, and active provider listings</p>
        </div>

        <Tabs
          activeKey={activeTab}
          onChange={handleTabChange}
          type="line"
          className="services-mgmt-tabs font-sans pb-0"
          items={[
            {
              key: 'categories',
              label: <span className="font-bold font-sans">🗂️ Categories</span>,
              children: (
                <div className="py-4">
                  <CategoriesPage />
                </div>
              )
            },
            {
              key: 'services',
              label: <span className="font-bold font-sans">🔧 Services Catalog</span>,
              children: (
                <div className="py-4">
                  <ServicesPage />
                </div>
              )
            },
            {
              key: 'listings',
              label: <span className="font-bold font-sans">📋 Listings Directory</span>,
              children: (
                <div className="py-4">
                  <ListingsPage />
                </div>
              )
            }
          ]}
        />
      </div>
    </div>
  );
}
