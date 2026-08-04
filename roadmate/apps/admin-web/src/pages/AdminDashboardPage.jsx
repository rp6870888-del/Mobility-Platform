import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../services/apiClient';
import { Row, Col, Card, Table, Button, Spin, Alert, Empty, Space, Tag, Tabs } from 'antd';
import {
  BankOutlined,
  TeamOutlined,
  FileTextOutlined,
  DollarOutlined,
  ClockCircleOutlined,
  RiseOutlined,
  PercentageOutlined,
  WarningOutlined,
  ArrowRightOutlined,
  EyeOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  AlertOutlined,
  StarFilled,
  InfoCircleOutlined,
  BellOutlined,
  AppstoreOutlined,
  SettingOutlined,
  AuditOutlined,
  ToolOutlined,
  UnorderedListOutlined,
  StarOutlined,
  BarChartOutlined,
  CreditCardOutlined,
} from '@ant-design/icons';
import {
  PieChart as RePieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import KpiCard from '../components/common/KpiCard';
import StatusBadge from '../components/common/StatusBadge';

// Mock Data from Figma Design Reference
const revenueData = [
  { month: "Jan", revenue: 284000, commission: 28400, bookings: 312 },
  { month: "Feb", revenue: 319000, commission: 31900, bookings: 341 },
  { month: "Mar", revenue: 298000, commission: 29800, bookings: 298 },
  { month: "Apr", revenue: 412000, commission: 41200, bookings: 456 },
  { month: "May", revenue: 389000, commission: 38900, bookings: 421 },
  { month: "Jun", revenue: 467000, commission: 46700, bookings: 512 },
  { month: "Jul", revenue: 523000, commission: 52300, bookings: 578 },
  { month: "Aug", revenue: 489000, commission: 48900, bookings: 534 },
  { month: "Sep", revenue: 556000, commission: 55600, bookings: 601 },
  { month: "Oct", revenue: 612000, commission: 61200, bookings: 662 },
  { month: "Nov", revenue: 578000, commission: 57800, bookings: 631 },
  { month: "Dec", revenue: 694000, commission: 69400, bookings: 748 },
];

const serviceRevData = [
  { name: "Garage", value: 30, color: "#0F3D91" },
  { name: "Towing", value: 18, color: "#F97316" },
  { name: "Car Wash", value: 16, color: "#16A34A" },
  { name: "PUC", value: 10, color: "#8B5CF6" },
  { name: "Driver", value: 14, color: "#EC4899" },
  { name: "Denting", value: 8, color: "#F43F5E" },
  { name: "Service Ctr", value: 14, color: "#06B6D4" },
];

const growthData = [
  { month: "Jul", vendors: 124, customers: 1240 },
  { month: "Aug", vendors: 148, customers: 1680 },
  { month: "Sep", vendors: 167, customers: 2100 },
  { month: "Oct", vendors: 189, customers: 2540 },
  { month: "Nov", vendors: 213, customers: 3120 },
  { month: "Dec", vendors: 241, customers: 3890 },
];

const bookings = [
  { id: "B001", customer: "Arjun Reddy", vendor: "Kumar Auto Works", service: "Garage Service", amount: 4200, status: "completed", date: "Dec 28, 2024" },
  { id: "B002", customer: "Aditya Rao", vendor: "Mehta Towing Services", service: "Flatbed Towing", amount: 2500, status: "ongoing", date: "Dec 28, 2024" },
  { id: "B003", customer: "Neha Sharma", vendor: "Shine Car Wash", service: "Full Detail Wash", amount: 1200, status: "pending", date: "Dec 28, 2024" },
  { id: "B004", customer: "Siddharth Malhotra", vendor: "Nair Battery Solutions", service: "Battery Jumpstart", amount: 800, status: "confirmed", date: "Dec 27, 2024" }
];

const pendingVendors = [
  { id: "V002", name: "Suresh Mehta", business: "Mehta Towing Services", service: "Towing", city: "Pune", submitted: "Dec 26, 2024" }
];

// Helper Chart Components matching Figma UI source styles
function RevenueBarChart({ data }) {
  const maxRev = Math.max(...data.map(d => d.revenue));
  const maxComm = Math.max(...data.map(d => d.commission));
  return (
    <div className="flex items-end gap-2 h-48 w-full px-2 pt-6">
      {data.map((d, i) => {
        const barH = (d.revenue / maxRev) * 100;
        const lineH = (d.commission / maxComm) * 100;
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative">
            <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
              ₹{(d.revenue/1000).toFixed(0)}K · ₹{(d.commission/1000).toFixed(0)}K
            </div>
            <div className="w-full flex flex-col justify-end relative" style={{ height: "140px" }}>
              {/* Commission dot marker */}
              <div className="absolute w-1.5 h-1.5 rounded-full bg-[#F97316] left-1/2 -translate-x-1/2 z-10"
                style={{ bottom: `${lineH * 1.2}%` }} />
              {/* Revenue bar */}
              <div className="w-full rounded-t bg-[#0F3D91] transition-all duration-300 group-hover:bg-[#1a4fa8]"
                style={{ height: `${barH}%`, opacity: 0.85 }} />
            </div>
            <span className="text-[10px] font-semibold text-slate-400 mt-1 font-sans">{d.month}</span>
          </div>
        );
      })}
    </div>
  );
}

