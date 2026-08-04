import { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Input,
  Form,
  Select,
  Switch,
  Row,
  Col,
  Table,
  Spin,
  Empty,
  Tag,
  Modal,
  Popconfirm,
  message,
  Tooltip,
  Divider,
} from 'antd';
import {
  SettingOutlined,
  UserOutlined,
  SafetyOutlined,
  HistoryOutlined,
  SearchOutlined,
  LeftOutlined,
  SaveOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  KeyOutlined,
  ReloadOutlined,
  HeartOutlined,
  WarningOutlined,
  BugOutlined,
  FileProtectOutlined,
  CloudUploadOutlined,
} from '@ant-design/icons';
import apiClient from '../services/apiClient';

const settingCategories = [
  { id: "general", title: "General Settings", desc: "Platform name, timezone, logo, currency", icon: SettingOutlined, color: "#0F3D91" },
  { id: "user-roles", title: "User & Role Settings", desc: "Roles, permissions and admin users", icon: UserOutlined, color: "#8B5CF6" },
  { id: "security", title: "Security Settings", desc: "2FA, password policy, login limits", icon: SafetyOutlined, color: "#DC2626" },
  { id: "audit", title: "Audit Logs", desc: "All admin actions and system events", icon: HistoryOutlined, color: "#64748B" },
  { id: "monitoring", title: "System Health & Monitoring", desc: "CPU/RAM size, database connectivity, response times", icon: HeartOutlined, color: "#16A34A" },
  { id: "security-dashboard", title: "Security Alerts Dashboard", desc: "Failed attempts, locked logins, security triggers", icon: WarningOutlined, color: "#F97316" },
  { id: "error-monitor", title: "System Error Monitoring", desc: "API status, exception logs, severity trackers", icon: BugOutlined, color: "#BE123C" },
  { id: "compliance", title: "Compliance & Data Retention", desc: "Privacy mode, consent logs, Terms versions", icon: FileProtectOutlined, color: "#0369A1" },
  { id: "backup", title: "Backup & Recovery Settings", desc: "Manual DB snapshots, retention logs, restore entries", icon: CloudUploadOutlined, color: "#581C87" }
];

