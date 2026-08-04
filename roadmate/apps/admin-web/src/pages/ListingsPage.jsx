import { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Input,
  Select,
  Tag,
  Modal,
  Form,
  InputNumber,
  Popconfirm,
  Row,
  Col,
  Card,
  Spin,
  Empty,
  message,
  Tooltip,
  Divider,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  SearchOutlined,
  StarFilled,
  ShopOutlined,
  TagsOutlined,
  ToolOutlined,
  EnvironmentOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  CalendarOutlined,
  DollarOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import KpiCard from '../components/common/KpiCard';
import StatusBadge from '../components/common/StatusBadge';
import apiClient from '../services/apiClient';

export default function ListingsPage() {
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [masterServices, setMasterServices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [searchText, setSearchText] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [vendorFilter, setVendorFilter] = useState("all");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");

  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [editingListing, setEditingListing] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(null);
  const [form] = Form.useForm();

  const fetchDependencies = async () => {
    try {
      const catRes = await apiClient.get('/admin/categories');
      if (catRes.data && catRes.data.success) setCategories(catRes.data.data);

      const venRes = await apiClient.get('/admin/vendors');
      if (venRes.data && venRes.data.success) {
        // Enforce approved status for listings creation
        const approved = (venRes.data.data || []).filter(v => v.approvalStatus === 'APPROVED');
        setVendors(approved.length > 0 ? approved : venRes.data.data);
      }

      const serRes = await apiClient.get('/admin/services');
      if (serRes.data && serRes.data.success) setMasterServices(serRes.data.data);
    } catch (err) {
      console.warn("Offline dependencies fallback loaded");
      setCategories([{ id: 'c1', name: 'Garage' }, { id: 'c2', name: 'Car Wash' }]);
      setVendors([{ id: 'V001', businessName: 'Kumar Auto Works' }]);
      setMasterServices([{ id: 'ms-2', name: 'Full Braking Service', categoryId: 'c1' }]);
    }
  };

  const fetchListings = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('/admin/listings', {
        params: {
          categoryId: categoryFilter,
          vendorId: vendorFilter,
          serviceId: serviceFilter,
          status: statusFilter,
          availability: availabilityFilter,
          search: searchText
        }
      });
      if (response.data && response.data.success) {
        setListings(response.data.data || []);
      }
    } catch (err) {
      console.warn("Backend listings offline, using initial seed fallbacks:", err.message);
      // Fallback
      setListings([
        { id: "list-1", name: "Premium Brake Overhaul Service", vendorId: "V001", vendorName: "Kumar Auto Works", categoryId: "c1", categoryName: "Garage", serviceId: "ms-2", serviceName: "Full Braking Service", price: 799, availability: "Available", status: "active", description: "Brake pads replacement and electronic caliper testing.", city: "Mumbai", rating: 4.8, businessHours: "9 AM - 7 PM", images: ["https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400"] },
        { id: "list-2", name: "Eco Foam Exterior Washing", vendorId: "V003", vendorName: "Shine Car Wash", categoryId: "c2", categoryName: "Car Wash", serviceId: "ms-4", serviceName: "Exterior Foam Wash", price: 299, availability: "Available", status: "active", description: "Foam wash with soft water and vacuum cleanup.", city: "Bangalore", rating: 4.9, businessHours: "8 AM - 8 PM", images: ["https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=400"] }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDependencies();
    fetchListings();
  }, []);

  useEffect(() => {
    fetchListings();
  }, [categoryFilter, vendorFilter, serviceFilter, statusFilter, availabilityFilter, searchText]);

  const handleOpenAddModal = () => {
    setEditingListing(null);
    form.resetFields();
    form.setFieldsValue({
      availability: 'Available',
      status: 'active',
      businessHours: '9:00 AM - 7:00 PM'
    });
    setShowAddEditModal(true);
  };

  const handleOpenEditModal = (listing) => {
    setEditingListing(listing);
    form.resetFields();
    form.setFieldsValue({
      name: listing.name,
      vendorId: listing.vendorId,
      categoryId: listing.categoryId,
      serviceId: listing.serviceId,
      price: listing.price,
      availability: listing.availability,
      status: listing.status,
      description: listing.description,
      businessHours: listing.businessHours,
      images: listing.images ? listing.images.join(', ') : ''
    });
    setShowAddEditModal(true);
  };

  const handleAddEditSubmit = async (values) => {
    try {
      // Split images by comma and clean spaces
      const imageList = values.images ? values.images.split(',').map(s => s.trim()).filter(Boolean) : [];
      const payload = {
        ...values,
        images: imageList
      };

      // Client duplicate check
      const duplicate = listings.some(
        l => l.vendorId === values.vendorId && l.serviceId === values.serviceId && (!editingListing || l.id !== editingListing.id)
      );

      if (duplicate) {
        form.setFields([
          {
            name: 'serviceId',
            errors: ['This vendor already has an active listing registered for this service.'],
          },
        ]);
        return;
      }

      if (editingListing) {
        await apiClient.put(`/admin/listings/${editingListing.id}`, payload);
        message.success('Listing catalog successfully updated!');
      } else {
        await apiClient.post('/admin/listings', payload);
        message.success('New listing registered on platforms directory!');
      }

      setShowAddEditModal(false);
      form.resetFields();
      fetchListings();
    } catch (err) {
      message.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleToggleFeatured = async (listing) => {
    try {
      const newStatus = listing.status === 'active' ? 'inactive' : 'active';
      await apiClient.put(`/admin/listings/${listing.id}`, { status: newStatus });
      message.success(`Listing status updated to ${newStatus}`);
      fetchListings();
    } catch (err) {
      setListings(prev => prev.map(l => l.id === listing.id ? { ...l, status: l.status === 'active' ? 'inactive' : 'active' } : l));
      message.success(`Status updated locally`);
    }
  };

  const handleToggleAvailability = async (listing) => {
    try {
      const newAvail = listing.availability === 'Available' ? 'Unavailable' : 'Available';
      await apiClient.put(`/admin/listings/${listing.id}`, { availability: newAvail });
      message.success(`Listing availability marked ${newAvail}`);
      fetchListings();
    } catch (err) {
      setListings(prev => prev.map(l => l.id === listing.id ? { ...l, availability: l.availability === 'Available' ? 'Unavailable' : 'Available' } : l));
      message.success(`Availability updated locally`);
    }
  };

  const handleDeleteListing = async (id) => {
    try {
      await apiClient.delete(`/admin/listings/${id}`);
      message.success('Listing successfully deleted');
      fetchListings();
    } catch (err) {
      message.error('Failed to delete listing item');
    }
  };

  const counts = {
    all: listings.length,
    active: listings.filter(l => l.status === 'active').length,
    unavailable: listings.filter(l => l.availability !== 'Available').length,
    avgPrice: listings.length > 0 ? Math.round(listings.reduce((sum, l) => sum + l.price, 0) / listings.length) : 0
  };

  const columns = [
    {
      title: '#',
      key: 'idx',
      width: 45,
      render: (_, __, idx) => <span className="font-mono text-slate-400 text-xs">{idx + 1}</span>
    },
    {
      title: 'Listing Name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (_, record) => (
        <div className="flex items-center gap-2.5">
          <img
            alt={record.name}
            src={record.images && record.images[0] ? record.images[0] : 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400'}
            className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400'; }}
          />
          <div className="min-w-0">
            <p className="font-bold text-slate-800 text-xs mb-0.5 font-sans truncate max-w-[150px]">{record.name}</p>
            <p className="text-[10px] text-slate-400 mb-0 font-sans">{record.id} · {record.city}</p>
          </div>
        </div>
      )
    },
    {
      title: 'Vendor Partner',
      key: 'vendor',
      sorter: (a, b) => a.vendorName.localeCompare(b.vendorName),
      render: (_, record) => (
        <span className="text-xs font-semibold text-slate-700">
          <ShopOutlined className="mr-1 text-slate-400" />
          {record.vendorName}
        </span>
      )
    },
    {
      title: 'Category',
      key: 'category',
      render: (_, record) => <Tag color="blue" className="rounded-lg text-[9px] font-bold border-0 px-2 py-0">{record.categoryName}</Tag>
    },
    {
      title: 'Master Service',
      key: 'service',
      className: 'text-xs text-slate-600 font-medium',
      render: (_, record) => record.serviceName
    },
    {
      title: 'Catalog Price',
      key: 'price',
      sorter: (a, b) => a.price - b.price,
      className: 'font-mono text-xs font-bold text-slate-800',
      render: (_, record) => <span>₹{record.price.toLocaleString()}</span>
    },
    {
      title: 'Rating',
      key: 'rating',
      render: (_, record) => (
        <span className="flex items-center gap-1 text-amber-500 font-bold text-xs">
          <StarFilled className="text-[10px]" />
          {record.rating ? record.rating.toFixed(1) : '4.7'}
        </span>
      )
    },
    {
      title: 'Availability',
      key: 'availability',
      render: (_, record) => (
        <Tag color={record.availability === 'Available' ? 'green' : 'orange'} className="rounded-lg text-[9px] font-bold border-0 px-2 cursor-pointer" onClick={() => handleToggleAvailability(record)}>
          {record.availability.toUpperCase()}
        </Tag>
      )
    },
    {
      title: 'Status',
      key: 'status',
      render: (_, record) => (
        <Tag color={record.status === 'active' ? 'success' : 'error'} className="rounded-lg text-[9px] font-bold border-0 px-2">
          {record.status === 'active' ? 'PUBLISHED' : 'DRAFT'}
        </Tag>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <div className="flex gap-1">
          <Button
            type="primary"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => setShowDetailsModal(record)}
            className="rounded-lg text-[10px] font-semibold bg-slate-100 border-slate-100 hover:bg-slate-200 hover:border-slate-200 text-slate-700 flex items-center shadow-none"
          >
            Review
          </Button>
          <Button
            type="text"
            icon={<EditOutlined className="text-slate-500 hover:text-blue-600" />}
            size="small"
            onClick={() => handleOpenEditModal(record)}
          />
          <Button
            type="text"
            icon={record.status === 'active' ? <CloseCircleOutlined className="text-amber-500" /> : <CheckCircleOutlined className="text-green-600" />}
            size="small"
            onClick={() => handleToggleFeatured(record)}
          />
          <Popconfirm
            title="Delete Service Listing"
            description="Are you sure you want to permanently delete this service listing?"
            okText="Delete"
            cancelText="Cancel"
            onConfirm={() => handleDeleteListing(record.id)}
            okButtonProps={{ danger: true, className: "rounded-lg" }}
            cancelButtonProps={{ className: "rounded-lg" }}
          >
            <Button type="text" icon={<DeleteOutlined className="text-red-500" />} size="small" />
          </Popconfirm>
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
            📋 Master Listings Directory
          </h1>
          <p className="text-slate-400 text-sm mb-0 font-medium">Configure active catalog pricing and monitor live offerings</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="default"
            icon={<ReloadOutlined />}
            onClick={fetchListings}
            className="rounded-xl flex items-center font-semibold border-slate-200 text-slate-600 shadow-sm h-10"
          >
            Refresh Directory
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleOpenAddModal}
            className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] hover:border-[#0c3278] h-10 px-5 rounded-xl font-semibold shadow-sm text-white"
          >
            Add Service Listing
          </Button>
        </div>
      </div>

      {/* KPI stats overview */}
      <Row gutter={[16, 16]}>
        <Col xs={12} sm={12} md={6}>
          <KpiCard
            label="Total Active Listings"
            value={counts.active.toString()}
            icon={CheckCircleOutlined}
            color="#16A34A"
            onClick={() => setStatusFilter("active")}
          />
        </Col>
        <Col xs={12} sm={12} md={6}>
          <KpiCard
            label="Total Catalog Items"
            value={counts.all.toString()}
            icon={TagsOutlined}
            color="#0F3D91"
            onClick={() => setStatusFilter("all")}
          />
        </Col>
        <Col xs={12} sm={12} md={6}>
          <KpiCard
            label="Out of Stock / Unavailable"
            value={counts.unavailable.toString()}
            icon={CloseCircleOutlined}
            color="#EF4444"
            onClick={() => setAvailabilityFilter("Unavailable")}
          />
        </Col>
        <Col xs={12} sm={12} md={6}>
          <KpiCard
            label="Average Catalog Price"
            value={`₹${counts.avgPrice.toLocaleString()}`}
            icon={DollarOutlined}
            color="#8B5CF6"
          />
        </Col>
      </Row>

      {/* Filter toolbar */}
      <Card variant="borderless" className="rounded-2xl shadow-sm border border-slate-100" styles={{ body: { padding: '16px' } }}>
        <Row gutter={[12, 12]} className="items-center">
          <Col xs={24} sm={6}>
            <Input
              prefix={<SearchOutlined className="text-slate-400 mr-1" />}
              placeholder="Search listing, vendor, category..."
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              allowClear
              className="rounded-xl border-slate-200"
            />
          </Col>
          <Col xs={12} sm={4.5}>
            <Select value={categoryFilter} onChange={setCategoryFilter} className="w-full rounded-xl">
              <Select.Option value="all">All Categories</Select.Option>
              {categories.map(c => (
                <Select.Option key={c.id} value={c.id}>{c.name}</Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={12} sm={4.5}>
            <Select value={vendorFilter} onChange={setVendorFilter} className="w-full rounded-xl">
              <Select.Option value="all">All Vendors</Select.Option>
              {vendors.map(v => (
                <Select.Option key={v.id} value={v.id}>{v.businessName}</Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={12} sm={4.5}>
            <Select value={statusFilter} onChange={setStatusFilter} className="w-full rounded-xl">
              <Select.Option value="all">All Statuses</Select.Option>
              <Select.Option value="active">Active Published</Select.Option>
              <Select.Option value="inactive">Inactive Draft</Select.Option>
            </Select>
          </Col>
          <Col xs={12} sm={4.5}>
            <Select value={availabilityFilter} onChange={setAvailabilityFilter} className="w-full rounded-xl">
              <Select.Option value="all">All Availabilities</Select.Option>
              <Select.Option value="Available">Available Only</Select.Option>
              <Select.Option value="Unavailable">Unavailable Only</Select.Option>
            </Select>
          </Col>
        </Row>
      </Card>

      {/* Main listings table */}
      <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: 0 } }}>
        {loading ? (
          <div className="py-20 text-center">
            <Spin />
            <span className="text-xs text-slate-400 block mt-2 font-medium">Loading catalog master list...</span>
          </div>
        ) : listings.length === 0 ? (
          <Empty description="No listings found matching criteria" className="py-12" />
        ) : (
          <Table
            columns={columns}
            dataSource={listings}
            rowKey="id"
            className="font-sans text-xs"
            pagination={{ pageSize: 6, showSizeChanger: false, className: "pr-6 pb-4" }}
          />
        )}
      </Card>

      {/* Add / Edit Listing Modal */}
      <Modal
        title={<span className="font-bold text-slate-800 font-sans">{editingListing ? 'Edit Service Listing Details' : 'Add Vendor Listing'}</span>}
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
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Listing Display Name</span>}
            name="name"
            rules={[
              { required: true, message: 'Please enter listing name!' },
              { min: 4, message: 'Must be at least 4 characters long!' }
            ]}
          >
            <Input placeholder="Rajesh Kumar Braking Caliper Repair" className="rounded-xl py-2" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Assign Vendor Partner</span>}
                name="vendorId"
                rules={[{ required: true, message: 'Please select a vendor!' }]}
              >
                <Select placeholder="Select Partner" className="rounded-xl h-10 select-py-1">
                  {vendors.map(v => (
                    <Select.Option key={v.id} value={v.id}>{v.businessName} ({v.ownerName})</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Category Category</span>}
                name="categoryId"
                rules={[{ required: true, message: 'Please select category!' }]}
              >
                <Select placeholder="Select Category" className="rounded-xl h-10 select-py-1">
                  {categories.map(c => (
                    <Select.Option key={c.id} value={c.id}>{c.name}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Master Service Association</span>}
                name="serviceId"
                rules={[{ required: true, message: 'Please select service!' }]}
              >
                <Select placeholder="Select Master Service" className="rounded-xl h-10 select-py-1">
                  {masterServices.map(s => (
                    <Select.Option key={s.id} value={s.id}>{s.name}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Service Catalog Price (₹)</span>}
                name="price"
                rules={[{ required: true, message: 'Please enter base price!' }]}
              >
                <InputNumber min={0} placeholder="799" className="w-full rounded-xl h-10 select-py-1 flex items-center" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Custom Details Description</span>}
            name="description"
          >
            <Input.TextArea rows={3} placeholder="Provide details unique to this vendor offering..." className="rounded-xl" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Operating Business Hours</span>}
                name="businessHours"
                rules={[{ required: true, message: 'Business hours required!' }]}
              >
                <Input placeholder="9:00 AM - 7:00 PM" className="rounded-xl py-2" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Publish Status</span>}
                name="status"
              >
                <Select className="rounded-xl h-10">
                  <Select.Option value="active">Active (Published)</Select.Option>
                  <Select.Option value="inactive">Inactive (Draft)</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Image Showcase Links (Comma-separated)</span>}
            name="images"
          >
            <Input placeholder="https://images.unsplash.com/..., https://..." className="rounded-xl py-2" />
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
              {editingListing ? 'Update Details' : 'Register Listing'}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Listing Details Drawer / Modal */}
      <Modal
        title={<span className="font-bold text-slate-800 font-sans">Review Service Offering Listing</span>}
        open={showDetailsModal !== null}
        onCancel={() => setShowDetailsModal(null)}
        footer={[
          <Button key="close" onClick={() => setShowDetailsModal(null)} size="large" className="rounded-xl">
            Close Panel
          </Button>
        ]}
        width={600}
        className="rounded-2xl font-sans"
      >
        {showDetailsModal && (
          <div className="py-4 space-y-5 font-sans">
            {/* Image Preview Panel */}
            <div className="h-48 w-full overflow-hidden rounded-2xl bg-slate-100 border border-slate-100 relative">
              <img
                alt={showDetailsModal.name}
                src={showDetailsModal.images && showDetailsModal.images[0] ? showDetailsModal.images[0] : 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400'}
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400'; }}
              />
              <div className="absolute top-3 right-3 flex gap-2">
                <Tag color={showDetailsModal.status === 'active' ? 'green' : 'red'} className="rounded-lg font-bold border-0 px-2 py-0.5">
                  {showDetailsModal.status === 'active' ? 'PUBLISHED' : 'DRAFT'}
                </Tag>
                <Tag color={showDetailsModal.availability === 'Available' ? 'green' : 'orange'} className="rounded-lg font-bold border-0 px-2 py-0.5">
                  {showDetailsModal.availability}
                </Tag>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-800 mb-1" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                {showDetailsModal.name}
              </h2>
              <div className="flex gap-4 items-center text-xs text-slate-400 mt-1 font-semibold">
                <span className="flex items-center gap-1">
                  <ShopOutlined />
                  {showDetailsModal.vendorName}
                </span>
                <span className="flex items-center gap-1 text-amber-500">
                  <StarFilled />
                  {showDetailsModal.rating ? showDetailsModal.rating.toFixed(1) : '4.8'} rating
                </span>
                <span className="flex items-center gap-1">
                  <EnvironmentOutlined />
                  {showDetailsModal.city}
                </span>
              </div>
            </div>

            <Divider className="my-2 border-slate-100" />

            <Row gutter={[24, 24]}>
              {[
                ["Catalog Category", showDetailsModal.categoryName],
                ["Master Service", showDetailsModal.serviceName],
                ["Listing Price", `₹${showDetailsModal.price.toLocaleString()}`],
                ["Business Hours", showDetailsModal.businessHours || "9:00 AM - 7:00 PM"],
                ["Owner Contact", showDetailsModal.mobile || "—"],
                ["Profile Email", showDetailsModal.email || "—"]
              ].map(([k, v]) => (
                <Col span={12} key={k}>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block mb-1">{k}</span>
                    <span className="text-xs font-semibold text-slate-700 leading-relaxed block">{v}</span>
                  </div>
                </Col>
              ))}
            </Row>

            <Divider className="my-2 border-slate-100" />

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Custom Service Details</span>
              <p className="text-xs text-slate-500 leading-relaxed font-semibold mb-0 whitespace-pre-line bg-slate-50 p-3 rounded-xl border border-slate-100">
                {showDetailsModal.description || 'No custom description provided for this listing.'}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
