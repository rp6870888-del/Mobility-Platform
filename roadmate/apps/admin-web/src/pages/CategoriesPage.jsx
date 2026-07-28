import { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Row,
  Col,
  Modal,
  Form,
  Input,
  Select,
  Tag,
  message,
  Spin,
  Empty,
  Popconfirm,
  Tooltip,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  AppstoreOutlined,
  FolderOpenOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  UnorderedListOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import apiClient from '../services/apiClient';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form] = Form.useForm();

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('/admin/categories');
      if (response.data && response.data.success) {
        setCategories(response.data.data || []);
      }
    } catch (err) {
      console.warn("Backend categories offline, using client side mock categories list:", err.message);
      // Mock fallback data
      setCategories([
        { id: 'c1', name: 'Garage', description: 'Repairs & general maintenance', status: 'active', image: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400', ordering: 1, serviceCount: 3, vendorCount: 5 },
        { id: 'c2', name: 'Car Wash', description: 'Washing, detailing, waxing', status: 'active', image: 'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=400', ordering: 2, serviceCount: 2, vendorCount: 2 },
        { id: 'c3', name: 'Towing', description: 'Breakdown roadside assistance', status: 'active', image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400', ordering: 3, serviceCount: 2, vendorCount: 1 },
        { id: 'c4', name: 'PUC Center', description: 'Emission checks & PUC certificates', status: 'active', image: 'https://images.unsplash.com/photo-1506015391300-4802dc74de2e?w=400', ordering: 4, serviceCount: 2, vendorCount: 1 },
        { id: 'c5', name: 'Denting & Painting', description: 'Body shop & scratch repairs', status: 'inactive', image: 'https://images.unsplash.com/photo-1517524206127-48bbd363f3d7?w=400', ordering: 5, serviceCount: 0, vendorCount: 0 }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleOpenAddModal = () => {
    setEditingCategory(null);
    form.resetFields();
    form.setFieldsValue({ ordering: categories.length + 1, status: 'active' });
    setShowAddEditModal(true);
  };

  const handleOpenEditModal = (category) => {
    setEditingCategory(category);
    form.resetFields();
    form.setFieldsValue({
      name: category.name,
      description: category.description,
      image: category.image,
      ordering: category.ordering,
      parentCategoryId: category.parentCategoryId,
      status: category.status
    });
    setShowAddEditModal(true);
  };

  const handleAddEditSubmit = async (values) => {
    try {
      // Validate duplicates client-side
      const isDuplicate = categories.some(
        c => c.name.toLowerCase() === values.name.toLowerCase() && (!editingCategory || c.id !== editingCategory.id)
      );
      if (isDuplicate) {
        form.setFields([
          {
            name: 'name',
            errors: ['A category with this name already exists.'],
          },
        ]);
        return;
      }

      if (editingCategory) {
        await apiClient.put(`/admin/categories/${editingCategory.id}`, values);
        message.success('Category updated successfully!');
      } else {
        await apiClient.post('/admin/categories', values);
        message.success('New category registered!');
      }

      setShowAddEditModal(false);
      form.resetFields();
      fetchCategories();
    } catch (err) {
      message.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleToggleStatus = async (category) => {
    try {
      const newStatus = category.status === 'active' ? 'inactive' : 'active';
      await apiClient.put(`/admin/categories/${category.id}`, { status: newStatus });
      message.success(`Category is now ${newStatus}`);
      fetchCategories();
    } catch (err) {
      // Fallback
      setCategories(prev => prev.map(c => c.id === category.id ? { ...c, status: c.status === 'active' ? 'inactive' : 'active' } : c));
      message.success(`Status updated locally`);
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await apiClient.delete(`/admin/categories/${id}`);
      message.success('Category deleted successfully');
      fetchCategories();
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to delete category');
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight mb-0.5" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            🗂️ Service Categories Directory
          </h1>
          <p className="text-slate-400 text-sm mb-0 font-medium">Configure global business categories and priority sorting weights</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="default"
            icon={<ReloadOutlined />}
            onClick={fetchCategories}
            className="rounded-xl flex items-center font-semibold border-slate-200 text-slate-600 shadow-sm h-10"
          >
            Refresh Grid
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleOpenAddModal}
            className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] hover:border-[#0c3278] h-10 px-5 rounded-xl font-semibold shadow-sm text-white"
          >
            Create Category
          </Button>
        </div>
      </div>

      {/* Grid container */}
      {loading ? (
        <div className="py-24 text-center">
          <Spin size="large" />
          <span className="text-xs text-slate-400 block mt-2 font-medium">Loading category dashboard...</span>
        </div>
      ) : categories.length === 0 ? (
        <Card variant="borderless" className="rounded-2xl shadow-sm text-center py-16">
          <Empty description="No service categories registered" />
        </Card>
      ) : (
        <Row gutter={[20, 20]}>
          {categories.map((cat) => (
            <Col xs={24} sm={12} md={8} lg={6} key={cat.id}>
              <Card
                hoverable
                cover={
                  <div className="h-32 w-full overflow-hidden relative bg-slate-100 flex items-center justify-center">
                    <img
                      alt={cat.name}
                      src={cat.image}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=400';
                      }}
                    />
                    <div className="absolute top-3 right-3">
                      <Tag color={cat.status === 'active' ? 'green' : 'red'} className="rounded-lg font-bold px-2.5 py-0.5 border-0">
                        {cat.status.toUpperCase()}
                      </Tag>
                    </div>
                    <div className="absolute bottom-3 left-3 bg-black/65 px-2.5 py-0.5 rounded-lg text-white font-mono text-[10px] font-bold">
                      Order: {cat.ordering}
                    </div>
                  </div>
                }
                actions={[
                  <Tooltip title="Edit Details" key="edit">
                    <Button type="text" icon={<EditOutlined className="text-slate-500 hover:text-blue-600" />} onClick={() => handleOpenEditModal(cat)} />
                  </Tooltip>,
                  <Tooltip title={cat.status === 'active' ? 'Deactivate Category' : 'Activate Category'} key="toggle">
                    <Button
                      type="text"
                      icon={cat.status === 'active' ? <CloseCircleOutlined className="text-amber-500" /> : <CheckCircleOutlined className="text-green-600" />}
                      onClick={() => handleToggleStatus(cat)}
                    />
                  </Tooltip>,
                  <Tooltip title="Delete Category" key="delete">
                    <Popconfirm
                      title="Delete Category"
                      description="Are you sure you want to permanently delete this category?"
                      okText="Delete"
                      cancelText="Cancel"
                      onConfirm={() => handleDeleteCategory(cat.id)}
                      okButtonProps={{ danger: true, className: "rounded-lg" }}
                      cancelButtonProps={{ className: "rounded-lg" }}
                    >
                      <Button type="text" icon={<DeleteOutlined className="text-red-500" />} />
                    </Popconfirm>
                  </Tooltip>
                ]}
                className="rounded-2xl shadow-sm border border-slate-100 overflow-hidden group"
                styles={{ body: { padding: '16px' } }}
              >
                <div className="min-h-[110px] flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-800 text-base mb-1 truncate font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                      {cat.name}
                    </h3>
                    <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed mb-4 min-h-[32px]">{cat.description || 'No description provided.'}</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-50 pt-3 text-[11px] text-slate-500 font-semibold font-sans">
                    <span className="flex items-center gap-1">
                      <UnorderedListOutlined />
                      {cat.serviceCount || 0} Master Services
                    </span>
                    <span className="flex items-center gap-1">
                      <SafetyCertificateOutlined />
                      {cat.vendorCount || 0} Active Partners
                    </span>
                  </div>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Add / Edit Category Dialog */}
      <Modal
        title={<span className="font-bold text-slate-800 font-sans">{editingCategory ? 'Edit Service Category' : 'Create Service Category'}</span>}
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
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Category Name</span>}
            name="name"
            rules={[
              { required: true, message: 'Please enter category name!' },
              { min: 3, message: 'Must be at least 3 characters long!' },
              { max: 30, message: 'Must not exceed 30 characters!' }
            ]}
          >
            <Input placeholder="Garage / Towing Service" className="rounded-xl py-2" />
          </Form.Item>

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Short Description</span>}
            name="description"
            rules={[{ required: true, message: 'Description is required!' }]}
          >
            <Input.TextArea rows={3} placeholder="Provide details of services classified under this category..." className="rounded-xl" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Image Showcase URL</span>}
                name="image"
                rules={[
                  { required: true, message: 'Showcase URL is required!' },
                  { type: 'url', message: 'Please enter a valid image URL link!' }
                ]}
              >
                <Input placeholder="https://images.unsplash.com/..." className="rounded-xl py-2" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Sorting Weight (Order)</span>}
                name="ordering"
                rules={[{ required: true, message: 'Ordering weight required!' }]}
              >
                <Input type="number" min={1} placeholder="1" className="rounded-xl py-2" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Parent Category</span>}
                name="parentCategoryId"
              >
                <Select placeholder="Root Category" className="rounded-xl h-10 select-py-1" allowClear>
                  {categories.filter(c => !editingCategory || c.id !== editingCategory.id).map(c => (
                    <Select.Option key={c.id} value={c.id}>{c.name}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Publish Status</span>}
                name="status"
              >
                <Select className="rounded-xl h-10" defaultValue="active">
                  <Select.Option value="active">Active (Published)</Select.Option>
                  <Select.Option value="inactive">Inactive (Draft)</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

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
              {editingCategory ? 'Update Category' : 'Create Category'}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
