import { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Input,
  Select,
  Tag,
  Modal,
  Form,
  Row,
  Col,
  Card,
  Spin,
  Empty,
  message,
  Tooltip,
  Divider,
  Popconfirm,
  Tabs,
} from 'antd';
import {
  SendOutlined,
  PlusOutlined,
  CopyOutlined,
  DeleteOutlined,
  EditOutlined,
  ReloadOutlined,
  SearchOutlined,
  BellOutlined,
  InfoCircleOutlined,
  MailOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import KpiCard from '../components/common/KpiCard';
import apiClient from '../services/apiClient';

export default function NotificationsPage() {
  const [history, setHistory] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [loadingTemplates, setLoadingTemplates] = useState(true);

  // Filters & Search
  const [searchText, setSearchText] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedAudience, setSelectedAudience] = useState("all");

  // Composer states
  const [showComposer, setShowComposer] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [showPreviewModal, setShowPreviewModal] = useState(null);
  const [form] = Form.useForm();
  const [tempForm] = Form.useForm();

  // Recipient list for specific individual selector
  const [allUsers, setAllUsers] = useState([]);
  const [targetAudience, setTargetAudience] = useState("All Users");

  const fetchUsers = async () => {
    try {
      const response = await apiClient.get('/admin/vendors');
      if (response.data && response.data.success) {
        setAllUsers(response.data.data || []);
      }
    } catch (err) {
      console.warn("Failed to fetch target user lookup listings:", err.message);
    }
  };

  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      const response = await apiClient.get('/admin/notifications', {
        params: {
          type: selectedType,
          targetAudience: selectedAudience,
          search: searchText
        }
      });
      if (response.data && response.data.success) {
        setHistory(response.data.data || []);
      }
    } catch (err) {
      console.warn("Backend notifications logs offline, loading mock fallback logs:", err.message);
      setHistory([
        { id: "notif-1", title: "Premium Launch Promo Broadcast", message: "Book premium breakdown assistance packages and wash packages.", type: "Promotion", targetAudience: "All Customers", deliveryStatus: "Sent", sentDate: new Date(Date.now() - 86400000).toISOString(), readCount: 12, failedCount: 0, createdBy: "Super Admin" },
        { id: "notif-2", title: "System Maintenance Notice", message: "RoadMate will undergo database maintenance on Sunday.", type: "System Update", targetAudience: "All Users", deliveryStatus: "Sent", sentDate: new Date(Date.now() - 172800000).toISOString(), readCount: 48, failedCount: 0, createdBy: "Super Admin" }
      ]);
    } finally {
      setLoadingHistory(false);
    }
  };

  const fetchTemplates = async () => {
    setLoadingTemplates(true);
    try {
      const response = await apiClient.get('/admin/notifications/templates');
      if (response.data && response.data.success) {
        setTemplates(response.data.data || []);
      }
    } catch (err) {
      console.warn("Failed to fetch templates catalog list, using client presets fallback:", err.message);
      setTemplates([
        { id: "temp-1", title: "Scheduled System Maintenance", message: "Dear partner, RoadMate will undergo scheduled database tuning on Sunday between 2:00 AM and 4:00 AM IST. Please note some dashboard reports might experience brief access latency.", type: "System Update", targetAudience: "All Users" },
        { id: "temp-2", title: "Verification Approval Completed", message: "Congratulations! Your workshop profile details have been successfully audited and approved by the Super Admin review desk. You are now live on RoadMate platforms.", type: "Verification", targetAudience: "All Vendors" }
      ]);
    } finally {
      setLoadingTemplates(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchHistory();
    fetchTemplates();
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [selectedType, selectedAudience, searchText]);

  const handleOpenComposer = () => {
    form.resetFields();
    setTargetAudience("All Users");
    form.setFieldsValue({ targetAudience: 'All Users', type: 'System Update' });
    setShowComposer(true);
  };

  const handleDuplicateTemplate = (template) => {
    form.resetFields();
    setTargetAudience(template.targetAudience || "All Users");
    form.setFieldsValue({
      title: `${template.title} (Copy)`,
      message: template.message,
      type: template.type || 'System Update',
      targetAudience: template.targetAudience || 'All Users'
    });
    setShowComposer(true);
  };

  const handleOpenAddTemplate = () => {
    setEditingTemplate(null);
    tempForm.resetFields();
    tempForm.setFieldsValue({ targetAudience: 'All Users', type: 'System Update' });
    setShowTemplateModal(true);
  };

  const handleOpenEditTemplate = (template) => {
    setEditingTemplate(template);
    tempForm.resetFields();
    tempForm.setFieldsValue({
      title: template.title,
      message: template.message,
      type: template.type,
      targetAudience: template.targetAudience
    });
    setShowTemplateModal(true);
  };

  const handleSendSubmit = async (values) => {
    try {
      await apiClient.post('/admin/notifications/send', values);
      message.success('Notification broadcasted and logged!');
      setShowComposer(false);
      form.resetFields();
      fetchHistory();
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to dispatch broadcast');
    }
  };

  const handleTemplateSubmit = async (values) => {
    try {
      if (editingTemplate) {
        await apiClient.put(`/admin/notifications/templates/${editingTemplate.id}`, values);
        message.success('Template updated successfully');
      } else {
        await apiClient.post('/admin/notifications/templates', values);
        message.success('Template saved to library catalog!');
      }
      setShowTemplateModal(false);
      tempForm.resetFields();
      fetchTemplates();
    } catch (err) {
      message.error('Failed to save notification template details');
    }
  };

  const handleDeleteTemplate = async (id) => {
    try {
      await apiClient.delete(`/admin/notifications/templates/${id}`);
      message.success('Template removed from library');
      fetchTemplates();
    } catch (err) {
      message.error('Failed to remove template record');
    }
  };

  const counts = {
    totalSent: history.length,
    readRate: history.length > 0 ? Math.round(history.reduce((sum, h) => sum + (h.readCount || 0), 0) / history.reduce((sum, h) => sum + (h.readCount || 0) + (h.failedCount || 0) + 1, 0) * 100) : 85,
    templatesCount: templates.length,
    failedLogs: history.filter(h => h.deliveryStatus === 'Failed').length
  };

  const columns = [
    {
      title: '#',
      key: 'idx',
      width: 45,
      render: (_, __, idx) => <span className="font-mono text-slate-400 text-xs">{idx + 1}</span>
    },
    {
      title: 'Alert Notification Details',
      key: 'details',
      render: (_, record) => (
        <div>
          <p className="font-bold text-slate-800 text-sm mb-0.5 font-sans">{record.title}</p>
          <p className="text-[10px] text-slate-400 mb-0 font-sans line-clamp-1 max-w-[320px]">{record.message}</p>
        </div>
      )
    },
    {
      title: 'Audience Group',
      key: 'audience',
      render: (_, record) => <Tag color="blue" className="rounded-lg text-[9px] font-bold border-0 px-2 py-0">{record.targetAudience.toUpperCase()}</Tag>
    },
    {
      title: 'Alert Type',
      key: 'type',
      render: (_, record) => {
        const typeColors = {
          'System Update': 'purple',
          'Verification': 'cyan',
          'Warning': 'orange',
          'Emergency': 'red',
          'Promotion': 'green'
        };
        return <Tag color={typeColors[record.type] || 'default'} className="rounded-lg text-[9px] font-bold border-0 px-2 py-0">{record.type}</Tag>;
      }
    },
    {
      title: 'Delivery Status',
      key: 'status',
      render: (_, record) => (
        <Tag color={record.deliveryStatus === 'Failed' ? 'error' : 'success'} className="rounded-lg text-[9px] font-bold border-0 px-2">
          {record.deliveryStatus.toUpperCase()}
        </Tag>
      )
    },
    {
      title: 'Sent Date',
      key: 'sentDate',
      render: (_, record) => <span className="text-slate-500 font-medium text-xs">{new Date(record.sentDate).toLocaleDateString()}</span>
    },
    {
      title: 'Read Count',
      key: 'readCount',
      className: 'font-mono font-semibold text-xs text-slate-700',
      render: (_, record) => <span>{record.readCount || 0}</span>
    },
    {
      title: 'Failed',
      key: 'failed',
      className: 'font-mono font-semibold text-xs text-red-500',
      render: (_, record) => <span>{record.failedCount || 0}</span>
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button
          type="primary"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => setShowPreviewModal(record)}
          className="rounded-lg text-[10px] font-semibold bg-slate-100 border-slate-100 hover:bg-slate-200 hover:border-slate-200 text-slate-700 flex items-center shadow-none"
        >
          View
        </Button>
      )
    }
  ];

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight mb-0.5" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            🔔 System Communications Desk
          </h1>
          <p className="text-slate-400 text-sm mb-0 font-medium">Compose template alerts, check broadcast delivery stats, and alert target groups</p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            type="default" 
            icon={<ReloadOutlined />} 
            onClick={() => { fetchHistory(); fetchTemplates(); }}
            className="rounded-xl flex items-center font-semibold border-slate-200 text-slate-600 shadow-sm h-10"
          >
            Refresh Log
          </Button>
          <Button
            type="primary"
            icon={<SendOutlined />}
            onClick={handleOpenComposer}
            className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] hover:border-[#0c3278] h-10 px-5 rounded-xl font-semibold shadow-sm text-white border-0"
          >
            Compose Broadcast
          </Button>
        </div>
      </div>

      {/* KPI statistics cards */}
      <Row gutter={[16, 16]}>
        <Col xs={12} sm={12} md={6}>
          <KpiCard
            label="Total Broadcasts Dispatched"
            value={counts.totalSent.toString()}
            icon={MailOutlined}
            color="#0F3D91"
          />
        </Col>
        <Col xs={12} sm={12} md={6}>
          <KpiCard
            label="Dispatched Read Rate"
            value={`${counts.readRate}%`}
            icon={CheckCircleOutlined}
            color="#16A34A"
          />
        </Col>
        <Col xs={12} sm={12} md={6}>
          <KpiCard
            label="Library Templates Count"
            value={counts.templatesCount.toString()}
            icon={FileTextOutlined}
            color="#8B5CF6"
          />
        </Col>
        <Col xs={12} sm={12} md={6}>
          <KpiCard
            label="Failed Alert Dispatches"
            value={counts.failedLogs.toString()}
            icon={WarningOutlined}
            color="#EF4444"
          />
        </Col>
      </Row>

      {/* Tabs panels */}
      <Tabs
        defaultActiveKey="1"
        className="font-sans"
        items={[
          {
            key: '1',
            label: <span className="font-semibold text-slate-700 font-sans">History Broadcast Audit Log</span>,
            children: (
              <div className="space-y-4">
                {/* Search & Filters */}
                <Card variant="borderless" className="rounded-2xl shadow-sm border border-slate-100" styles={{ body: { padding: '16px' } }}>
                  <Row gutter={[12, 12]} className="items-center">
                    <Col xs={24} sm={8}>
                      <Input
                        prefix={<SearchOutlined className="text-slate-400 mr-1" />}
                        placeholder="Search broadcast title, content details..."
                        value={searchText}
                        onChange={e => setSearchText(e.target.value)}
                        allowClear
                        className="rounded-xl border-slate-200"
                      />
                    </Col>
                    <Col xs={12} sm={8}>
                      <Select value={selectedType} onChange={setSelectedType} className="w-full rounded-xl">
                        <Select.Option value="all">All Alert Types</Select.Option>
                        <Select.Option value="System Update">System Updates</Select.Option>
                        <Select.Option value="Verification">Verifications</Select.Option>
                        <Select.Option value="Warning">Warnings</Select.Option>
                        <Select.Option value="Emergency">Emergencies</Select.Option>
                        <Select.Option value="Promotion">Promotions</Select.Option>
                      </Select>
                    </Col>
                    <Col xs={12} sm={8}>
                      <Select value={selectedAudience} onChange={setSelectedAudience} className="w-full rounded-xl">
                        <Select.Option value="all">All Audiences</Select.Option>
                        <Select.Option value="All Users">All Users Group</Select.Option>
                        <Select.Option value="All Customers">All Customers Only</Select.Option>
                        <Select.Option value="All Vendors">All Vendors Only</Select.Option>
                        <Select.Option value="Verification Pending Vendors">Verification Pending Vendors</Select.Option>
                      </Select>
                    </Col>
                  </Row>
                </Card>

                {/* Audit history Table */}
                <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: 0 } }}>
                  {loadingHistory ? (
                    <div className="py-20 text-center">
                      <Spin />
                      <span className="text-xs text-slate-400 block mt-2 font-medium">Loading history logs...</span>
                    </div>
                  ) : history.length === 0 ? (
                    <Empty description="No broadcasted records match criteria" className="py-12" />
                  ) : (
                    <Table
                      columns={columns}
                      dataSource={history}
                      rowKey="id"
                      className="font-sans text-xs"
                      pagination={{ pageSize: 6, showSizeChanger: false, className: "pr-6 pb-4" }}
                    />
                  )}
                </Card>
              </div>
            )
          },
          {
            key: '2',
            label: <span className="font-semibold text-slate-700 font-sans">Communications Library Templates</span>,
            children: (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-slate-700 font-bold mb-0 text-sm font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Communication Catalog Templates</h3>
                  <Button type="default" icon={<PlusOutlined />} onClick={handleOpenAddTemplate} className="rounded-xl font-bold h-9">
                    Add Preset Template
                  </Button>
                </div>

                {loadingTemplates ? (
                  <div className="py-20 text-center">
                    <Spin />
                  </div>
                ) : templates.length === 0 ? (
                  <Empty description="No templates configured" className="py-12" />
                ) : (
                  <Row gutter={[16, 16]}>
                    {templates.map(temp => (
                      <Col xs={24} sm={12} md={8} key={temp.id}>
                        <Card
                          hoverable
                          actions={[
                            <Tooltip title="Compose with Template" key="send">
                              <Button type="text" icon={<SendOutlined className="text-blue-600" />} onClick={() => handleDuplicateTemplate(temp)} />
                            </Tooltip>,
                            <Tooltip title="Edit Template Preset" key="edit">
                              <Button type="text" icon={<EditOutlined className="text-slate-500" />} onClick={() => handleOpenEditTemplate(temp)} />
                            </Tooltip>,
                            <Tooltip title="Delete Template" key="delete">
                              <Popconfirm
                                title="Delete Template Preset"
                                description="Are you sure you want to delete this template from the library?"
                                okText="Delete"
                                cancelText="Cancel"
                                onConfirm={() => handleDeleteTemplate(temp.id)}
                                okButtonProps={{ danger: true, className: "rounded-lg" }}
                                cancelButtonProps={{ className: "rounded-lg" }}
                              >
                                <Button type="text" icon={<DeleteOutlined className="text-red-500" />} />
                              </Popconfirm>
                            </Tooltip>
                          ]}
                          className="rounded-2xl shadow-sm border border-slate-100 overflow-hidden"
                          styles={{ body: { padding: '16px' } }}
                        >
                          <div className="min-h-[140px] flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                                  {temp.type || 'System Update'}
                                </span>
                                <Tag color="blue" className="rounded-lg text-[8px] font-bold border-0 px-2 py-0">
                                  {temp.targetAudience?.toUpperCase() || 'ALL'}
                                </Tag>
                              </div>
                              <h4 className="font-bold text-slate-800 text-sm mb-1 line-clamp-1 font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                                {temp.title}
                              </h4>
                              <p className="text-slate-400 text-xs line-clamp-3 leading-relaxed mb-0 font-medium">{temp.message}</p>
                            </div>
                          </div>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                )}
              </div>
            )
          }
        ]}
      />

      {/* Dispatch Broadcast Composer Modal */}
      <Modal
        title={<span className="font-bold text-slate-800 font-sans">Compose Broadcast Alert</span>}
        open={showComposer}
        onCancel={() => setShowComposer(false)}
        footer={null}
        destroyOnHidden
        className="rounded-2xl font-sans"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSendSubmit}
          className="mt-4"
          requiredMark={false}
        >
          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Audience Segment Target</span>}
            name="targetAudience"
            rules={[{ required: true, message: 'Please select a target group!' }]}
          >
            <Select placeholder="Select Audience Group" className="rounded-xl h-10 select-py-1" onChange={setTargetAudience}>
              <Select.Option value="All Users">All Users Group</Select.Option>
              <Select.Option value="All Customers">All Customers Only</Select.Option>
              <Select.Option value="All Vendors">All Vendors Only</Select.Option>
              <Select.Option value="Verification Pending Vendors">Verification Pending Vendors Only</Select.Option>
              <Select.Option value="Suspended Vendors">Suspended / Flagged Vendors Only</Select.Option>
              <Select.Option value="Individual Vendor">Specific Vendor (Search lookup)</Select.Option>
            </Select>
          </Form.Item>

          {(targetAudience === 'Individual Vendor' || targetAudience === 'Individual Customer') && (
            <Form.Item
              label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Target Partner Owner Account</span>}
              name="specificUserId"
              rules={[{ required: true, message: 'Target account required!' }]}
            >
              <Select placeholder="Search workshop business name..." className="rounded-xl h-10 select-py-1" showSearch optionFilterProp="children">
                {allUsers.map(u => (
                  <Select.Option key={u.userId} value={u.userId}>
                    {u.businessName} ({u.ownerName})
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          )}

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Communication Title</span>}
            name="title"
            rules={[
              { required: true, message: 'Please enter communication title!' },
              { min: 4, message: 'Title must be at least 4 characters long!' }
            ]}
          >
            <Input placeholder="Urgent System Maintenance Notice" className="rounded-xl py-2" />
          </Form.Item>

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Broadcast message content details</span>}
            name="message"
            rules={[{ required: true, message: 'Message content details required!' }]}
          >
            <Input.TextArea rows={4} placeholder="Type the broadcast message detail information to be delivered..." className="rounded-xl" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Alert Type Tag</span>}
                name="type"
                rules={[{ required: true, message: 'Please assign type tag!' }]}
              >
                <Select className="rounded-xl h-10">
                  <Select.Option value="System Update">System Update Alert</Select.Option>
                  <Select.Option value="Verification">Verification / Compliance Desk</Select.Option>
                  <Select.Option value="Warning">Warning Notice Alert</Select.Option>
                  <Select.Option value="Emergency">Emergency Broadcast Warning</Select.Option>
                  <Select.Option value="Promotion">Marketing / Promotion Campaign</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <div className="flex gap-2 justify-end mt-6">
            <Button onClick={() => setShowComposer(false)} size="large" className="rounded-xl">
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              icon={<SendOutlined />}
              className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] hover:border-[#0c3278] rounded-xl font-semibold px-6 shadow-sm text-white border-0 flex items-center"
            >
              Dispatch Broadcast
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Preset Template Form Modal */}
      <Modal
        title={<span className="font-bold text-slate-800 font-sans">{editingTemplate ? 'Edit Template Preset Details' : 'Create Preset Template'}</span>}
        open={showTemplateModal}
        onCancel={() => setShowTemplateModal(false)}
        footer={null}
        destroyOnHidden
        className="rounded-2xl font-sans"
      >
        <Form
          form={tempForm}
          layout="vertical"
          onFinish={handleTemplateSubmit}
          className="mt-4"
          requiredMark={false}
        >
          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Template Preset Title</span>}
            name="title"
            rules={[
              { required: true, message: 'Please enter template title!' },
              { min: 4, message: 'Must be at least 4 characters!' }
            ]}
          >
            <Input placeholder="Promotion Marketing Template" className="rounded-xl py-2" />
          </Form.Item>

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Audience Segment Target</span>}
            name="targetAudience"
          >
            <Select defaultValue="All Users" className="rounded-xl h-10 select-py-1">
              <Select.Option value="All Users">All Users Group</Select.Option>
              <Select.Option value="All Customers">All Customers Only</Select.Option>
              <Select.Option value="All Vendors">All Vendors Only</Select.Option>
              <Select.Option value="Verification Pending Vendors">Verification Pending Vendors Only</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Template Message Content</span>}
            name="message"
            rules={[{ required: true, message: 'Please enter preset message details!' }]}
          >
            <Input.TextArea rows={4} placeholder="Type the preset message content copy..." className="rounded-xl" />
          </Form.Item>

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Alert Type Tag</span>}
            name="type"
            rules={[{ required: true, message: 'Please select tag!' }]}
          >
            <Select className="rounded-xl h-10">
              <Select.Option value="System Update">System Update Alert</Select.Option>
              <Select.Option value="Verification">Verification / Compliance Desk</Select.Option>
              <Select.Option value="Warning">Warning Notice Alert</Select.Option>
              <Select.Option value="Emergency">Emergency Broadcast Warning</Select.Option>
              <Select.Option value="Promotion">Marketing / Promotion Campaign</Select.Option>
            </Select>
          </Form.Item>

          <div className="flex gap-2 justify-end mt-6">
            <Button onClick={() => setShowTemplateModal(false)} size="large" className="rounded-xl">
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] hover:border-[#0c3278] rounded-xl font-semibold px-6 shadow-sm text-white border-0"
            >
              {editingTemplate ? 'Update Preset' : 'Save Preset'}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Broadcast Delivery Details Modal */}
      <Modal
        title={<span className="font-bold text-slate-800 font-sans">Review Broadcast Message</span>}
        open={showPreviewModal !== null}
        onCancel={() => setShowPreviewModal(null)}
        footer={[
          <Button key="close" onClick={() => setShowPreviewModal(null)} size="large" className="rounded-xl">
            Close Review Panel
          </Button>
        ]}
        className="rounded-2xl font-sans"
      >
        {showPreviewModal && (
          <div className="py-4 space-y-4 font-sans">
            <div>
              <div className="flex justify-between items-center gap-2 mb-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                  {showPreviewModal.type}
                </span>
                <Tag color={showPreviewModal.deliveryStatus === 'Failed' ? 'red' : 'green'} className="rounded-lg font-bold border-0 px-2 py-0.5">
                  {showPreviewModal.deliveryStatus.toUpperCase()}
                </Tag>
              </div>
              <h3 className="text-base font-bold text-slate-800 mb-1" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                {showPreviewModal.title}
              </h3>
              <p className="text-slate-400 text-xs mt-1 font-semibold">
                Sent: {new Date(showPreviewModal.sentDate).toLocaleString()} · Audience: {showPreviewModal.targetAudience}
              </p>
            </div>

            <Divider className="my-2 border-slate-100" />

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Delivered Message Copy</span>
              <p className="text-xs text-slate-500 leading-relaxed font-semibold mb-0 whitespace-pre-line bg-slate-50 p-3 rounded-xl border border-slate-100">
                {showPreviewModal.message}
              </p>
            </div>

            <Divider className="my-2 border-slate-100" />

            <Row gutter={16}>
              <Col span={8}>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Delivered Count</span>
                  <span className="text-sm font-bold text-slate-800 font-mono">{showPreviewModal.readCount || 0}</span>
                </div>
              </Col>
              <Col span={8}>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Failed Count</span>
                  <span className="text-sm font-bold text-red-500 font-mono">{showPreviewModal.failedCount || 0}</span>
                </div>
              </Col>
              <Col span={8}>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block mb-1 font-sans">Created By</span>
                  <span className="text-xs font-semibold text-slate-700">{showPreviewModal.createdBy || 'Super Admin'}</span>
                </div>
              </Col>
            </Row>
          </div>
        )}
      </Modal>
    </div>
  );
}