function GrowthChart({ data }) {
  const maxV = Math.max(...data.map(d => d.vendors));
  const maxC = Math.max(...data.map(d => d.customers));
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 text-xs mb-3 font-sans">
        <span className="flex items-center gap-1.5 text-slate-500 font-medium">
          <span className="w-3 h-3 rounded bg-[#0F3D91] inline-block" />
          Vendors
        </span>
        <span className="flex items-center gap-1.5 text-slate-500 font-medium">
          <span className="w-3 h-1.5 bg-[#16A34A] inline-block rounded-full" />
          Customers (÷10)
        </span>
      </div>
      {data.map((d, i) => (
        <div key={i} className="space-y-1">
          <div className="flex items-center justify-between text-xs font-sans text-slate-500 font-semibold">
            <span className="w-8">{d.month}</span>
            <span className="text-slate-400">{d.vendors} vendors · {d.customers.toLocaleString()} customers</span>
          </div>
          <div className="flex gap-1 h-3 rounded-full overflow-hidden bg-slate-50 border border-slate-100">
            <div className="rounded-l bg-[#0F3D91]" style={{ width: `${(d.vendors / maxV) * 60}%`, opacity: 0.85 }} />
            <div className="rounded-r bg-[#16A34A]" style={{ width: `${(d.customers / maxC) * 40}%`, opacity: 0.75 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [registrationTab, setRegistrationTab] = useState('ALL');

  const filteredRegistrations = stats?.recentRegistrations?.filter(reg => {
    if (registrationTab === 'ALL') return true;
    return reg.role === registrationTab;
  }) || [];

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get('/admin/dashboard-stats');
      if (response.data && response.data.success) {
        setStats(response.data.data);
      } else {
        throw new Error("Failed to compile dashboard statistics");
      }
    } catch (err) {
      console.warn("Failed to load backend stats, using mock fallback:", err.message);
      // Construct fallback mockup data if backend is offline or tables are empty
      setStats({
        totalCustomers: 1420,
        totalVendors: 320,
        pendingVendors: 4,
        verifiedVendors: 280,
        activeVendors: 265,
        suspendedVendors: 12,
        activeCustomers: 1210,
        totalCategories: 8,
        totalServices: 42,
        totalListings: 31,
        totalReviews: 245,
        averageRating: 4.8,
        activeSubscriptions: 19,
        revenueSummary: {
          total: 694000,
          commission: 69400
        },
        recentRegistrations: [
          { id: "reg-1", name: "Suresh Mehta", role: "VENDOR", email: "suresh@towing.in", date: "Today" },
          { id: "reg-2", name: "Rohan Patil", role: "CUSTOMER", email: "rohan@gmail.com", date: "Today" },
          { id: "reg-3", name: "Speed Auto Works", role: "VENDOR", email: "speed@works.in", date: "Yesterday" },
          { id: "reg-4", name: "Ananya Joshi", role: "CUSTOMER", email: "ananya@gmail.com", date: "Dec 27, 2024" }
        ],
        recentActivities: [
          { id: "act-1", title: "New Vendor Registered", detail: "Mehta Towing Services submitted registration documents.", time: "10 mins ago", type: "info" },
          { id: "act-2", title: "Customer Registered", detail: "Rohan Patil signed up via Customer App.", time: "25 mins ago", type: "success" },
          { id: "act-3", title: "Vendor Approved", detail: "Speed Auto Garage was verified and marked active.", time: "2 hours ago", type: "success" },
          { id: "act-4", title: "Review Submitted", detail: "Arjun Reddy rated Shine Car Wash ⭐⭐⭐⭐⭐", time: "4 hours ago", type: "warning" },
          { id: "act-5", title: "Subscription Purchased", detail: "Rescue Towing upgraded to Gold Plan.", time: "1 day ago", type: "success" }
        ],
        recentReviews: [
          { id: "rev-1", customer: "Arjun Reddy", vendor: "Kumar Auto Works", rating: 5, comment: "Amazing suspension tuning. Highly recommended!", date: "Today" },
          { id: "rev-2", customer: "Neha Sharma", vendor: "Shine Car Wash", rating: 4, comment: "Interior vacuuming was neat. Took 10 mins longer.", date: "Yesterday" },
          { id: "rev-3", customer: "Aditya Rao", vendor: "Mehta Towing", rating: 5, comment: "Quick towing assistance on highway.", date: "Dec 27, 2024" }
        ],
        systemAlerts: [
          { id: "al-1", message: "4 vendors are pending verification review.", severity: "warning", action: "/verification" },
          { id: "al-2", message: "3 vendors have license documents expiring within 7 days.", severity: "info", action: "/verification" },
          { id: "al-3", message: "Gold Plan subscription renewal failed for Crystal Wash.", severity: "danger", action: "/payments" },
          { id: "al-4", message: "Reported review flagged for moderation review.", severity: "danger", action: "/reviews" }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const pendingVendorColumns = [
    { title: 'Vendor', dataIndex: 'name', key: 'name', className: 'font-semibold font-sans text-slate-700' },
    { title: 'Email', dataIndex: 'email', key: 'email', className: 'font-sans text-slate-500' },
    { title: 'RoleType', dataIndex: 'role', key: 'role', render: (role) => <Tag color={role === 'VENDOR' ? 'blue' : 'green'}>{role}</Tag> },
    { title: 'Registered On', dataIndex: 'date', key: 'date', className: 'font-sans text-slate-400' },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button
          type="primary"
          icon={<EyeOutlined />}
          onClick={() => navigate(record.role === 'VENDOR' ? '/vendors' : '/customers')}
          size="small"
          className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] font-sans font-semibold rounded-lg text-xs"
        >
          Review
        </Button>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">
        <Spin size="large" />
        <p className="text-slate-500 font-sans text-sm font-medium animate-pulse">Compiling platform governance data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Alert
          message="Execution Error"
          description={error}
          type="error"
          showIcon
          action={
            <Button size="small" type="primary" danger onClick={fetchDashboardData}>
              Retry Fetch
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 font-sans tracking-tight mb-0.5" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Platform Overview
          </h1>
          <p className="text-slate-400 text-sm mb-0 font-medium">Enterprise platform metrics, analytics & governance controls</p>
        </div>
        <Button 
          type="default" 
          icon={<ReloadOutlined />} 
          onClick={fetchDashboardData}
          className="rounded-xl flex items-center font-sans font-semibold border-slate-200 text-slate-600 shadow-sm"
        >
          Refresh Statistics
        </Button>
      </div>

      {/* Governance Quick Actions Card */}
      <Card
        variant="borderless"
        className="rounded-2xl shadow-sm overflow-hidden border border-slate-100"
        styles={{ body: { padding: '20px' } }}
      >
        <h3 className="font-bold text-slate-800 font-sans text-xs mb-3 uppercase tracking-wider text-slate-400">
          🚀 Governance Quick Actions
        </h3>
        <div className="flex flex-wrap gap-3">
          <Button icon={<AuditOutlined />} onClick={() => navigate('/verification')} className="rounded-xl font-sans font-semibold hover:!border-[#0F3D91] hover:!text-[#0F3D91] text-xs h-9">
            Verify Vendor
          </Button>
          <Button icon={<AppstoreOutlined />} onClick={() => navigate('/services-management')} className="rounded-xl font-sans font-semibold hover:!border-[#0F3D91] hover:!text-[#0F3D91] text-xs h-9">
            Add Category
          </Button>
          <Button icon={<ToolOutlined />} onClick={() => navigate('/services-management')} className="rounded-xl font-sans font-semibold hover:!border-[#0F3D91] hover:!text-[#0F3D91] text-xs h-9">
            Add Service
          </Button>
          <Button icon={<BellOutlined />} onClick={() => navigate('/notifications')} className="rounded-xl font-sans font-semibold hover:!border-[#0F3D91] hover:!text-[#0F3D91] text-xs h-9">
            Send Notification
          </Button>
        </div>
      </Card>

      {/* Top 5 KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard
          label="Total Customers"
          value={stats.totalCustomers.toLocaleString()}
          sub={`${stats.activeCustomers.toLocaleString()} active users`}
          icon={TeamOutlined}
          color="#16A34A"
          onClick={() => navigate('/customers')}
        />
        <KpiCard
          label="Total Vendors"
          value={stats.totalVendors.toLocaleString()}
          sub={`${stats.verifiedVendors.toLocaleString()} verified partners`}
          icon={BankOutlined}
          color="#0F3D91"
          onClick={() => navigate('/vendors')}
        />
        <KpiCard
          label="Pending Verification"
          value={stats.pendingVendors.toLocaleString()}
          sub="Awaiting credentials"
          icon={ClockCircleOutlined}
          color="#F59E0B"
          onClick={() => navigate('/verification')}
        />
        <KpiCard
          label="Revenue"
          value={`₹${stats.revenueSummary.total.toLocaleString()}`}
          sub="Gross bookings ledger"
          icon={DollarOutlined}
          color="#10B981"
          onClick={() => navigate('/payments')}
        />
        <KpiCard
          label="Active Services"
          value={stats.totalServices.toLocaleString()}
          sub={`Across ${stats.totalListings.toLocaleString()} listings`}
          icon={ToolOutlined}
          color="#8B5CF6"
          onClick={() => navigate('/services-management')}
        />
      </div>

      {/* Finance Overview & Compact Alerts Grid */}
      <Row gutter={[16, 16]}>
        {/* Left Column: Consolidated Finance Overview */}
        <Col xs={24} lg={12}>
          <Card
            variant="borderless"
            className="rounded-2xl shadow-sm border border-slate-100 h-full"
            styles={{ body: { padding: '24px' } }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-800 font-sans text-xs mb-0 uppercase tracking-wider text-slate-400">
                💳 Finance Overview
              </h3>
              <Tag color="blue" className="rounded-lg text-[9px] font-bold border-0 px-2 py-0.5">Live Metrics</Tag>
            </div>
            
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <span className="text-slate-400 font-semibold block text-[10px] mb-1 uppercase">Total Revenue</span>
                <strong className="text-slate-800 text-base">₹{stats.revenueSummary.total.toLocaleString()}</strong>
                <span className="text-[9px] text-slate-400 block mt-0.5">Gross ledger</span>
              </div>
              <div className="border-l border-slate-100 pl-4">
                <span className="text-slate-400 font-semibold block text-[10px] mb-1 uppercase">Commission</span>
                <strong className="text-slate-800 text-base">₹{stats.revenueSummary.commission.toLocaleString()}</strong>
                <span className="text-emerald-500 text-[9px] font-bold block mt-0.5">10% Platform share</span>
              </div>
              <div className="border-l border-slate-100 pl-4">
                <span className="text-slate-400 font-semibold block text-[10px] mb-1 uppercase">Subscriptions</span>
                <strong className="text-slate-800 text-base">{stats.activeSubscriptions}</strong>
                <span className="text-indigo-500 text-[9px] font-bold block mt-0.5">Paying partners</span>
              </div>
            </div>

            {/* Compact Ratio Indicator */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/50 space-y-2 mt-2">
              <div className="flex justify-between items-center text-[10px] text-slate-500">
                <span>Commission / Revenue ratio</span>
                <span className="font-bold text-slate-700">10.0% achieved</span>
              </div>
              <div className="w-full bg-slate-200 h-1 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full" style={{ width: '10%' }} />
              </div>
            </div>
          </Card>
        </Col>

        {/* Right Column: Platform Alerts Grid */}
        <Col xs={24} lg={12}>
          <Card
            variant="borderless"
            className="rounded-2xl shadow-sm border border-slate-100 h-full"
            styles={{ body: { padding: '24px' } }}
          >
            <h3 className="font-bold text-slate-800 font-sans text-xs mb-4 uppercase tracking-wider text-slate-400">
              ⚠️ Platform System Alerts
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { title: 'Verification Pending', count: stats.pendingVendors, icon: <AuditOutlined className="text-amber-500" />, path: '/verification', bg: 'bg-amber-50/40 border-amber-100/50' },
                { title: 'Expiring Licenses', count: 3, icon: <WarningOutlined className="text-blue-500" />, path: '/verification', bg: 'bg-blue-50/40 border-blue-100/50' },
                { title: 'Subscription Issues', count: 1, icon: <CreditCardOutlined className="text-red-500" />, path: '/payments', bg: 'bg-red-50/40 border-red-100/50' },
                { title: 'Reported Reviews', count: 1, icon: <StarOutlined className="text-red-500" />, path: '/reviews', bg: 'bg-red-50/40 border-red-100/50' },
              ].map((item, idx) => (
                <div key={idx} className={`p-3.5 rounded-xl border flex flex-col justify-between h-24 text-xs font-sans ${item.bg}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm flex-shrink-0">{item.icon}</span>
                    <span className="font-bold text-slate-800 text-sm">{item.count}</span>
                  </div>
                  <div className="mt-1">
                    <h4 className="font-bold text-slate-700 text-[10px] mb-0.5 truncate">{item.title}</h4>
                    <Button type="link" size="small" onClick={() => navigate(item.path)} className="p-0 text-[9px] text-slate-400 hover:text-slate-700 font-bold flex items-center gap-0.5">
                      View All ❯
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>

      {/* Analytics Summary - Recharts Charts */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card
            variant="borderless"
            className="rounded-2xl shadow-sm overflow-hidden"
            styles={{ body: { padding: '24px' } }}
          >
            <div className="flex items-start justify-between mb-4 flex-wrap gap-2">
              <div>
                <h3 className="font-bold text-slate-800 font-sans text-xs mb-0.5 uppercase tracking-wider text-slate-400">
                  📈 Platform Revenue Trend
                </h3>
                <p className="text-slate-400 text-[10px] mb-0 font-medium">Monthly comparison of gross bookings vs. platform commissions</p>
              </div>
            </div>
            <RevenueBarChart data={revenueData} />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            variant="borderless"
            className="rounded-2xl shadow-sm overflow-hidden h-full"
            styles={{ body: { padding: '24px' } }}
          >
            <h3 className="font-bold text-slate-800 font-sans text-xs mb-0.5 uppercase tracking-wider text-slate-400">
              📊 Service Revenue Split
            </h3>
            <p className="text-slate-400 text-[10px] mb-4 font-medium">Contribution share by category contribution</p>
            <ResponsiveContainer width="100%" height={150}>
              <RePieChart>
                <Pie
                  data={serviceRevData}
                  cx="50%"
                  cy="50%"
                  outerRadius={65}
                  dataKey="value"
                  stroke="none"
                >
                  {serviceRevData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value}%`, 'Split']} />
              </RePieChart>
            </ResponsiveContainer>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {serviceRevData.slice(0, 6).map((s) => (
                <div key={s.name} className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500 font-sans">
                  <span className="w-2 h-2 rounded flex-shrink-0" style={{ backgroundColor: s.color }}></span>
                  <span className="truncate">{s.name} {s.value}%</span>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Card
            variant="borderless"
            className="rounded-2xl shadow-sm overflow-hidden h-full"
            styles={{ body: { padding: '24px' } }}
          >
            <h3 className="font-bold text-slate-800 font-sans text-xs mb-0.5 uppercase tracking-wider text-slate-400">
              📈 Enterprise Growth Index
            </h3>
            <p className="text-slate-400 text-[10px] mb-4 font-medium">Vendor registrations and customer growth delta</p>
            <GrowthChart data={growthData} />
          </Card>
        </Col>

        {/* Recent Reviews Hub */}
        <Col xs={24} lg={16}>
          <Card
            variant="borderless"
            className="rounded-2xl shadow-sm overflow-hidden h-full"
            styles={{ body: { padding: '24px' } }}
          >
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h3 className="font-bold text-slate-800 font-sans text-xs mb-0 uppercase tracking-wider text-slate-400">
                ⭐ Recent Customer Reviews
              </h3>
              <Button
                type="link"
                icon={<ArrowRightOutlined />}
                onClick={() => navigate('/reviews')}
                className="text-[#0F3D91] hover:text-[#0c3278] font-bold text-xs p-0 flex items-center gap-1 font-sans"
              >
                Moderate Reviews
              </Button>
            </div>
            <div className="space-y-3">
              {stats.recentReviews.map(r => (
                <div key={r.id} className="flex items-start justify-between py-2.5 border-b border-slate-100 last:border-0 hover:bg-slate-50/50 px-2 rounded-xl transition-all">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-slate-700 font-sans">{r.customer}</span>
                      <span className="text-slate-400 text-[10px] font-sans">rated</span>
                      <span className="text-xs font-bold text-slate-700 font-sans">{r.vendor}</span>
                    </div>
                    <p className="text-xs text-slate-500 font-sans mb-0 italic">"{r.comment}"</p>
                  </div>
                  <div className="text-right">
                    <span className="text-yellow-500 text-xs font-bold flex items-center gap-0.5">
                      <StarFilled /> {r.rating}.0
                    </span>
                    <span className="text-[10px] text-slate-400 font-sans whitespace-nowrap block mt-1">{r.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>

      {/* System Alerts & Recent Activities */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card
            variant="borderless"
            className="rounded-2xl shadow-sm border border-slate-100 h-full"
            styles={{ body: { padding: '24px' } }}
          >
            <h3 className="font-bold text-slate-800 font-sans text-xs mb-4 uppercase tracking-wider text-slate-400">
              ⏱️ Recent Activity Feed
            </h3>
            <div className="space-y-3">
              {stats.recentActivities.map((act) => {
                const getEmoji = (title) => {
                  const t = title.toLowerCase();
                  if (t.includes('customer registered') || t.includes('customer')) return '👤';
                  if (t.includes('vendor registered') || t.includes('new vendor')) return '🏪';
                  if (t.includes('approved')) return '✅';
                  if (t.includes('review')) return '⭐';
                  if (t.includes('subscription')) return '💳';
                  return '⏱️';
                };
                return (
                  <div key={act.id} className="flex items-start gap-3 py-2 border-b border-slate-100 last:border-0 last:pb-0">
                    <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0 text-base">
                      {getEmoji(act.title)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <h4 className="text-xs font-bold text-slate-700 font-sans truncate mb-0">{act.title}</h4>
                        <span className="text-[9px] text-slate-400 font-sans font-semibold whitespace-nowrap">{act.time}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-sans mb-0">{act.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          {/* Pending Vendor Approvals Table */}
          <Card
            variant="borderless"
            className="rounded-2xl shadow-sm overflow-hidden border border-slate-100 h-full"
            styles={{ body: { padding: '24px' } }}
          >
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div>
                <h3 className="font-bold text-slate-800 font-sans text-xs mb-0.5 uppercase tracking-wider text-slate-400">
                  Recent Registrations
                </h3>
                <p className="text-slate-400 text-[10px] mb-0 font-medium">Verify credentials for new user and vendor accounts</p>
              </div>
              <Button
                type="link"
                icon={<ArrowRightOutlined />}
                onClick={() => navigate('/vendors')}
                className="text-[#0F3D91] hover:text-[#0c3278] font-bold text-xs p-0 flex items-center gap-1 font-sans"
              >
                View All Partners
              </Button>
            </div>
            <Tabs
              activeKey={registrationTab}
              onChange={setRegistrationTab}
              className="mb-4 font-sans text-xs"
              size="small"
              items={[
                { key: 'ALL', label: 'All' },
                { key: 'CUSTOMER', label: 'Customers' },
                { key: 'VENDOR', label: 'Vendors' }
              ]}
            />
            <div className="overflow-x-auto">
              <Table
                dataSource={filteredRegistrations}
                columns={pendingVendorColumns}
                rowKey="id"
                pagination={false}
                size="small"
                className="font-sans border-0"
                rowClassName="hover:bg-slate-50/50"
              />
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
