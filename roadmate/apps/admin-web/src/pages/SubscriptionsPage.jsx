import { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Card,
  Row,
  Col,
  Tag,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Popconfirm,
  message,
  Spin,
  Empty,
  Tooltip,
  Divider,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  StopOutlined,
  UpOutlined,
  SafetyCertificateOutlined,
  DollarOutlined,
  SearchOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import apiClient from '../services/apiClient';

export default function SubscriptionsPage() {
  const [plans, setPlans] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [loadingSubs, setLoadingSubs] = useState(true);

  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState(null);

  // Search & Filter states
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [showDetailsModal, setShowDetailsModal] = useState(null);

  const [form] = Form.useForm();
  const [assignForm] = Form.useForm();

  // Filter subscriptions list
  const displayedSubscriptions = subscriptions.filter(sub => {
    if (searchText.trim() !== '') {
      const q = searchText.toLowerCase();
      const matchSearch = (
        (sub.businessName || '').toLowerCase().includes(q) ||
        (sub.ownerName || '').toLowerCase().includes(q) ||
        (sub.vendorId || '').toLowerCase().includes(q)
      );
      if (!matchSearch) return false;
    }

    if (statusFilter !== 'all' && sub.status !== statusFilter) {
      return false;
    }

    if (planFilter !== 'all' && sub.planId !== planFilter) {
      return false;
    }

    return true;
  });

  const fetchPlans = async () => {
    setLoadingPlans(true);
    try {
      const response = await apiClient.get('/admin/subscriptions/plans');
      if (response.data && response.data.success) {
        setPlans(response.data.data || []);
      }
    } catch (err) {
      console.warn("Plans API offline, loading default presets:", err.message);
      setPlans([
        { id: "plan-free", name: "Free Trial Plan", price: 0, billingCycle: "Monthly", maxListings: 1, maxServices: 1, status: "active", features: ["1 Live Listing", "Emergency Hotline", "Basic Statistics"] },
        { id: "plan-basic", name: "Standard Basic Plan", price: 999, billingCycle: "Monthly", maxListings: 5, maxServices: 5, status: "active", features: ["5 Live Listings", "WhatsApp Support Button", "Standard Analytics"] },
        { id: "plan-premium", name: "Premium Growth Plan", price: 2499, billingCycle: "Monthly", maxListings: 20, maxServices: 15, status: "active", features: ["20 Live Listings", "Custom Branding", "Dedicated Support"] }
      ]);
    } finally {
      setLoadingPlans(false);
    }
  };

  const fetchSubscriptions = async () => {
    setLoadingSubs(true);
    try {
      const response = await apiClient.get('/admin/subscriptions');
      if (response.data && response.data.success) {
        setSubscriptions(response.data.data || []);
      }
    } catch (err) {
      console.warn("Subscriptions API offline, using fallback list:", err.message);
      const fallbackVendorsList = [
        { id: "V001", businessName: "Kumar Auto Works", ownerName: "Rajesh Kumar" },
        { id: "V002", businessName: "Mehta Towing Services", ownerName: "Suresh Mehta" },
        { id: "V003", businessName: "Shine Car Wash", ownerName: "Priya Sharma" },
        { id: "V004", businessName: "Patel Garage & Service", ownerName: "Amit Patel" },
        { id: "V005", businessName: "Nair Battery Solutions", ownerName: "Kavitha Nair" },
        { id: "V006", businessName: "Ali PUC Center", ownerName: "Mohammed Ali" },
        { id: "V007", businessName: "Reddy Battery Hub", ownerName: "Deepika Reddy" },
        { id: "V008", businessName: "Verma Tyre & Wheel", ownerName: "Sanjay Verma" },
        { id: "V009", businessName: "Krishnan Denting Studio", ownerName: "Anitha Krishnan" },
        { id: "V010", businessName: "Shankar Insurance Point", ownerName: "Ravi Shankar" }
      ];

      const enriched = fallbackVendorsList.map((v, idx) => {
        const planId = idx % 3 === 0 ? 'plan-premium' : idx % 3 === 1 ? 'plan-basic' : 'plan-free';
        const planName = planId === 'plan-premium' ? 'Premium Growth Plan' : planId === 'plan-basic' ? 'Standard Basic Plan' : 'Free Trial Plan';
        const price = planId === 'plan-premium' ? 2499 : planId === 'plan-basic' ? 999 : 0;
        return {
          vendorId: v.id,
          businessName: v.businessName,
          ownerName: v.ownerName,
          planId,
          planName,
          price,
          status: "active",
          expiryDate: new Date(Date.now() + 30 * 86400000).toISOString(),
          renewalDate: new Date(Date.now() + 30 * 86400000).toISOString(),
          remainingDays: 10 + (idx * 2)
        };
      });
      setSubscriptions(enriched);
    } finally {
      setLoadingSubs(false);
    }
  };

  useEffect(() => {
    fetchPlans();
    fetchSubscriptions();
  }, []);

  const handleOpenAddModal = () => {
    setEditingPlan(null);
    form.resetFields();
    form.setFieldsValue({ status: 'active', billingCycle: 'Monthly', maxListings: 5, maxServices: 5 });
    setShowAddEditModal(true);
  };

  const handleOpenEditModal = (plan) => {
    setEditingPlan(plan);
    form.resetFields();
    form.setFieldsValue({
      name: plan.name,
      price: plan.price,
      billingCycle: plan.billingCycle,
      maxListings: plan.maxListings,
      maxServices: plan.maxServices,
      status: plan.status,
      features: plan.features ? plan.features.join(', ') : ''
    });
    setShowAddEditModal(true);
  };

  const handleOpenAssignModal = (sub) => {
    setSelectedSubscription(sub);
    assignForm.resetFields();
    assignForm.setFieldsValue({ planId: sub.planId });
    setShowAssignModal(true);
  };

  const handleAddEditSubmit = async (values) => {
    try {
      const payload = {
        ...values,
        features: values.features ? values.features.split(',').map(s => s.trim()).filter(Boolean) : []
      };

      if (editingPlan) {
        await apiClient.put(`/admin/subscriptions/plans/${editingPlan.id}`, payload);
        message.success('Plan updated successfully!');
      } else {
        await apiClient.post('/admin/subscriptions/plans', payload);
        message.success('Plan created and registered!');
      }

      setShowAddEditModal(false);
      form.resetFields();
      fetchPlans();
    } catch (err) {
      console.warn("API error, applying local fallback edit/create:", err.message);
      const payload = {
        ...values,
        features: values.features ? values.features.split(',').map(s => s.trim()).filter(Boolean) : []
      };
      if (editingPlan) {
        setPlans(prev => prev.map(p => p.id === editingPlan.id ? { ...p, ...payload } : p));
        message.success('Plan updated locally (fallback)');
      } else {
        const newPlan = {
          id: `plan-gen-${Math.random().toString(36).substring(2, 9)}`,
          ...payload,
          status: values.status || 'active'
        };
        setPlans(prev => [...prev, newPlan]);
        message.success('Plan created locally (fallback)');
      }
      setShowAddEditModal(false);
      form.resetFields();
    }
  };

  const handleAssignSubmit = async (values) => {
    try {
      await apiClient.post('/admin/subscriptions/assign', {
        vendorId: selectedSubscription.vendorId,
        planId: values.planId,
        action: 'assign'
      });
      message.success('Subscription plan assigned successfully!');
      setShowAssignModal(false);
      fetchSubscriptions();
    } catch (err) {
      console.warn("API error, applying local fallback assignment:", err.message);
      const matchedPlan = plans.find(p => p.id === values.planId) || { name: 'Custom Plan', price: 0 };
      setSubscriptions(prev => prev.map(s => s.vendorId === selectedSubscription.vendorId ? {
        ...s,
        planId: values.planId,
        planName: matchedPlan.name,
        price: matchedPlan.price,
        status: 'active',
        remainingDays: 30
      } : s));
      message.success('Plan assigned locally (fallback)');
      setShowAssignModal(false);
    }
  };

  const handleCancelSubscription = async (vendorId) => {
    try {
      await apiClient.post('/admin/subscriptions/assign', {
        vendorId,
        action: 'cancel'
      });
      message.success('Subscription successfully cancelled');
      fetchSubscriptions();
    } catch (err) {
      console.warn("API error, applying local fallback cancellation:", err.message);
      setSubscriptions(prev => prev.map(s => s.vendorId === vendorId ? { ...s, status: 'cancelled', remainingDays: 0 } : s));
      message.success('Subscription cancelled locally (fallback)');
    }
  };

  const handleDeletePlan = async (id) => {
    try {
      await apiClient.delete(`/admin/subscriptions/plans/${id}`);
      message.success('Subscription plan deleted');
      fetchPlans();
    } catch (err) {
      setPlans(prev => prev.filter(p => p.id !== id));
      message.success('Plan removed locally (fallback)');
    }
  };

  const columns = [
    {
      title: 'Workshop Business',
      key: 'vendor',
      sorter: (a, b) => (a.businessName || '').localeCompare(b.businessName || ''),
      render: (_, record) => (
        <div>
          <p className="font-bold text-slate-800 text-xs mb-0.5 font-sans">{record.businessName}</p>
          <p className="text-[10px] text-slate-400 mb-0 font-sans">{record.ownerName} · {record.vendorId}</p>
        </div>
      )
    },
    {
      title: 'Current Membership',
      dataIndex: 'planName',
      key: 'plan',
      sorter: (a, b) => (a.planName || '').localeCompare(b.planName || ''),
      render: (name) => <Tag color="blue" className="rounded-lg text-[10px] font-bold border-0 px-2.5 py-0.5">{name}</Tag>
    },
    {
      title: 'Plan Price',
      dataIndex: 'price',
      key: 'price',
      className: 'font-mono text-xs font-bold text-slate-800',
      sorter: (a, b) => a.price - b.price,
      render: (price) => <span>₹{price.toLocaleString()}</span>
    },
    {
      title: 'Remaining Time',
      key: 'remaining',
      sorter: (a, b) => a.remainingDays - b.remainingDays,
      render: (_, record) => (
        <span className={`text-xs font-semibold ${record.remainingDays <= 5 ? 'text-red-500 font-bold' : 'text-slate-600'}`}>
          {record.remainingDays} Days remaining
        </span>
      )
    },
    {
      title: 'Renewal Date',
      key: 'renewal',
      render: (_, record) => <span className="text-slate-500 text-xs font-medium">{new Date(record.renewalDate).toLocaleDateString()}</span>
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      sorter: (a, b) => (a.status || '').localeCompare(b.status || ''),
      render: (status) => (
        <Tag color={status === 'active' ? 'green' : 'orange'} className="rounded-lg text-[9px] font-bold border-0 px-2 py-0.5">
          {status.toUpperCase()}
        </Tag>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <div className="flex gap-1 items-center">
          <Button
            type="text"
            icon={<EyeOutlined className="text-slate-500" />}
            size="small"
            onClick={() => setShowDetailsModal(record)}
            title="View Details"
          />
          <Button
            type="primary"
            size="small"
            icon={<UpOutlined />}
            onClick={() => handleOpenAssignModal(record)}
            className="rounded-lg text-[10px] font-semibold bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] hover:border-[#0c3278] flex items-center shadow-none text-white border-0"
          >
            Upgrade
          </Button>
          {record.status === 'active' ? (
            <Popconfirm
              title="Deactivate Subscription"
              description="Are you sure you want to cancel/deactivate this active membership plan?"
              okText="Deactivate"
              cancelText="Keep Active"
              onConfirm={() => handleCancelSubscription(record.vendorId)}
              okButtonProps={{ danger: true, className: "rounded-lg" }}
              cancelButtonProps={{ className: "rounded-lg" }}
            >
              <Button type="text" icon={<StopOutlined className="text-red-500" />} size="small" title="Deactivate" />
            </Popconfirm>
          ) : (
            <Popconfirm
              title="Activate Subscription"
              description="Activate/restore membership plan for this partner account?"
              okText="Activate"
              cancelText="Cancel"
              onConfirm={() => handleAssignSubmit({ planId: record.planId || 'plan-free' })}
              okButtonProps={{ className: "bg-[#0F3D91] hover:bg-[#0c3278] text-white border-0 rounded-lg" }}
              cancelButtonProps={{ className: "rounded-lg" }}
            >
              <Button type="text" icon={<CheckCircleOutlined className="text-green-600" />} size="small" onClick={() => setSelectedSubscription(record)} title="Activate" />
            </Popconfirm>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight mb-0.5" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            💳 Subscriptions & Membership Plans
          </h1>
          <p className="text-slate-400 text-sm mb-0 font-medium font-sans">Configure platform packages, fees quotas, and manage partner billing terms</p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            type="default" 
            icon={<ReloadOutlined />} 
            onClick={() => { fetchPlans(); fetchSubscriptions(); }}
            className="rounded-xl flex items-center font-semibold border-slate-200 text-slate-600 shadow-sm h-10"
          >
            Refresh Plans
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleOpenAddModal}
            className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] hover:border-[#0c3278] h-10 px-5 rounded-xl font-semibold shadow-sm text-white border-0"
          >
            Create Plan Package
          </Button>
        </div>
      </div>

      {/* Plans comparison list grid */}
      <div>
        <h3 className="text-slate-700 font-bold text-sm mb-4 font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Configured Platform Tiers</h3>
        {loadingPlans ? (
          <div className="py-12 text-center"><Spin /></div>
        ) : plans.length === 0 ? (
          <Empty description="No plan packages configured" />
        ) : (
          <Row gutter={[16, 16]}>
            {plans.map(plan => (
              <Col xs={24} sm={8} key={plan.id}>
                <Card
                  variant="borderless"
                  className="rounded-2xl shadow-sm border border-slate-100 overflow-hidden relative"
                  actions={[
                    <Button type="text" icon={<EditOutlined className="text-slate-500" />} onClick={() => handleOpenEditModal(plan)} key="edit" />,
                    <Popconfirm
                      title="Delete Subscription Plan"
                      description="Delete this pricing plan package permanently?"
                      okText="Delete"
                      cancelText="Cancel"
                      onConfirm={() => handleDeletePlan(plan.id)}
                      okButtonProps={{ danger: true, className: "rounded-lg" }}
                      cancelButtonProps={{ className: "rounded-lg" }}
                      key="delete"
                    >
                      <Button type="text" icon={<DeleteOutlined className="text-red-500" />} />
                    </Popconfirm>
                  ]}
                >
                  <div className="absolute top-4 right-4">
                    <Tag color={plan.status === 'active' ? 'green' : 'red'} className="rounded-lg font-bold border-0 px-2 py-0">
                      {plan.status.toUpperCase()}
                    </Tag>
                  </div>
                  <div className="text-center py-4 font-sans">
                    <h4 className="font-bold text-slate-400 text-xs uppercase tracking-wider mb-1">{plan.name}</h4>
                    <p className="text-3xl font-black text-slate-800 mb-0 font-mono">₹{plan.price.toLocaleString()}</p>
                    <span className="text-[10px] text-slate-400 font-bold uppercase">{plan.billingCycle} billing cycle</span>
                  </div>
                  <Divider className="my-3 border-slate-50" />
                  <div className="space-y-2 text-xs text-slate-500 font-medium font-sans">
                    <div className="flex justify-between">
                      <span>Max Live Listings:</span>
                      <span className="font-bold text-slate-700">{plan.maxListings} Listings</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Max Master Services:</span>
                      <span className="font-bold text-slate-700">{plan.maxServices} Services</span>
                    </div>
                    <div className="pt-2 space-y-1">
                      {(plan.features || []).map((feat, i) => (
                        <div key={i} className="flex items-center gap-1.5 text-[11px] text-slate-600">
                          <CheckCircleOutlined className="text-green-500" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </div>

      <Divider className="my-2 border-slate-100" />

      {/* Active Subscriber Table */}
      <div className="space-y-4">
        <h3 className="text-slate-700 font-bold text-sm mb-0 font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Partner Account Subscriptions</h3>
        
        {/* Filters Toolbar */}
        <Card variant="borderless" className="rounded-2xl shadow-sm border border-slate-100/50" styles={{ body: { padding: '16px' } }}>
          <Row gutter={[12, 12]} className="items-center">
            <Col xs={24} sm={12}>
              <Input
                prefix={<SearchOutlined className="text-slate-400 mr-1" />}
                placeholder="Search business name, owner, or vendor ID..."
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
                className="rounded-xl h-10 flex items-center font-sans text-xs"
              />
            </Col>
            <Col xs={24} sm={6}>
              <Select
                className="w-full rounded-xl h-10 select-py-1 font-sans text-xs"
                value={statusFilter}
                onChange={setStatusFilter}
              >
                <Select.Option value="all">All Statuses</Select.Option>
                <Select.Option value="active">Active</Select.Option>
                <Select.Option value="cancelled">Cancelled</Select.Option>
              </Select>
            </Col>
            <Col xs={24} sm={6}>
              <Select
                className="w-full rounded-xl h-10 select-py-1 font-sans text-xs"
                value={planFilter}
                onChange={plan => setPlanFilter(plan)}
              >
                <Select.Option value="all">All Plans</Select.Option>
                {plans.map(p => (
                  <Select.Option key={p.id} value={p.id}>{p.name}</Select.Option>
                ))}
              </Select>
            </Col>
          </Row>
        </Card>

        <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden border border-slate-100/50" styles={{ body: { padding: 0 } }}>
          {loadingSubs ? (
            <div className="py-20 text-center"><Spin /></div>
          ) : displayedSubscriptions.length === 0 ? (
            <Empty description="No partner subscriptions match filters" className="py-12 font-sans" />
          ) : (
            <Table
              columns={columns}
              dataSource={displayedSubscriptions}
              rowKey="vendorId"
              className="font-sans text-xs"
              pagination={{ pageSize: 5, showSizeChanger: false, className: "pr-6 pb-4" }}
            />
          )}
        </Card>
      </div>

      {/* Add / Edit Plan Modal */}
      <Modal
        title={<span className="font-bold text-slate-800 font-sans">{editingPlan ? 'Edit Pricing Plan Package' : 'Create Pricing Plan Package'}</span>}
        open={showAddEditModal}
        onCancel={() => setShowAddEditModal(false)}
        footer={null}
        destroyOnHidden
        className="rounded-2xl font-sans"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAddEditSubmit}
          className="mt-4"
          requiredMark={false}
        >
          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Plan Package Name</span>}
            name="name"
            rules={[
              { required: true, message: 'Please enter plan name!' },
              { min: 3, message: 'Must be at least 3 characters long!' }
            ]}
          >
            <Input placeholder="Premium Enterprise Tier" className="rounded-xl py-2" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Package Price (INR)</span>}
                name="price"
                rules={[{ required: true, message: 'Please enter price!' }]}
              >
                <InputNumber min={0} placeholder="1999" className="w-full rounded-xl h-10 select-py-1 flex items-center" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Billing Cycle</span>}
                name="billingCycle"
                rules={[{ required: true, message: 'Billing cycle required!' }]}
              >
                <Select className="rounded-xl h-10">
                  <Select.Option value="Monthly">Monthly Cycle</Select.Option>
                  <Select.Option value="Quarterly">Quarterly Cycle</Select.Option>
                  <Select.Option value="Yearly">Annual / Yearly Cycle</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Max Live Listings Allowed</span>}
                name="maxListings"
                rules={[{ required: true, message: 'Max listings required!' }]}
              >
                <InputNumber min={1} placeholder="10" className="w-full rounded-xl h-10 select-py-1 flex items-center" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Max Services Included</span>}
                name="maxServices"
                rules={[{ required: true, message: 'Max services required!' }]}
              >
                <InputNumber min={1} placeholder="10" className="w-full rounded-xl h-10 select-py-1 flex items-center" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Feature Highlights (Comma-separated list)</span>}
            name="features"
          >
            <Input placeholder="Priority Support, WhatsApp Integration, Advanced Stats" className="rounded-xl py-2" />
          </Form.Item>

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Plan Activation Status</span>}
            name="status"
          >
            <Select className="rounded-xl h-10">
              <Select.Option value="active">Active (Available for Signups)</Select.Option>
              <Select.Option value="inactive">Inactive (Archived)</Select.Option>
            </Select>
          </Form.Item>

          <div className="flex gap-2 justify-end mt-6">
            <Button onClick={() => setShowAddEditModal(false)} size="large" className="rounded-xl">
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] hover:border-[#0c3278] rounded-xl font-semibold px-6 shadow-sm text-white border-0"
            >
              {editingPlan ? 'Update Plan Package' : 'Register Plan Package'}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Map/Assign Sub Modal */}
      <Modal
        title={<span className="font-bold text-slate-800 font-sans">Upgrade / Map Membership Plan</span>}
        open={showAssignModal}
        onCancel={() => setShowAssignModal(false)}
        footer={null}
        destroyOnHidden
        className="rounded-2xl font-sans"
      >
        <Form
          form={assignForm}
          layout="vertical"
          onFinish={handleAssignSubmit}
          className="mt-4"
        >
          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Select Plan package</span>}
            name="planId"
            rules={[{ required: true, message: 'Please select a plan level!' }]}
          >
            <Select className="rounded-xl h-10 select-py-1">
              {plans.map(p => (
                <Select.Option key={p.id} value={p.id}>
                  {p.name} — ₹{p.price.toLocaleString()} / {p.billingCycle}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <div className="flex gap-2 justify-end mt-6">
            <Button onClick={() => setShowAssignModal(false)} size="large" className="rounded-xl">
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] hover:border-[#0c3278] rounded-xl font-semibold px-6 shadow-sm text-white border-0"
            >
              Confirm Mapping
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Subscription Details Modal */}
      <Modal
        title={<span className="font-bold text-slate-800 font-sans">Subscription Membership Details</span>}
        open={!!showDetailsModal}
        onCancel={() => setShowDetailsModal(null)}
        footer={[
          <Button key="close" onClick={() => setShowDetailsModal(null)} className="rounded-xl">
            Close Details
          </Button>
        ]}
        className="rounded-2xl font-sans"
      >
        {showDetailsModal && (
          <div className="space-y-4 pt-2 font-sans text-xs">
            <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Business Name:</span>
                <span className="font-bold text-slate-800">{showDetailsModal.businessName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Owner Name:</span>
                <span className="font-bold text-slate-700">{showDetailsModal.ownerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Vendor ID:</span>
                <span className="font-mono font-bold text-slate-500">{showDetailsModal.vendorId}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-100 space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-semibold">Current Tier:</span>
                <Tag color="blue" className="rounded-lg font-bold border-0 px-2 py-0.5 m-0">{showDetailsModal.planName}</Tag>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Plan Price:</span>
                <span className="font-bold text-slate-800">₹{showDetailsModal.price.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Remaining Validity:</span>
                <span className="font-bold text-slate-700">{showDetailsModal.remainingDays} Days remaining</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Renewal Date:</span>
                <span className="font-medium text-slate-600">{new Date(showDetailsModal.renewalDate).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between flex-wrap gap-2 items-center">
                <span className="text-slate-400 font-semibold">Status:</span>
                <Tag color={showDetailsModal.status === 'active' ? 'green' : 'orange'} className="rounded-lg font-bold border-0 px-2 py-0.5 m-0">
                  {showDetailsModal.status.toUpperCase()}
                </Tag>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
