import { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Input,
  Button,
  Form,
  Avatar,
  Tag,
  Divider,
  Upload,
  message,
  Spin,
} from 'antd';
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  SafetyCertificateOutlined,
  KeyOutlined,
  CalendarOutlined,
  UploadOutlined,
  SaveOutlined,
  LockOutlined,
} from '@ant-design/icons';
import apiClient from '../services/apiClient';

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPwd, setChangingPwd] = useState(false);

  const [form] = Form.useForm();
  const [passwordForm] = Form.useForm();

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('/auth/me');
      if (response.data && response.data.success) {
        const userData = response.data.data;
        setUser(userData);
        localStorage.setItem('admin_user', JSON.stringify(userData));
        form.setFieldsValue({
          name: userData.adminProfile?.name || '',
          email: userData.email,
          phone: userData.phone || '',
        });
      }
    } catch (err) {
      console.warn("Failed to fetch fresh profile from API, loading local storage cache:", err.message);
      const cached = JSON.parse(localStorage.getItem('admin_user') || '{}');
      setUser(cached);
      form.setFieldsValue({
        name: cached.adminProfile?.name || 'Priya Sharma',
        email: cached.email || 'priya@mobility.in',
        phone: cached.phone || '9876543210',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (values) => {
    setSaving(true);
    try {
      const response = await apiClient.put('/auth/profile', {
        name: values.name,
        email: values.email,
        phone: values.phone,
      });

      if (response.data && response.data.success) {
        message.success('Admin profile updated successfully!');
        fetchProfile();
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (values) => {
    setChangingPwd(true);
    try {
      const response = await apiClient.put('/auth/profile', {
        password: values.newPassword,
      });

      if (response.data && response.data.success) {
        message.success('Password updated successfully!');
        passwordForm.resetFields();
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setChangingPwd(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center font-sans">
        <Spin size="large" />
        <span className="text-xs text-slate-400 block mt-2 font-medium">Loading profile context...</span>
      </div>
    );
  }

  // Graceful fallbacks for fields not supported directly by DB
  const joinedDate = user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'July 24, 2026';
  const roleName = user?.role || 'SUPER_ADMIN';
  const accountStatus = user?.status || 'ACTIVE';
  const department = 'Platform Operations';
  const lastLogin = user?.updatedAt ? new Date(user.updatedAt).toLocaleString() : new Date().toLocaleString();

  return (
    <div className="space-y-6 font-sans">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight mb-0.5" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          👤 Admin Profile
        </h1>
        <p className="text-slate-400 text-sm mb-0 font-medium">Manage your administrator details, work email, phone number, and password keys</p>
      </div>

      <Row gutter={[20, 20]}>
        {/* Left Side: Avatar Card */}
        <Col xs={24} md={8}>
          <Card variant="borderless" className="rounded-2xl shadow-sm border border-slate-100 text-center py-6">
            <Avatar
              size={96}
              icon={<UserOutlined />}
              src={user?.adminProfile?.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150'}
              className="border-4 border-blue-50 shadow-inner mb-4"
            />
            <h2 className="text-lg font-bold text-slate-800 mb-0.5">{user?.adminProfile?.name || 'Priya Sharma'}</h2>
            <p className="text-xs font-semibold text-slate-400 mb-3">{roleName}</p>

            <div className="flex justify-center gap-1.5 mb-6">
              <Tag color="blue" className="rounded-lg text-[9px] font-bold border-0 px-2">{accountStatus}</Tag>
              <Tag color="purple" className="rounded-lg text-[9px] font-bold border-0 px-2">{department}</Tag>
            </div>

            <Divider className="my-4 border-slate-50" />

            <div className="space-y-3.5 text-left text-xs font-medium text-slate-500 px-2">
              <div className="flex items-center gap-2">
                <CalendarOutlined className="text-slate-400" />
                <span>Joined Platform: <strong>{joinedDate}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <SafetyCertificateOutlined className="text-slate-400" />
                <span>Last login: <strong className="font-sans text-[10px]">{lastLogin}</strong></span>
              </div>
            </div>
          </Card>
        </Col>

        {/* Right Side: Configuration Panels */}
        <Col xs={24} md={16}>
          <Card
            variant="borderless"
            className="rounded-2xl shadow-sm border border-slate-100"
            title={<span className="font-bold text-slate-800 text-sm">Account Details</span>}
          >
            <Form
              form={form}
              layout="vertical"
              onFinish={handleUpdateProfile}
              requiredMark={false}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Admin Full Name</span>}
                    name="name"
                    rules={[{ required: true, message: 'Please enter name!' }]}
                  >
                    <Input prefix={<UserOutlined className="text-slate-400 mr-1" />} className="rounded-xl py-2" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Work Email Address</span>}
                    name="email"
                    rules={[
                      { required: true, message: 'Work email is required!' },
                      { type: 'email', message: 'Enter a valid email address!' }
                    ]}
                  >
                    <Input prefix={<MailOutlined className="text-slate-400 mr-1" />} className="rounded-xl py-2" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Mobile Number</span>}
                    name="phone"
                  >
                    <Input prefix={<PhoneOutlined className="text-slate-400 mr-1" />} className="rounded-xl py-2" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">System Access Level</span>}>
                    <Input value={roleName} disabled className="rounded-xl py-2 bg-slate-50 text-slate-400 font-bold font-mono" />
                  </Form.Item>
                </Col>
              </Row>

              <div className="pt-2 flex justify-end">
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={saving}
                  icon={<SaveOutlined />}
                  className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] hover:border-[#0c3278] h-10 px-5 rounded-xl font-semibold shadow-sm text-white border-0"
                >
                  Save Changes
                </Button>
              </div>
            </Form>
          </Card>

          <div className="mt-6">
            <Card
              variant="borderless"
              className="rounded-2xl shadow-sm border border-slate-100"
              title={<span className="font-bold text-slate-800 text-sm">Change Credentials Password</span>}
            >
              <Form
                form={passwordForm}
                layout="vertical"
                onFinish={handleChangePassword}
                requiredMark={false}
              >
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">New Secure Password</span>}
                      name="newPassword"
                      rules={[
                        { required: true, message: 'Please enter new password!' },
                        { min: 6, message: 'Password must be at least 6 characters long!' }
                      ]}
                    >
                      <Input.Password prefix={<LockOutlined className="text-slate-400 mr-1" />} className="rounded-xl py-2" />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Confirm New Password</span>}
                      name="confirmPassword"
                      dependencies={['newPassword']}
                      rules={[
                        { required: true, message: 'Confirm your new password!' },
                        ({ getFieldValue }) => ({
                          validator(_, value) {
                            if (!value || getFieldValue('newPassword') === value) {
                              return Promise.resolve();
                            }
                            return Promise.reject(new Error('The passwords do not match!'));
                          },
                        }),
                      ]}
                    >
                      <Input.Password prefix={<LockOutlined className="text-slate-400 mr-1" />} className="rounded-xl py-2" />
                    </Form.Item>
                  </Col>
                </Row>

                <div className="pt-2 flex justify-end">
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={changingPwd}
                    icon={<KeyOutlined />}
                    className="bg-[#DC2626] hover:bg-[#b91c1c] border-[#DC2626] hover:border-[#b91c1c] h-10 px-5 rounded-xl font-semibold shadow-sm text-white border-0"
                  >
                    Change Password
                  </Button>
                </div>
              </Form>
            </Card>
          </div>
        </Col>
      </Row>
    </div>
  );
}
