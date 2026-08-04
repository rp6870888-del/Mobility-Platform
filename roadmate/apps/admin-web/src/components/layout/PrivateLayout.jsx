import { useState } from 'react';
import { Layout, Breadcrumb } from 'antd';
import { Outlet, useLocation, Link } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const { Content, Footer } = Layout;

export default function PrivateLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const getBreadcrumbs = () => {
    // Exclude root and generate path list
    const pathSnippets = location.pathname.split('/').filter((i) => i);
    const breadcrumbItems = [
      {
        key: 'home',
        title: <Link to="/dashboard" className="text-slate-500 hover:text-blue-600 font-medium">Home</Link>,
      },
      ...pathSnippets.map((snippet, index) => {
        const url = `/${pathSnippets.slice(0, index + 1).join('/')}`;
        const label = snippet.charAt(0).toUpperCase() + snippet.slice(1).replace('-', ' ');
        const isLast = index === pathSnippets.length - 1;

        return {
          key: url,
          title: isLast ? (
            <span className="text-slate-800 font-semibold">{label}</span>
          ) : (
            <Link to={url} className="text-slate-500 hover:text-blue-600 font-medium">{label}</Link>
          ),
        };
      }),
    ];
    return <Breadcrumb items={breadcrumbItems} className="mb-4 font-sans text-xs" />;
  };

  return (
    <Layout className="min-h-screen">
      <Sidebar collapsed={collapsed} />
      <Layout className="site-layout">
        <Header collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
        <Content
          className="bg-[#F0F4F8] p-6 overflow-y-auto flex flex-col justify-between"
          style={{
            minHeight: 280,
            height: 'calc(100vh - 64px)',
          }}
        >
          <div className="flex-grow">
            {getBreadcrumbs()}
            <Outlet />
          </div>
          <Footer className="text-center text-slate-400 text-xs py-4 bg-[#F0F4F8] border-t border-slate-200/50 mt-6 font-sans">
            © 2026 RoadMate Smart Mobility Platform · Super Admin Governance Console v1.0.0
          </Footer>
        </Content>
      </Layout>
    </Layout>
  );
}