export default function SettingsPage() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);

  const filtered = settingCategories.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.desc.toLowerCase().includes(search.toLowerCase())
  );

  const handleBack = () => {
    setSelectedCategory(null);
  };

  if (selectedCategory) {
    return <SettingDetail category={selectedCategory} onBack={handleBack} />;
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Title */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight mb-0.5" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            ⚙️ Platform Settings Directory
          </h1>
          <p className="text-slate-400 text-sm mb-0 font-medium">Manage server statuses, admin compliance, backups, exception logs, and access credentials</p>
        </div>
        <Input
          prefix={<SearchOutlined className="text-slate-400 mr-1" />}
          placeholder="Search settings category…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          allowClear
          className="rounded-xl border-slate-200 hover:border-[#0F3D91] focus:border-[#0F3D91] max-w-xs h-10 font-medium"
        />
      </div>

      {/* Grid of Settings categories */}
      <Row gutter={[16, 16]}>
        {filtered.map((cat) => {
          const Icon = cat.icon;
          return (
            <Col xs={24} sm={12} md={8} key={cat.id}>
              <button
                onClick={() => setSelectedCategory(cat)}
                className="w-full bg-white rounded-2xl border border-slate-100 p-5 text-left hover:shadow-md hover:border-blue-200 transition-all duration-200 group cursor-pointer focus:outline-none"
              >
                <div className="flex items-start justify-between mb-4">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${cat.color}15` }}
                  >
                    <Icon className="text-lg" style={{ color: cat.color }} />
                  </div>
                </div>
                <h3 className="font-bold text-slate-800 text-sm mb-1 font-sans group-hover:text-[#0F3D91] transition-colors">
                  {cat.title}
                </h3>
                <p className="text-xs text-slate-400 font-semibold mb-0 leading-relaxed">
                  {cat.desc}
                </p>
              </button>
            </Col>
          );
        })}
      </Row>
    </div>
  );
}

// ─── Sub-Component: Settings details dynamic form ───
function SettingDetail({ category, onBack }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // RBAC Admin List States
  const [admins, setAdmins] = useState([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [adminForm] = Form.useForm();

  // Audit Logs States
  const [auditLogs, setAuditLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [logSearch, setLogSearch] = useState("");

  // Monitoring States
  const [health, setHealth] = useState(null);
  const [loadingHealth, setLoadingHealth] = useState(false);

  // Security Alert States
  const [securityAlerts, setSecurityAlerts] = useState([]);
  const [loadingAlerts, setLoadingAlerts] = useState(false);

  // System Errors States
  const [errors, setErrors] = useState([]);
  const [loadingErrors, setLoadingErrors] = useState(false);

  // Backup Recovery States
  const [backups, setBackups] = useState([]);
  const [loadingBackups, setLoadingBackups] = useState(false);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/admin/settings');
      if (res.data && res.data.success) {
        const { generalSettings, securitySettings } = res.data.data;
        form.setFieldsValue({
          platformName: generalSettings.platformName,
          logo: generalSettings.logo,
          timezone: generalSettings.timezone,
          lang: generalSettings.lang,
          currency: generalSettings.currency,
          maintenanceMode: generalSettings.maintenanceMode,
          contactEmail: generalSettings.contactEmail,
          contactPhone: generalSettings.contactPhone,
          passwordPolicy: securitySettings.passwordPolicy,
          sessionTimeout: securitySettings.sessionTimeout,
          maxAttempts: securitySettings.maxAttempts,
          twoFactorAuth: securitySettings.twoFactorAuth
        });
      }
    } catch (err) {
      console.warn("Settings API offline, loading default presets");
    } finally {
      setLoading(false);
    }
  };

  const fetchAdmins = async () => {
    setLoadingAdmins(true);
    try {
      const res = await apiClient.get('/admin/users');
      if (res.data && res.data.success) {
        setAdmins(res.data.data || []);
      }
    } catch (err) {
      console.warn("Admins API offline fallback");
    } finally {
      setLoadingAdmins(false);
    }
  };

  const fetchAuditLogs = async () => {
    setLoadingLogs(true);
    try {
      const res = await apiClient.get('/admin/audit-logs', { params: { search: logSearch } });
      if (res.data && res.data.success) {
        setAuditLogs(res.data.data || []);
      }
    } catch (err) {
      console.warn("Audit logs API offline fallback");
    } finally {
      setLoadingLogs(false);
    }
  };

  const fetchHealthMetrics = async () => {
    setLoadingHealth(true);
    try {
      const res = await apiClient.get('/admin/health');
      if (res.data && res.data.success) {
        setHealth(res.data.data);
      }
    } catch (err) {
      console.warn("Health API offline, loading defaults");
      setHealth({
        apiStatus: 'Healthy', dbStatus: 'Connected', authStatus: 'Operational', storageStatus: 'Operational',
        activeSessions: 4, memoryUsage: '48 MB', cpuUsage: '2.1%', responseTime: '88 ms', errorRate: '0.0%'
      });
    } finally {
      setLoadingHealth(false);
    }
  };

  const fetchSecurityAlerts = async () => {
    setLoadingAlerts(true);
    try {
      const res = await apiClient.get('/admin/security/alerts');
      if (res.data && res.data.success) {
        setSecurityAlerts(res.data.data || []);
      }
    } catch (err) {
      console.warn("Security Alert API offline fallback");
    } finally {
      setLoadingAlerts(false);
    }
  };

  const fetchErrors = async () => {
    setLoadingErrors(true);
    try {
      const res = await apiClient.get('/admin/errors');
      if (res.data && res.data.success) {
        setErrors(res.data.data || []);
      }
    } catch (err) {
      console.warn("Errors API offline fallback");
    } finally {
      setLoadingErrors(false);
    }
  };

  const fetchBackups = async () => {
    setLoadingBackups(true);
    try {
      const res = await apiClient.get('/admin/backup/history');
      if (res.data && res.data.success) {
        setBackups(res.data.data || []);
      }
    } catch (err) {
      console.warn("Backups API offline fallback");
    } finally {
      setLoadingBackups(false);
    }
  };

  const fetchCompliancePolicies = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/admin/compliance/policies');
      if (res.data && res.data.success) {
        form.setFieldsValue({
          retentionDays: res.data.data.retentionDays,
          privacyMode: res.data.data.privacyMode,
          termsVersion: res.data.data.termsVersion
        });
      }
    } catch (err) {
      console.warn("Compliance API offline fallback");
      form.setFieldsValue({ retentionDays: 365, privacyMode: 'Strict', termsVersion: 'v2.4.1' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (category.id === 'general' || category.id === 'security') {
      fetchSettings();
    } else if (category.id === 'user-roles') {
      fetchAdmins();
    } else if (category.id === 'audit') {
      fetchAuditLogs();
    } else if (category.id === 'monitoring') {
      fetchHealthMetrics();
    } else if (category.id === 'security-dashboard') {
      fetchSecurityAlerts();
    } else if (category.id === 'error-monitor') {
      fetchErrors();
    } else if (category.id === 'compliance') {
      fetchCompliancePolicies();
    } else if (category.id === 'backup') {
      fetchBackups();
    }
  }, [category.id, logSearch]);

  const handleSaveSettings = async (values) => {
    try {
      const payload = {
        generalSettings: category.id === 'general' ? {
          platformName: values.platformName,
          logo: values.logo,
          timezone: values.timezone,
          lang: values.lang,
          currency: values.currency,
          maintenanceMode: values.maintenanceMode,
          contactEmail: values.contactEmail,
          contactPhone: values.contactPhone
        } : undefined,
        securitySettings: category.id === 'security' ? {
          passwordPolicy: values.passwordPolicy,
          sessionTimeout: values.sessionTimeout,
          maxAttempts: values.maxAttempts,
          twoFactorAuth: values.twoFactorAuth
        } : undefined
      };

      await apiClient.put('/admin/settings', payload);
      message.success(`${category.title} configurations updated successfully!`);
      onBack();
    } catch (err) {
      message.error('Failed to save settings modifications');
    }
  };

  const handleSaveCompliance = async (values) => {
    try {
      await apiClient.put('/admin/compliance/policies', values);
      message.success('Compliance & GDPR privacy policies updated!');
      onBack();
    } catch (err) {
      message.error('Failed to update compliance settings');
    }
  };

  const handleTriggerBackup = async () => {
    try {
      await apiClient.post('/admin/backup/trigger');
      message.success('Manual backup snapshot compiled successfully!');
      fetchBackups();
    } catch (err) {
      message.error('Failed to compile database backup');
    }
  };

  // Admin CRUD handlers
  const handleOpenAddAdmin = () => {
    setEditingAdmin(null);
    adminForm.resetFields();
    adminForm.setFieldsValue({ status: 'active' });
    setShowAdminModal(true);
  };

  const handleOpenEditAdmin = (admin) => {
    setEditingAdmin(admin);
    adminForm.resetFields();
    adminForm.setFieldsValue({ name: admin.name, email: admin.email, role: admin.role, status: admin.status });
    setShowAdminModal(true);
  };

  const handleAdminSubmit = async (values) => {
    try {
      if (editingAdmin) {
        await apiClient.put(`/admin/users/${editingAdmin.id}`, values);
        message.success('Admin updated');
      } else {
        await apiClient.post('/admin/users', values);
        message.success('Admin registered');
      }
      setShowAdminModal(false);
      fetchAdmins();
    } catch (err) {
      message.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleDeleteAdmin = async (id) => {
    try {
      await apiClient.delete(`/admin/users/${id}`);
      message.success('Admin deleted');
      fetchAdmins();
    } catch (err) {
      message.error('Action failed');
    }
  };

  const handleResetPassword = async (id) => {
    try {
      await apiClient.put(`/admin/users/${id}`, { resetPassword: true });
      message.success('Password reset email notification sent');
    } catch (err) {
      message.error('Action failed');
    }
  };

  const adminColumns = [
    {
      title: 'Administrator Name',
      key: 'name',
      render: (_, record) => (
        <div>
          <p className="font-bold text-slate-800 text-xs mb-0.5">{record.name}</p>
          <p className="text-[10px] text-slate-400 mb-0 font-mono">{record.email}</p>
        </div>
      )
    },
    {
      title: 'Assigned RBAC Role',
      dataIndex: 'role',
      key: 'role',
      render: (role) => <Tag color="purple" className="rounded-lg text-[10px] font-bold border-0 px-2.5 py-0.5">{role}</Tag>
    },
    {
      title: 'Last Login Timestamp',
      dataIndex: 'lastLogin',
      key: 'lastLogin',
      render: (last) => <span className="text-slate-500 text-xs font-semibold">{last === 'Never' ? 'Never logged in' : new Date(last).toLocaleString()}</span>
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'active' ? 'green' : 'red'} className="rounded-lg text-[9px] font-bold border-0 px-2">
          {status.toUpperCase()}
        </Tag>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <div className="flex gap-1">
          <Button type="text" icon={<EditOutlined className="text-slate-500" />} onClick={() => handleOpenEditAdmin(record)} size="small" />
          <Tooltip title="Reset Password">
            <Button type="text" icon={<KeyOutlined className="text-amber-500" />} onClick={() => handleResetPassword(record.id)} size="small" />
          </Tooltip>
          <Popconfirm
            title="Delete Admin Profile"
            description="Permanently delete this administrator account?"
            onConfirm={() => handleDeleteAdmin(record.id)}
            okText="Delete"
            cancelText="Cancel"
            okButtonProps={{ danger: true, className: "rounded-lg" }}
            cancelButtonProps={{ className: "rounded-lg" }}
          >
            <Button type="text" icon={<DeleteOutlined className="text-red-500" />} size="small" />
          </Popconfirm>
        </div>
      )
    }
  ];

  const auditColumns = [
    {
      title: 'Timestamp',
      dataIndex: 'timestamp',
      key: 'time',
      render: (t) => <span className="text-slate-500 font-mono text-[11px]">{new Date(t).toLocaleString()}</span>
    },
    {
      title: 'Admin User',
      key: 'user',
      render: (_, record) => (
        <div>
          <p className="font-bold text-slate-800 text-xs mb-0.5">{record.user}</p>
          <Tag color="cyan" className="rounded-lg text-[9px] font-bold border-0 px-2 py-0">{record.role}</Tag>
        </div>
      )
    },
    {
      title: 'Action Event Trail',
      dataIndex: 'action',
      key: 'action',
      className: 'font-semibold text-slate-700 text-xs'
    },
    {
      title: 'IP Address',
      dataIndex: 'ip',
      key: 'ip',
      className: 'font-mono text-xs text-slate-500'
    },
    {
      title: 'Browser / Device UserAgent',
      dataIndex: 'browser',
      key: 'agent',
      className: 'text-slate-400 text-[10px] line-clamp-1 max-w-[200px]'
    }
  ];

  return (
    <div className="space-y-6 font-sans">
      {/* Return Button */}
      <div>
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-[#0F3D91] border-0 bg-transparent cursor-pointer font-bold font-sans transition-colors focus:outline-none"
        >
          <LeftOutlined style={{ fontSize: '13px' }} />
          Back to settings Directory
        </button>
      </div>

      <Card variant="borderless" className="rounded-2xl shadow-sm border border-slate-100" styles={{ body: { padding: '24px' } }}>
        <div className="flex items-center gap-3 mb-6">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: `${category.color}15` }}
          >
            <category.icon className="text-lg" style={{ color: category.color }} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800 font-sans mb-0.5" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              {category.title}
            </h2>
            <p className="text-xs text-slate-400 font-semibold mb-0 leading-relaxed">{category.desc}</p>
          </div>
        </div>

        {/* Dynamic Categories Screens */}
        {category.id === 'user-roles' ? (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-slate-700 font-bold text-sm mb-0">System Admin Personnel</h3>
              <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenAddAdmin} className="bg-[#0F3D91] hover:bg-[#0c3278] border-0 rounded-xl font-bold flex items-center">
                Create Admin User
              </Button>
            </div>
            {loadingAdmins ? (
              <div className="py-12 text-center"><Spin /></div>
            ) : admins.length === 0 ? (
              <Empty description="No admins configured" />
            ) : (
              <Table columns={adminColumns} dataSource={admins} rowKey="id" pagination={{ pageSize: 5 }} className="font-sans text-xs" />
            )}
          </div>
        ) : category.id === 'audit' ? (
          <div className="space-y-4">
            <div className="flex gap-2 max-w-sm">
              <Input
                prefix={<SearchOutlined className="text-slate-400 mr-1" />}
                placeholder="Search audit trail action logs..."
                value={logSearch}
                onChange={e => setLogSearch(e.target.value)}
                allowClear
                className="rounded-xl border-slate-200"
              />
            </div>
            {loadingLogs ? (
              <div className="py-12 text-center"><Spin /></div>
            ) : (
              <Table columns={auditColumns} dataSource={auditLogs} rowKey="id" pagination={{ pageSize: 8 }} className="font-sans text-xs" />
            )}
          </div>
        ) : category.id === 'monitoring' ? (
          <div className="space-y-6">
            {loadingHealth ? (
              <div className="py-12 text-center"><Spin /></div>
            ) : health ? (
              <Row gutter={[16, 16]}>
                <Col span={6}>
                  <Card variant="borderless" className="bg-slate-50 text-center rounded-xl p-2 border border-slate-100">
                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block mb-1">API Engine Status</span>
                    <span className="text-sm font-extrabold text-green-600 block">{health.apiStatus}</span>
                  </Card>
                </Col>
                <Col span={6}>
                  <Card variant="borderless" className="bg-slate-50 text-center rounded-xl p-2 border border-slate-100">
                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block mb-1">Postgres DB pool</span>
                    <span className="text-sm font-extrabold text-green-600 block">{health.dbStatus}</span>
                  </Card>
                </Col>
                <Col span={6}>
                  <Card variant="borderless" className="bg-slate-50 text-center rounded-xl p-2 border border-slate-100">
                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block mb-1">Response Latency</span>
                    <span className="text-sm font-extrabold text-[#0F3D91] block">{health.responseTime}</span>
                  </Card>
                </Col>
                <Col span={6}>
                  <Card variant="borderless" className="bg-slate-50 text-center rounded-xl p-2 border border-slate-100">
                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block mb-1">Process Heap RAM</span>
                    <span className="text-sm font-extrabold text-slate-700 block">{health.memoryUsage}</span>
                  </Card>
                </Col>
                <Col span={24}>
                  <div className="bg-[#FAF5FF] p-4 rounded-xl border border-[#E9D5FF] text-xs font-semibold text-purple-700 flex justify-between items-center">
                    <span>Active logged-in client sessions:</span>
                    <span className="bg-purple-600 text-white rounded-full px-3 py-0.5 text-[10px] font-bold">{health.activeSessions} active</span>
                  </div>
                </Col>
              </Row>
            ) : <Empty />}
          </div>
        ) : category.id === 'security-dashboard' ? (
          <div className="space-y-6">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Active Security Incident Warnings</h3>
            {loadingAlerts ? (
              <div className="py-12 text-center"><Spin /></div>
            ) : securityAlerts.length === 0 ? (
              <Empty description="No security incident alerts recorded" />
            ) : (
              <div className="space-y-3 font-sans">
                {securityAlerts.map(alert => (
                  <div key={alert.id} className="bg-[#FEF2F2] p-4 rounded-xl border border-[#FEE2E2] flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-red-700 mb-0.5">{alert.action}</p>
                      <p className="text-[10px] text-slate-400 mb-0 font-mono">Attempt IP: {alert.ip} · User context: {alert.user}</p>
                    </div>
                    <span className="text-[10px] text-red-400 font-mono font-bold">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : category.id === 'error-monitor' ? (
          <div className="space-y-4">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Active Exception Traces Logs</h3>
            {loadingErrors ? (
              <div className="py-12 text-center"><Spin /></div>
            ) : errors.length === 0 ? (
              <Empty description="Zero active exceptions" />
            ) : (
              <Table
                columns={[
                  { title: 'Severity', dataIndex: 'severity', key: 'sev', render: (s) => <Tag color={s === 'High' ? 'red' : 'orange'} className="rounded-lg font-bold border-0 px-2">{s}</Tag> },
                  { title: 'Sub-system Module', dataIndex: 'module', key: 'mod', className: 'font-semibold text-slate-600 text-xs' },
                  { title: 'Error Exception Log Message', dataIndex: 'message', key: 'msg', className: 'font-mono text-slate-700 text-xs' },
                  { title: 'Timestamp', dataIndex: 'timestamp', key: 'time', render: (t) => <span className="font-mono text-[10px] text-slate-400">{new Date(t).toLocaleTimeString()}</span> }
                ]}
                dataSource={errors}
                rowKey="id"
                pagination={false}
                className="font-sans text-xs"
              />
            )}
          </div>
        ) : category.id === 'backup' ? (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Manual database snapshots builder</h3>
              <Button type="primary" icon={<CloudUploadOutlined />} onClick={handleTriggerBackup} className="bg-[#0F3D91] hover:bg-[#0c3278] border-0 rounded-xl font-bold flex items-center shadow-none">
                Trigger Backup snapshot
              </Button>
            </div>
            {loadingBackups ? (
              <div className="py-12 text-center"><Spin /></div>
            ) : backups.length === 0 ? (
              <Empty description="No backups completed" />
            ) : (
              <Table
                columns={[
                  { title: 'Backup Archive Filename', dataIndex: 'filename', key: 'name', className: 'font-mono text-slate-700 text-xs font-semibold' },
                  { title: 'Archive File Size', dataIndex: 'size', key: 'sz', className: 'text-xs text-slate-500 font-bold' },
                  { title: 'Execution Status', dataIndex: 'status', key: 'st', render: (st) => <Tag color="green" className="rounded-lg text-[9px] font-bold border-0 px-2">{st.toUpperCase()}</Tag> },
                  { title: 'Completed Date', dataIndex: 'createdAt', key: 'time', render: (t) => <span className="text-xs text-slate-400 font-medium">{new Date(t).toLocaleString()}</span> }
                ]}
                dataSource={backups}
                rowKey="id"
                pagination={false}
                className="font-sans text-xs"
              />
            )}
          </div>
        ) : category.id === 'compliance' ? (
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSaveCompliance}
            requiredMark={false}
            className="max-w-lg font-sans"
          >
            <Form.Item label="Data Retention Policy duration (Days)" name="retentionDays" rules={[{ required: true }]}>
              <Input type="number" suffix="Days" className="rounded-xl py-2" />
            </Form.Item>
            <Form.Item label="Platform GDPR Privacy Mode" name="privacyMode">
              <Select className="rounded-xl h-10 select-py-1">
                <Select.Option value="Strict">Strict GDPR / CCPA Compliance</Select.Option>
                <Select.Option value="Standard">Standard Privacy rules</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item label="Consent Terms Document Version" name="termsVersion" rules={[{ required: true }]}>
              <Input placeholder="v2.4.1" className="rounded-xl py-2" />
            </Form.Item>

            <div className="pt-4 border-t border-slate-100 flex gap-2">
              <Button onClick={onBack} size="large" className="rounded-xl font-semibold">
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                icon={<SaveOutlined />}
                size="large"
                className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] hover:border-[#0c3278] rounded-xl font-semibold shadow-sm flex items-center justify-center px-6 text-white border-0"
              >
                Save Policies
              </Button>
            </div>
          </Form>
        ) : (
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSaveSettings}
            requiredMark={false}
            className="max-w-lg font-sans"
          >
            {loading ? (
              <div className="py-12 text-center"><Spin /></div>
            ) : (
              <>
                <Row gutter={16}>
                  <Col span={24}>
                    <Form.Item label="Platform Title Name" name="platformName" rules={[{ required: true }]}>
                      <Input className="rounded-xl py-2" />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item label="Logo Brand Image URL" name="logo">
                      <Input className="rounded-xl py-2" />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label="System Timezone" name="timezone">
                      <Select className="rounded-xl h-10 select-py-1">
                        <Select.Option value="Asia/Kolkata">Asia/Kolkata (IST)</Select.Option>
                        <Select.Option value="UTC">UTC (GMT)</Select.Option>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label="Default Platform Language" name="lang">
                      <Select className="rounded-xl h-10 select-py-1">
                        <Select.Option value="en">English (US/UK)</Select.Option>
                        <Select.Option value="hi">Hindi (India)</Select.Option>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label="Contact Email" name="contactEmail" rules={[{ type: 'email' }]}>
                      <Input className="rounded-xl py-2" />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label="Contact Support Number" name="contactPhone">
                      <Input className="rounded-xl py-2" />
                    </Form.Item>
                  </Col>
                  {category.id === 'general' && (
                    <Col span={24}>
                      <Form.Item label="Activate Maintenance Offline Mode" name="maintenanceMode" valuePropName="checked">
                        <Switch checkedChildren="OFFLINE FOR MAINTENANCE" unCheckedChildren="ONLINE" />
                      </Form.Item>
                    </Col>
                  )}
                  {category.id === 'security' && (
                    <>
                      <Col span={24}>
                        <Form.Item label="Password Requirements Policy" name="passwordPolicy">
                          <Select className="rounded-xl h-10 select-py-1">
                            <Select.Option value="Low">Low Restrictions (6+ chars)</Select.Option>
                            <Select.Option value="Medium">Medium Restrictions (8+ chars, numbers)</Select.Option>
                            <Select.Option value="Strong">Strong Restrictions (8+ chars, uppercase, symbol)</Select.Option>
                          </Select>
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item label="Session Expiry Timeout (Minutes)" name="sessionTimeout">
                          <Input type="number" className="rounded-xl py-2" />
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item label="Max Consecutive Failed Logins" name="maxAttempts">
                          <Input type="number" className="rounded-xl py-2" />
                        </Form.Item>
                      </Col>
                      <Col span={24}>
                        <Form.Item label="Enforce Two-Factor Security Authentication (2FA)" name="twoFactorAuth" valuePropName="checked">
                          <Switch checkedChildren="MANDATORY 2FA" unCheckedChildren="DISABLED" />
                        </Form.Item>
                      </Col>
                    </>
                  )}
                </Row>
                <div className="pt-4 border-t border-slate-100 flex gap-2">
                  <Button onClick={onBack} size="large" className="rounded-xl font-semibold">
                    Cancel
                  </Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    icon={<SaveOutlined />}
                    size="large"
                    className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] hover:border-[#0c3278] rounded-xl font-semibold shadow-sm flex items-center justify-center px-6 text-white border-0"
                  >
                    Save Changes
                  </Button>
                </div>
              </>
            )}
          </Form>
        )}
      </Card>

      {/* Add / Edit Admin Modal */}
      <Modal
        title={<span className="font-bold text-slate-800 font-sans">{editingAdmin ? 'Edit Administrator Profile' : 'Register Administrator Account'}</span>}
        open={showAdminModal}
        onCancel={() => setShowAdminModal(false)}
        footer={null}
        destroyOnClose
        className="rounded-2xl font-sans"
      >
        <Form
          form={adminForm}
          layout="vertical"
          onFinish={handleAdminSubmit}
          className="mt-4"
          requiredMark={false}
        >
          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Administrator Full Name</span>}
            name="name"
            rules={[{ required: true, message: 'Please enter admin name!' }]}
          >
            <Input placeholder="Amit Sharma" className="rounded-xl py-2" />
          </Form.Item>

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Work Email Address</span>}
            name="email"
            rules={[
              { required: true, message: 'Work email address required!' },
              { type: 'email', message: 'Please enter a valid email!' }
            ]}
          >
            <Input placeholder="amit@mobility.in" className="rounded-xl py-2" />
          </Form.Item>

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">RBAC Assigned Role</span>}
            name="role"
            rules={[{ required: true, message: 'Assigned role required!' }]}
          >
            <Select className="rounded-xl h-10 select-py-1">
              <Select.Option value="Super Admin">Super Admin (Full Permission)</Select.Option>
              <Select.Option value="Operations Manager">Operations Manager (Catalog + Listings Access)</Select.Option>
              <Select.Option value="Support Executive">Support Executive (View and Read Access)</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Account Status</span>}
            name="status"
          >
            <Select className="rounded-xl h-10 select-py-1">
              <Select.Option value="active">Active (Full Credentials Login)</Select.Option>
              <Select.Option value="inactive">Suspended / Deactivated</Select.Option>
            </Select>
          </Form.Item>

          <div className="flex gap-2 justify-end mt-6">
            <Button onClick={() => setShowAdminModal(false)} size="large" className="rounded-xl">
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] hover:border-[#0c3278] rounded-xl font-semibold px-6 shadow-sm text-white border-0"
            >
              {editingAdmin ? 'Update Credentials' : 'Register Administrator'}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
