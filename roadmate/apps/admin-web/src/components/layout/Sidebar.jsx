import { useState, useEffect } from 'react';
import { Layout, Menu } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  DashboardOutlined,
  ShopOutlined,
  UserOutlined,
  BarChartOutlined,
  SettingOutlined,
  LogoutOutlined,
  CarOutlined,
  AuditOutlined,
  StarOutlined,
  BulbOutlined,
  CreditCardOutlined,
  DollarOutlined,
  BellOutlined,
  TeamOutlined,
} from '@ant-design/icons';

const { Sider } = Layout;

export default function Sidebar({ collapsed }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [openKeys, setOpenKeys] = useState([]);

  const menuItems = [
    { key: '/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
    { type: 'divider', className: 'border-white/10 my-2' },
    {
      key: 'users',
      icon: <TeamOutlined />,
      label: 'Users',
      children: [
        { key: '/customers', label: 'Customers' },
        { key: '/vendors', label: 'Service Providers' },
      ]
    },
    { type: 'divider', className: 'border-white/10 my-2' },
    {
      key: 'operations',
      icon: <SettingOutlined />,
      label: 'Operations',
      children: [
        { key: '/verification', label: 'Business Verification' },
        { key: '/services-management', label: 'Vehicle Services' },
        { key: '/reviews', label: 'Reviews' },
      ]
    },
    { type: 'divider', className: 'border-white/10 my-2' },
    {
      key: 'finance',
      icon: <DollarOutlined />,
      label: 'Finance',
      children: [
        { key: '/payments', label: 'Payments' },
        { key: '/subscriptions', label: 'Subscriptions' },
      ]
    },
    { type: 'divider', className: 'border-white/10 my-2' },
    {
      key: 'content',
      icon: <BellOutlined />,
      label: 'Content',
      children: [
        { key: '/tips', label: 'Tips & Maintenance' },
        { key: '/notifications', label: 'Notifications' },
      ]
    },
    { type: 'divider', className: 'border-white/10 my-2' },
    { key: '/reports', icon: <BarChartOutlined />, label: 'Reports' },
    { type: 'divider', className: 'border-white/10 my-2' },
    { key: '/settings', icon: <SettingOutlined />, label: 'Settings' }
  ];

  const getActiveGroupForPath = (path) => {
    if (['/customers', '/vendors'].includes(path)) return 'users';
    if (['/verification', '/services-management', '/services', '/categories', '/listings', '/reviews'].includes(path)) return 'operations';
    if (['/payments', '/subscriptions'].includes(path)) return 'finance';
    if (['/tips', '/notifications'].includes(path)) return 'content';
    return null;
  };

  useEffect(() => {
    if (collapsed) {
      setOpenKeys([]);
    } else {
      const activeGroup = getActiveGroupForPath(location.pathname);
      if (activeGroup) {
        setOpenKeys([activeGroup]);
      }
    }
  }, [location.pathname, collapsed]);

  const onOpenChange = (keys) => {
    const latestOpenKey = keys.find(key => !openKeys.includes(key));
    const rootSubmenuKeys = ['users', 'operations', 'finance', 'content'];
    
    if (!rootSubmenuKeys.includes(latestOpenKey)) {
      setOpenKeys(keys);
    } else {
      setOpenKeys(latestOpenKey ? [latestOpenKey] : []);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_authenticated');
    navigate('/');
  };

  const mapMenuItem = (item) => {
    if (item.type === 'divider') return item;

    const hasChildren = item.children && item.children.length > 0;

    let className = "rounded-lg mb-1 transition-all";
    if (hasChildren) {
      className = "transition-all";
    }

    return {
      ...item,
      className,
      children: hasChildren ? item.children.map(mapMenuItem) : undefined
    };
  };

  return (
    <Sider
      trigger={null}
      collapsible
      collapsed={collapsed}
      width={240}
      style={{ backgroundColor: '#0F3D91' }}
      className="border-r border-white/10"
    >
      <style>{`
        /* Avoid Sider border line leakage */
        .custom-grouped-menu.ant-menu-inline, 
        .custom-grouped-menu.ant-menu-vertical {
          border-right: 0 !important;
        }

        /* Default states for all menu items and submenus */
        .custom-grouped-menu .ant-menu-item,
        .custom-grouped-menu .ant-menu-submenu-title {
          color: #ffffff !important;
          margin-bottom: 4px !important;
          border-radius: 8px !important;
          transition: all 0.2s ease !important;
        }

        /* Ensure all icons, expand arrows remain white */
        .custom-grouped-menu .ant-menu-item .anticon,
        .custom-grouped-menu .ant-menu-submenu-title .anticon,
        .custom-grouped-menu .ant-menu-submenu-arrow {
          color: #ffffff !important;
        }

        /* Hover highlights - text and icons remain white, add subtle background overlay */
        .custom-grouped-menu .ant-menu-item:hover,
        .custom-grouped-menu .ant-menu-submenu-title:hover {
          background-color: rgba(255, 255, 255, 0.1) !important;
          color: #ffffff !important;
        }

        /* Active (Selected) Leaf Items highlight - white text and translucent overlay */
        .custom-grouped-menu .ant-menu-item-selected {
          background-color: rgba(255, 255, 255, 0.25) !important;
          color: #ffffff !important;
          font-weight: 600 !important;
        }
        
        /* Inner text inside active items remains solid white */
        .custom-grouped-menu .ant-menu-item-selected .ant-menu-title-content {
          color: #ffffff !important;
        }

        /* Transparent dropdown backgrounds */
        .custom-grouped-menu .ant-menu-sub {
          background: transparent !important;
        }
      `}</style>
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
          <CarOutlined className="text-white text-lg" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-white font-bold text-sm leading-tight font-sans mb-0">
              MobilityPlatform
            </p>
            <p className="text-blue-200 text-xs font-sans mb-0">Super Admin</p>
          </div>
        )}
      </div>

      <div className="flex flex-col justify-between" style={{ height: 'calc(100vh - 74px)' }}>
        <div className="flex-1 overflow-y-auto pr-1">
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            openKeys={openKeys}
            onOpenChange={onOpenChange}
            onClick={({ key }) => navigate(key)}
            style={{ backgroundColor: 'transparent', border: 0 }}
            className="pt-4 px-2 custom-grouped-menu"
            items={menuItems.map(mapMenuItem)}
          />
        </div>

        <div className="px-2 pb-4 pt-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-white hover:bg-white/10 text-sm transition-all border-0 bg-transparent cursor-pointer text-left focus:outline-none"
          >
            <LogoutOutlined className="text-lg flex-shrink-0" />
            {!collapsed && <span className="font-sans font-medium">Sign Out</span>}
          </button>
        </div>
      </div>
    </Sider>
  );
}
