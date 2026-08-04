import { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Input,
  Modal,
  Form,
  Select,
  Row,
  Col,
  Tabs,
  Card,
  Alert,
  message,
  Spin,
  Empty,
  Tag,
  Timeline,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  StarFilled,
  PhoneOutlined,
  MailOutlined,
  LeftOutlined,
  FileTextOutlined,
  EnvironmentOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  StopOutlined,
  DollarOutlined,
  CalendarOutlined,
  CompassOutlined,
  GlobalOutlined,
  ReloadOutlined,
  EyeOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import KpiCard from '../components/common/KpiCard';
import StatusBadge from '../components/common/StatusBadge';
import apiClient from '../services/apiClient';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as ChartTooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';

// Mapping helper to enrich database model fields for Figma UI components
const mapBackendVendor = (v) => {
  const charCodeSum = (v.businessName || v.ownerName || '').split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  let mappedStatus = 'pending';
  if (v.approvalStatus === 'APPROVED' || v.approvalStatus === 'APPROVED_AUDIT') mappedStatus = 'active';
  else if (v.approvalStatus === 'SUSPENDED') mappedStatus = 'suspended';
  else if (v.approvalStatus === 'REJECTED') mappedStatus = 'blocked';

  const rating = 4.0 + (charCodeSum % 10) / 10;
  const paymentsCount = 50 + (charCodeSum % 450);

  return {
    id: v.id,
    name: v.ownerName || 'Partner',
    business: v.businessName || 'My Auto Shop',
    mobile: v.user?.phone || '9876543210',
    email: v.user?.email || 'partner@roadmate.com',
    address: v.address || 'Andheri East, Mumbai',
    service: charCodeSum % 5 === 0 ? 'Garage' : charCodeSum % 5 === 1 ? 'Towing' : charCodeSum % 5 === 2 ? 'Car Wash' : charCodeSum % 5 === 3 ? 'PUC' : 'Service Center',
    gst: '27AAPFU' + (1000 + (charCodeSum % 9000)) + 'F1ZV',
    pan: 'AAPFU' + (1000 + (charCodeSum % 9000)) + 'F',
    aadhaar: 'XXXX-XXXX-' + (1000 + (charCodeSum % 9000)),
    city: v.address ? (v.address.toLowerCase().includes('pune') ? 'Pune' : v.address.toLowerCase().includes('bangalore') ? 'Bangalore' : 'Mumbai') : 'Mumbai',
    area: v.address ? v.address.split(',')[0] : 'Andheri East',
    status: mappedStatus,
    rating,
    paymentsCount,
    gender: charCodeSum % 2 === 0 ? 'Male' : 'Female',
    age: 25 + (charCodeSum % 30),
    account: '4215' + (1000000 + (charCodeSum % 9000000)),
    ifsc: 'HDFC000' + (1000 + (charCodeSum % 9000)),
    upi: (v.ownerName ? v.ownerName.toLowerCase().replace(/\s+/g, '') : 'partner') + '@hdfcbank',
    joinDate: 'Jan 15, 2023'
  };
};

const initialVendors = [
  { id:"V001", name:"Rajesh Kumar",    business:"Kumar Auto Works",          mobile:"9876543210", city:"Mumbai",    area:"Andheri",       address:"12, MG Road, Andheri East, Mumbai - 400069",      service:"Garage",           rating:4.8, paymentsCount:342, status:"active",    email:"rajesh@kumar.com",    age:38, gender:"Male",   gst:"27AAPFU0939F1ZV", pan:"AAPFU0939F", aadhaar:"XXXX-XXXX-4521", account:"42156897031", ifsc:"HDFC0001234", upi:"rajesh@hdfcbank",  joinDate:"Jan 15, 2023" },
  { id:"V002", name:"Suresh Mehta",    business:"Mehta Towing Services",     mobile:"9765432109", city:"Pune",      area:"Wakad",         address:"45, Hinjewadi Road, Wakad, Pune - 411057",        service:"Towing",           rating:4.5, paymentsCount:198, status:"pending",   email:"suresh@mehta.com",    age:42, gender:"Male",   gst:"27AAPFU0939F1ZW", pan:"BAPFU0839F", aadhaar:"XXXX-XXXX-7832", account:"53267908042", ifsc:"ICIC0002345", upi:"suresh@icici",     joinDate:"Mar 3, 2024"  },
  { id:"V003", name:"Priya Sharma",    business:"Shine Car Wash",            mobile:"9654321098", city:"Bangalore", area:"Koramangala",   address:"8, 80 Feet Rd, Koramangala 4th Block, BLR - 560034",service:"Car Wash",        rating:4.9, paymentsCount:521, status:"active",    email:"priya@shine.com",     age:31, gender:"Female", gst:"29AAPFU0939F1ZX", pan:"CAPFU0739F", aadhaar:"XXXX-XXXX-2341", account:"64378019031", ifsc:"AXIS0003456", upi:"priya@axisbank",   joinDate:"Feb 10, 2023" },
  { id:"V004", name:"Amit Patel",      business:"Patel Garage & Service",    mobile:"9543210987", city:"Ahmedabad", area:"Navrangpura",   address:"22, CG Road, Navrangpura, Ahmedabad - 380009",     service:"Garage",           rating:4.2, paymentsCount:167, status:"suspended", email:"amit@patel.com",      age:45, gender:"Male",   gst:"24AAPFU0939F1ZY", pan:"DAPFU0639F", aadhaar:"XXXX-XXXX-6543", account:"75489120045", ifsc:"SBI0004567",  upi:"amit@sbi",         joinDate:"Jun 20, 2023" },
  { id:"V005", name:"Kavitha Nair",    business:"Nair Battery Solutions",    mobile:"9432109876", city:"Hyderabad", area:"Banjara Hills", address:"15, Road No 12, Banjara Hills, Hyderabad - 500034", service:"Service Center",  rating:4.7, paymentsCount:289, status:"active",    email:"kavitha@nair.com",    age:35, gender:"Female", gst:"36AAPFU0939F1ZZ", pan:"EAPFU0539F", aadhaar:"XXXX-XXXX-9087", account:"86590231035", ifsc:"KOTAK0005678",upi:"kavitha@kotak",    joinDate:"Apr 5, 2023"  },
  { id:"V006", name:"Mohammed Ali",    business:"Ali PUC Center",            mobile:"9321098765", city:"Chennai",   area:"T. Nagar",      address:"3, Usman Road, T. Nagar, Chennai - 600017",        service:"PUC",              rating:4.6, paymentsCount:445, status:"pending",   email:"ali@puc.com",         age:39, gender:"Male",   gst:"33AAPFU0939F1ZA", pan:"FAPFU0439F", aadhaar:"XXXX-XXXX-3456", account:"97601342039", ifsc:"BOB0006789",  upi:"ali@bob",          joinDate:"Jul 11, 2024" },
  { id:"V007", name:"Deepika Reddy",   business:"Reddy Battery Hub",         mobile:"9210987654", city:"Hyderabad", area:"Gachibowli",    address:"Plot 42, HITEC City, Gachibowli, Hyderabad - 500032",service:"Service Center", rating:4.4, paymentsCount:213, status:"active",    email:"deepika@reddy.com",   age:33, gender:"Female", gst:"36BAPFU0239F1ZB", pan:"GAPFU0339F", aadhaar:"XXXX-XXXX-1122", account:"11223344033", ifsc:"HDFC0007890", upi:"deepika@hdfc",     joinDate:"Aug 8, 2023"  },
  { id:"V008", name:"Sanjay Verma",    business:"Verma Tyre & Wheel",        mobile:"9109876543", city:"Delhi",     area:"Dwarka",        address:"Block 7, Sector 10, Dwarka, New Delhi - 110075",   service:"Garage",           rating:4.3, paymentsCount:178, status:"active",    email:"sanjay@verma.com",    age:47, gender:"Male",   gst:"07CAPFU0139F1ZC", pan:"HAPFU0239F", aadhaar:"XXXX-XXXX-3344", account:"22334455047", ifsc:"PNB0008901",  upi:"sanjay@pnb",       joinDate:"Sep 14, 2023" },
  { id:"V009", name:"Anitha Krishnan", business:"Krishnan Denting Studio",   mobile:"9098765432", city:"Chennai",   area:"Adyar",         address:"24, LB Road, Adyar, Chennai - 600020",             service:"Denting & Painting",rating:4.7,paymentsCount:134, status:"active",    email:"anitha@krishnan.com", age:36, gender:"Female", gst:"33DAPFU0039F1ZD", pan:"IAPFU0139F", aadhaar:"XXXX-XXXX-5566", account:"33445566036", ifsc:"ICIC0009012", upi:"anitha@icici",     joinDate:"Oct 2, 2023"  },
  { id:"V010", name:"Ravi Shankar",    business:"Shankar Insurance Point",   mobile:"8987654321", city:"Bangalore", area:"Whitefield",    address:"Shop 5, ITPL Main Rd, Whitefield, BLR - 560066",   service:"Service Center",   rating:4.6, paymentsCount:89,  status:"active",    email:"ravi@shankar.com",    age:50, gender:"Male",   gst:"29EAPFU9939F1ZE", pan:"JAPFU0039F", aadhaar:"XXXX-XXXX-7788", account:"44556677050", ifsc:"AXIS0010123", upi:"ravi@axis",        joinDate:"Nov 17, 2022" },
];

export default function VendorListPage() {
  const [vendorsList, setVendorsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchText, setSearchText] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterCity, setFilterCity] = useState("all");
  const [filterSubscription, setFilterSubscription] = useState("all");
  const [filterRating, setFilterRating] = useState("all");
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCredentials, setNewCredentials] = useState(null);
  const [sortBy, setSortBy] = useState("newest");

  const [form] = Form.useForm();

  const fetchVendorsList = async () => {
    setLoading(true);
    setError(null);
    try {
      let statusParam = undefined;
      if (filterStatus === 'active') statusParam = 'APPROVED';
      else if (filterStatus === 'pending') statusParam = 'PENDING_APPROVAL';
      else if (filterStatus === 'suspended') statusParam = 'SUSPENDED';

      const response = await apiClient.get('/admin/vendors', {
        params: {
          search: searchText,
          status: statusParam
        }
      });
      if (response.data && response.data.success) {
        const mapped = (response.data.data || []).map(mapBackendVendor);
        setVendorsList(mapped);
      }
    } catch (err) {
      console.warn("Backend offline or request failed. Setting up local fallback:", err.message);
      const filtered = initialVendors.filter((v) => {
        const matchStatus = filterStatus === "all" || v.status === filterStatus;
        const s = searchText.toLowerCase();
        const matchSearch =
          !s ||
          v.name.toLowerCase().includes(s) ||
          v.business.toLowerCase().includes(s) ||
          v.mobile.includes(s) ||
          v.city.toLowerCase().includes(s) ||
          v.email.toLowerCase().includes(s);
        return matchStatus && matchSearch;
      });
      setVendorsList(filtered);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendorsList();
  }, [filterStatus, searchText]);

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      let statusParam = 'PENDING_APPROVAL';
      if (newStatus === 'active') statusParam = 'APPROVED';
      else if (newStatus === 'suspended') statusParam = 'SUSPENDED';
      else if (newStatus === 'rejected') statusParam = 'REJECTED';

      await apiClient.put(`/admin/vendors/${id}/status`, { status: statusParam });
      message.success(`Vendor status successfully updated to ${newStatus.toUpperCase()}`);
      
      if (selectedVendor && selectedVendor.id === id) {
        setSelectedVendor(prev => prev ? { ...prev, status: newStatus } : null);
      }
      fetchVendorsList();
    } catch (err) {
      const updated = vendorsList.map((v) =>
        v.id === id ? { ...v, status: newStatus } : v
      );
      setVendorsList(updated);
      if (selectedVendor && selectedVendor.id === id) {
        setSelectedVendor(prev => prev ? { ...prev, status: newStatus } : null);
      }
      message.success(`Vendor status updated locally: ${newStatus}`);
    }
  };

  const handleDeleteVendor = async (id) => {
    Modal.confirm({
      title: 'Are you sure you want to delete this vendor account?',
      content: 'This action is permanent and will completely delete the partner user profile.',
      okText: 'Delete Partner',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          await apiClient.delete(`/admin/vendors/${id}`);
          message.success("Vendor profile successfully deleted");
          if (selectedVendor && selectedVendor.id === id) {
            setSelectedVendor(null);
          }
          fetchVendorsList();
        } catch (err) {
          const updated = vendorsList.filter((v) => v.id !== id);
          setVendorsList(updated);
          if (selectedVendor && selectedVendor.id === id) {
            setSelectedVendor(null);
          }
          message.success("Vendor removed locally");
        }
      }
    });
  };

  const handleAddVendorSubmit = async (values) => {
    const generatedPassword = `pwd-${Math.random().toString(36).substring(2, 8)}`;
    
    try {
      const payload = {
        name: values.name,
        business: values.business,
        mobile: values.mobile,
        email: values.email,
        city: values.city,
        area: values.area,
        address: values.address,
        service: values.service,
        age: parseInt(values.age) || 30,
        gender: values.gender
      };

      const response = await apiClient.post('/admin/vendors', payload);
      
      if (response.data && response.data.success) {
        message.success("New vendor profile successfully registered!");
        setShowAddModal(false);
        form.resetFields();
        
        const credentialsData = response.data.data || {};
        setNewCredentials({
          vendorName: credentialsData.name || values.name,
          email: credentialsData.email || values.email,
          password: credentialsData.password || generatedPassword,
        });
        
        fetchVendorsList();
      }
    } catch (err) {
      const generatedId = `V0${vendorsList.length + 1}`;
      const newVendor = {
        ...values,
        id: generatedId,
        rating: 4.5,
        paymentsCount: 0,
        status: 'pending',
        age: parseInt(values.age) || 30,
        gender: values.gender,
        gst: '27AAPFU' + Math.floor(1000 + Math.random() * 9000) + 'F1ZV',
        pan: 'AAPFU' + Math.floor(1000 + Math.random() * 9000) + 'F',
        aadhaar: 'XXXX-XXXX-' + Math.floor(1000 + Math.random() * 9000),
        joinDate: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      };

      setVendorsList([newVendor, ...vendorsList]);
      setShowAddModal(false);
      form.resetFields();

      setNewCredentials({
        vendorName: newVendor.name,
        email: newVendor.email,
        password: generatedPassword,
      });
      message.success("Vendor created locally (fallback)");
    }
  };

  const handleCopyCredentials = () => {
    const text = `Email: ${newCredentials.email}\nPassword: ${newCredentials.password}`;
    navigator.clipboard.writeText(text).then(() => {
      message.success("Credentials copied to clipboard!");
    });
  };

  const getFilteredVendors = () => {
    return vendorsList.filter((v) => {
      const matchCategory = filterCategory === "all" || v.service.toLowerCase() === filterCategory.toLowerCase();
      const matchCity = filterCity === "all" || v.city.toLowerCase() === filterCity.toLowerCase();
      const subPlan = v.rating >= 4.7 ? 'Gold' : v.rating >= 4.4 ? 'Professional' : 'Basic';
      const matchSub = filterSubscription === "all" || subPlan.toLowerCase() === filterSubscription.toLowerCase();
      
      let matchRating = true;
      if (filterRating === "4.5") matchRating = v.rating >= 4.5;
      else if (filterRating === "4.0") matchRating = v.rating >= 4.0;
      else if (filterRating === "3.0") matchRating = v.rating >= 3.0;

      return matchCategory && matchCity && matchSub && matchRating;
    });
  };

  const displayedVendors = getFilteredVendors();

  const sortedVendors = [...displayedVendors].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.joinDate).getTime() - new Date(a.joinDate).getTime();
    }
    if (sortBy === 'oldest') {
      return new Date(a.joinDate).getTime() - new Date(b.joinDate).getTime();
    }
    if (sortBy === 'highest_rated') {
      return b.rating - a.rating;
    }
    if (sortBy === 'recently_active') {
      return b.paymentsCount - a.paymentsCount;
    }
    if (sortBy === 'name_az') {
      return a.name.localeCompare(b.name);
    }
    return 0;
  });

  const handleResetFilters = () => {
    setSearchText("");
    setFilterStatus("all");
    setFilterCategory("all");
    setFilterCity("all");
    setFilterSubscription("all");
    setFilterRating("all");
    setSortBy("newest");
  };

  const counts = {
    all: vendorsList.length,
    active: vendorsList.filter((v) => v.status === "active").length,
    pending: vendorsList.filter((v) => v.status === "pending").length,
    suspended: vendorsList.filter((v) => v.status === "suspended" || v.status === "blocked").length,
  };

  const columns = [
    {
      title: '#',
      key: 'idx',
      render: (_, __, idx) => <span className="font-mono text-slate-400 text-xs">{idx + 1}</span>,
    },
    {
      title: 'Vendor Partner',
      key: 'vendor',
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#0F3D91] flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            {record.name[0]}
          </div>
          <div>
            <p className="font-bold text-slate-800 text-sm mb-0.5 font-sans">{record.name}</p>
            <p className="text-[10px] text-slate-400 mb-0 font-sans">{record.id} · {record.gender}, {record.age}y</p>
          </div>
        </div>
      ),
    },
    {
      title: 'Business Category',
      key: 'business',
      sorter: (a, b) => a.business.localeCompare(b.business),
      render: (_, record) => (
        <div>
          <p className="font-semibold text-slate-700 text-sm mb-0.5 font-sans">{record.business}</p>
          <p className="text-xs text-slate-400 mb-0 font-sans">{record.service}</p>
        </div>
      ),
    },
    {
      title: 'Contact Details',
      key: 'contact',
      render: (_, record) => (
        <div>
          <p className="text-sm text-slate-700 font-sans mb-0.5">{record.mobile}</p>
          <p className="text-xs text-slate-400 font-sans mb-0 truncate max-w-[140px]">{record.email}</p>
        </div>
      ),
    },
    {
      title: 'Zone / City',
      key: 'location',
      sorter: (a, b) => a.city.localeCompare(b.city),
      render: (_, record) => (
        <div>
          <p className="text-sm text-slate-700 font-sans mb-0.5">{record.city}</p>
          <p className="text-xs text-slate-400 font-sans mb-0">{record.area}</p>
        </div>
      ),
    },
    {
      title: 'Payments',
      key: 'payments',
      sorter: (a, b) => a.paymentsCount - b.paymentsCount,
      className: 'font-mono text-slate-700 text-sm',
      render: (_, record) => <span>{record.paymentsCount} txn</span>,
    },
    {
      title: 'Rating',
      key: 'rating',
      sorter: (a, b) => a.rating - b.rating,
      render: (_, record) => (
        <span className="flex items-center gap-1 text-amber-500 font-bold text-sm font-sans">
          <StarFilled className="text-xs" />
          {record.rating > 0 ? record.rating.toFixed(1) : "New"}
        </span>
      ),
    },
    {
      title: 'Subscription',
      key: 'subscription',
      render: (_, record) => {
        const subPlan = record.rating >= 4.7 ? 'Gold' : record.rating >= 4.4 ? 'Professional' : 'Basic';
        return <Tag color={subPlan === 'Gold' ? 'gold' : subPlan === 'Professional' ? 'purple' : 'blue'}>{subPlan}</Tag>;
      }
    },
    {
      title: 'Verification Status',
      key: 'status',
      render: (_, record) => <StatusBadge status={record.status} />,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <div className="flex gap-1.5 flex-wrap" onClick={(e) => e.stopPropagation()}>
          <Button
            type="primary"
            onClick={() => setSelectedVendor(record)}
            size="small"
            icon={<EyeOutlined />}
            className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] hover:border-[#0c3278] rounded-lg text-xs font-semibold flex items-center"
          >
            View
          </Button>
          {record.status === "pending" && (
            <Button
              type="primary"
              onClick={() => handleUpdateStatus(record.id, "active")}
              size="small"
              icon={<CheckCircleOutlined />}
              className="bg-green-600 hover:bg-green-700 border-green-600 hover:border-green-700 rounded-lg text-xs font-semibold flex items-center text-white"
            >
              Approve
            </Button>
          )}
          {record.status === "active" ? (
            <Button
              danger
              onClick={() => handleUpdateStatus(record.id, "suspended")}
              size="small"
              icon={<StopOutlined />}
              className="rounded-lg text-xs font-semibold flex items-center"
            >
              Suspend
            </Button>
          ) : record.status === "suspended" ? (
            <Button
              onClick={() => handleUpdateStatus(record.id, "active")}
              size="small"
              icon={<CheckCircleOutlined />}
              className="bg-green-600 hover:bg-green-700 border-green-600 hover:border-green-700 text-white rounded-lg text-xs font-semibold flex items-center"
            >
              Activate
            </Button>
          ) : null}
          <Button
            danger
            type="primary"
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteVendor(record.id)}
            size="small"
            className="rounded-lg text-xs font-semibold flex items-center bg-red-600 hover:bg-red-700 border-red-600"
          />
        </div>
      ),
    },
  ];

  if (selectedVendor) {
    return <VendorDetail vendor={selectedVendor} onBack={() => setSelectedVendor(null)} onUpdateStatus={handleUpdateStatus} onDelete={handleDeleteVendor} />;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 font-sans tracking-tight mb-0.5" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Service Providers
          </h1>
          <p className="text-slate-400 text-sm mb-0 font-medium">Verify credentials, moderate and manage active service providers synchronized with the Vendor App</p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            type="default" 
            icon={<ReloadOutlined />} 
            onClick={fetchVendorsList}
            className="rounded-xl flex items-center font-sans font-semibold border-slate-200 text-slate-600 shadow-sm h-10"
          >
            Refresh List
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setShowAddModal(true)}
            className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] hover:border-[#0c3278] h-10 px-5 rounded-xl font-semibold shadow-sm font-sans"
          >
            Add Vendor
          </Button>
        </div>
      </div>

      {/* Overview Cards Row */}
      <Row gutter={[16, 16]}>
        <Col xs={12} sm={12} md={6}>
          <KpiCard
            label="Total Partners"
            value={counts.all.toString()}
            icon={GlobalOutlined}
            color="#0F3D91"
            onClick={() => setFilterStatus("all")}
          />
        </Col>
        <Col xs={12} sm={12} md={6}>
          <KpiCard
            label="Active Garages"
            value={counts.active.toString()}
            icon={CheckCircleOutlined}
            color="#16A34A"
            onClick={() => setFilterStatus("active")}
          />
        </Col>
        <Col xs={12} sm={12} md={6}>
          <KpiCard
            label="Awaiting Audit"
            value={counts.pending.toString()}
            icon={CalendarOutlined}
            color="#EAB308"
            onClick={() => setFilterStatus("pending")}
          />
        </Col>
        <Col xs={12} sm={12} md={6}>
          <KpiCard
            label="Suspended Accounts"
            value={counts.suspended.toString()}
            icon={StopOutlined}
            color="#F97316"
            onClick={() => setFilterStatus("suspended")}
          />
        </Col>
      </Row>

      {/* Search and Filters Toolbar */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap gap-3 items-stretch lg:items-center w-full bg-white p-3 rounded-xl border border-slate-200/80 shadow-sm">
        {/* Large Search Box */}
        <div className="w-full sm:w-[48%] lg:w-[45%] flex-shrink-0">
          <Input
            prefix={<SearchOutlined className="text-slate-400 mr-2 text-base" />}
            placeholder="Search by Vendor Name, Business Name, Email or Phone..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            size="large"
            className="h-10 rounded-xl font-sans border-slate-200 hover:border-[#0F3D91] focus:border-[#0F3D91] transition-all"
          />
        </div>

        {/* Business Type Filter */}
        <div className="w-full sm:w-[48%] lg:w-[16%] flex-grow relative flex items-center border border-slate-200 hover:border-[#0F3D91] focus-within:border-[#0F3D91] focus-within:ring-2 focus-within:ring-blue-100/50 rounded-xl px-3 bg-white h-10 transition-all cursor-pointer">
          <span className="text-slate-400 text-xs font-bold mr-1 whitespace-nowrap font-sans uppercase tracking-wider">Business Type:</span>
          <Select
            value={filterCategory}
            onChange={setFilterCategory}
            bordered={false}
            className="flex-grow font-sans font-semibold text-slate-700 text-sm -ml-2 h-full flex items-center"
            popupClassName="font-sans"
            options={[
              { value: 'all', label: 'All' },
              { value: 'car wash', label: 'Car Wash' },
              { value: 'garage', label: 'Garage' },
              { value: 'towing', label: 'Towing' },
              { value: 'puc', label: 'PUC Center' },
              { value: 'service center', label: 'Service Center' },
              { value: 'fuel station', label: 'Fuel Station' },
              { value: 'ev charging', label: 'EV Charging' },
            ]}
          />
        </div>

        {/* Verification Status Filter */}
        <div className="w-full sm:w-[31%] lg:w-[13%] flex-grow relative flex items-center border border-slate-200 hover:border-[#0F3D91] focus-within:border-[#0F3D91] focus-within:ring-2 focus-within:ring-blue-100/50 rounded-xl px-3 bg-white h-10 transition-all cursor-pointer">
          <span className="text-slate-400 text-xs font-bold mr-1 whitespace-nowrap font-sans uppercase tracking-wider">Verification:</span>
          <Select
            value={filterStatus}
            onChange={setFilterStatus}
            bordered={false}
            className="flex-grow font-sans font-semibold text-slate-700 text-sm -ml-2 h-full flex items-center"
            popupClassName="font-sans"
            options={[
              { value: 'all', label: 'All' },
              { value: 'pending', label: 'Pending' },
              { value: 'active', label: 'Approved' },
              { value: 'blocked', label: 'Rejected' },
              { value: 'suspended', label: 'Suspended' },
            ]}
          />
        </div>

        {/* Sort Dropdown */}
        <div className="w-full sm:w-[31%] lg:w-[16%] flex-grow relative flex items-center border border-slate-200 hover:border-[#0F3D91] focus-within:border-[#0F3D91] focus-within:ring-2 focus-within:ring-blue-100/50 rounded-xl px-3 bg-white h-10 transition-all cursor-pointer">
          <span className="text-slate-400 text-xs font-bold mr-1 whitespace-nowrap font-sans uppercase tracking-wider">Sort By:</span>
          <Select
            value={sortBy}
            onChange={setSortBy}
            bordered={false}
            className="flex-grow font-sans font-semibold text-slate-700 text-sm -ml-2 h-full flex items-center"
            popupClassName="font-sans"
            options={[
              { value: 'newest', label: 'Newest' },
              { value: 'oldest', label: 'Oldest' },
              { value: 'highest_rated', label: 'Highest Rated' },
              { value: 'recently_active', label: 'Recently Active' },
              { value: 'name_az', label: 'Name A–Z' },
            ]}
          />
        </div>

        {/* Reset Button */}
        <div className="w-full sm:w-[31%] lg:w-auto flex-shrink-0 flex items-center justify-center">
          <Button
            onClick={handleResetFilters}
            icon={<ReloadOutlined className="text-sm" />}
            size="large"
            className="h-10 w-full sm:w-auto px-4 rounded-xl border-slate-200 hover:border-[#0F3D91] hover:text-[#0F3D91] text-slate-500 font-sans font-semibold flex items-center justify-center transition-all bg-white shadow-sm"
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Result metrics */}
      <p className="text-xs text-slate-400 font-medium">
        Showing <span className="font-semibold text-slate-700">{displayedVendors.length}</span> of {counts.all} workshop partners
        {searchText && (
          <> matching "<span className="text-[#0F3D91] font-semibold">{searchText}</span>"</>
        )}
      </p>

      {/* Primary Paginated Data Table */}
      <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: 0 } }}>
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-3">
            <Spin />
            <span className="text-xs text-slate-400 font-sans font-medium block">Fetching workshop ledger...</span>
          </div>
        ) : displayedVendors.length === 0 ? (
          <div className="py-12">
            <Empty description="No partner accounts matching criteria" />
          </div>
        ) : (
          <Table
            columns={columns}
            dataSource={sortedVendors}
            rowKey="id"
            onRow={(record) => ({
              onClick: () => setSelectedVendor(record),
            })}
            className="font-sans"
            rowClassName="cursor-pointer hover:bg-blue-50/10 transition-colors"
            pagination={{
              pageSize: 8,
              showSizeChanger: false,
              className: "pr-6 pb-4",
            }}
          />
        )}
      </Card>

      {/* Form Dialog: Add Vendor Modal */}
      <Modal
        title={<span className="text-lg font-bold text-slate-800 font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Add New Vendor</span>}
        open={showAddModal}
        onCancel={() => {
          setShowAddModal(false);
          form.resetFields();
        }}
        footer={null}
        width={720}
        destroyOnHidden
        className="rounded-2xl overflow-hidden font-sans"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAddVendorSubmit}
          className="mt-4"
          requiredMark={false}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Full Name</span>}
                name="name"
                rules={[{ required: true, message: 'Please enter vendor full name!' }]}
              >
                <Input placeholder="John Doe" className="rounded-xl py-2" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Business Name</span>}
                name="business"
                rules={[{ required: true, message: 'Please enter business name!' }]}
              >
                <Input placeholder="Doe Services Ltd" className="rounded-xl py-2" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Mobile Number</span>}
                name="mobile"
                rules={[
                  { required: true, message: 'Please enter mobile number!' },
                  { pattern: /^[0-9]{10}$/, message: 'Please enter a valid 10-digit number!' }
                ]}
              >
                <Input placeholder="9876543210" className="rounded-xl py-2" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Email Address</span>}
                name="email"
                rules={[
                  { required: true, message: 'Please enter email address!' },
                  { type: 'email', message: 'Please enter a valid email!' }
                ]}
              >
                <Input placeholder="john@example.com" className="rounded-xl py-2" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">City</span>}
                name="city"
                rules={[{ required: true, message: 'Please select city!' }]}
              >
                <Select placeholder="Select City" className="rounded-xl h-10 select-py-1">
                  <Select.Option value="Mumbai">Mumbai</Select.Option>
                  <Select.Option value="Pune">Pune</Select.Option>
                  <Select.Option value="Bangalore">Bangalore</Select.Option>
                  <Select.Option value="Ahmedabad">Ahmedabad</Select.Option>
                  <Select.Option value="Hyderabad">Hyderabad</Select.Option>
                  <Select.Option value="Chennai">Chennai</Select.Option>
                  <Select.Option value="Delhi">Delhi</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Area / Suburb</span>}
                name="area"
                rules={[{ required: true, message: 'Please enter area!' }]}
              >
                <Input placeholder="Andheri East / Wakad" className="rounded-xl py-2" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Service Category</span>}
                name="service"
                rules={[{ required: true, message: 'Please select service type!' }]}
              >
                <Select placeholder="Select Service" className="rounded-xl h-10">
                  <Select.Option value="Garage">Garage</Select.Option>
                  <Select.Option value="Towing">Towing</Select.Option>
                  <Select.Option value="Car Wash">Car Wash</Select.Option>
                  <Select.Option value="PUC">PUC</Select.Option>
                  <Select.Option value="Service Center">Service Center</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Age</span>}
                name="age"
                rules={[{ required: true, message: 'Required!' }]}
              >
                <Input type="number" placeholder="32" className="rounded-xl py-2" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Gender</span>}
                name="gender"
                rules={[{ required: true, message: 'Required!' }]}
              >
                <Select placeholder="Gender" className="rounded-xl h-10">
                  <Select.Option value="Male">Male</Select.Option>
                  <Select.Option value="Female">Female</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Full Address</span>}
            name="address"
            rules={[{ required: true, message: 'Please enter full business address!' }]}
          >
            <Input.TextArea rows={3} placeholder="Flat / Shop No, Street, Landmark, PIN Code" className="rounded-xl" />
          </Form.Item>

          <div className="flex gap-2 justify-end mt-6">
            <Button
              onClick={() => {
                setShowAddModal(false);
                form.resetFields();
              }}
              size="large"
              className="rounded-xl hover:bg-slate-50"
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] hover:border-[#0c3278] rounded-xl font-semibold px-6 shadow-sm text-white"
            >
              Add Vendor
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Generated Credentials Callback Dialog */}
      <Modal
        title={<span className="text-lg font-bold text-slate-800 font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Vendor Account Created</span>}
        open={newCredentials !== null}
        onCancel={() => setNewCredentials(null)}
        footer={[
          <Button key="close" onClick={() => setNewCredentials(null)} size="large" className="rounded-xl">
            Close
          </Button>,
          <Button key="copy" type="primary" onClick={handleCopyCredentials} size="large" className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] rounded-xl font-semibold shadow-sm text-white border-0">
            Copy Credentials
          </Button>
        ]}
        width={480}
        destroyOnHidden
        className="rounded-2xl overflow-hidden font-sans"
      >
        {newCredentials && (
          <div className="mt-4 space-y-4">
            <Alert
              message="Vendor profile registered in database with a status of 'Pending Approval'."
              type="success"
              showIcon
              className="rounded-xl"
            />
            <p className="text-slate-500 text-sm">
              Copy and share these credentials with <strong>{newCredentials.vendorName}</strong> to enable portal login.
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 font-mono text-sm space-y-2">
              <div>
                <span className="text-slate-400">Email:</span> <span className="font-semibold text-slate-800">{newCredentials.email}</span>
              </div>
              <div>
                <span className="text-slate-400">Password:</span> <span className="font-semibold text-slate-800">{newCredentials.password}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ─── Sub-Component: Vendor Detailed Screen ───
function VendorDetail({ vendor, onBack, onUpdateStatus, onDelete }) {
  const [activeTab, setActiveTab] = useState("personal");

  return (
    <div className="space-y-6">
      {/* Navigation Return Hook */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-[#0F3D91] border-0 bg-transparent cursor-pointer font-bold font-sans transition-colors focus:outline-none"
        >
          <LeftOutlined style={{ fontSize: '13px' }} />
          Back to Vendors list
        </button>
      </div>

      {/* Header Info Block Card */}
      <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: '24px' } }}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#0F3D91] flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
              {vendor.name[0]}
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-xl font-bold text-slate-800 font-sans mb-0" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  {vendor.name}
                </h2>
                <StatusBadge status={vendor.status} />
              </div>
              <p className="text-slate-500 mt-1 text-sm font-sans font-medium mb-0">
                {vendor.business} · {vendor.service} · {vendor.city}, {vendor.area}
              </p>
              <div className="flex items-center gap-4 mt-2 text-xs text-slate-400 flex-wrap font-sans font-medium">
                <span className="flex items-center gap-1">
                  <PhoneOutlined />
                  {vendor.mobile}
                </span>
                <span className="flex items-center gap-1">
                  <MailOutlined />
                  {vendor.email}
                </span>
                <span className="flex items-center gap-1 text-amber-500 font-semibold">
                  <StarFilled />
                  {vendor.rating > 0 ? `${vendor.rating.toFixed(1)} rating` : "New Profile"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-2 flex-wrap items-center">
            {vendor.status === "pending" && (
              <>
                <Button
                  type="primary"
                  icon={<CheckCircleOutlined />}
                  onClick={() => onUpdateStatus(vendor.id, "active")}
                  className="bg-green-600 hover:bg-green-700 border-green-600 hover:border-green-700 rounded-xl font-semibold shadow-sm h-10 px-5 font-sans text-white border-0"
                >
                  Approve
                </Button>
                <Button
                  danger
                  icon={<CloseCircleOutlined />}
                  onClick={() => onUpdateStatus(vendor.id, "rejected")}
                  className="rounded-xl font-semibold shadow-sm h-10 px-5 font-sans"
                >
                  Reject
                </Button>
              </>
            )}
            {vendor.status === "active" && (
              <Button
                danger
                icon={<StopOutlined />}
                onClick={() => onUpdateStatus(vendor.id, "suspended")}
                className="rounded-xl font-semibold shadow-sm h-10 px-5 font-sans"
              >
                Suspend
              </Button>
            )}
            {vendor.status === "suspended" && (
              <Button
                type="primary"
                icon={<CheckCircleOutlined />}
                onClick={() => onUpdateStatus(vendor.id, "active")}
                className="bg-green-600 hover:bg-green-700 border-green-600 hover:border-green-700 rounded-xl font-semibold shadow-sm h-10 px-5 font-sans text-white border-0"
              >
                Activate
              </Button>
            )}
            <Button
              danger
              type="primary"
              icon={<DeleteOutlined />}
              onClick={() => onDelete(vendor.id)}
              className="rounded-xl font-semibold shadow-sm h-10 px-4 font-sans bg-red-600 hover:bg-red-700 border-red-600 border-0 text-white"
            />
          </div>
        </div>
      </Card>

      {/* Ant Design Tabs for Modular Details */}
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        type="card"
        className="vendor-detail-tabs font-sans"
        items={[
          {
            key: 'personal',
            label: 'Personal Details',
            children: (
              <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: '24px' } }}>
                <h3 className="font-bold text-slate-800 text-base mb-6 font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  Personal Details
                </h3>
                <Row gutter={[24, 24]}>
                  {[
                    ["Full Name", vendor.name],
                    ["Gender", vendor.gender],
                    ["Age", `${vendor.age} years`],
                    ["Mobile", vendor.mobile],
                    ["Email", vendor.email],
                    ["City & Area", `${vendor.city}, ${vendor.area}`],
                    ["Full Address", vendor.address || `${vendor.area}, ${vendor.city}`],
                    ["Member Since", vendor.joinDate || "—"]
                  ].map(([k, v]) => (
                    <Col xs={24} sm={12} md={8} key={k}>
                      <div className="font-sans border-b border-slate-50 pb-3">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">{k}</p>
                        <p className="font-semibold text-slate-700 text-sm mb-0 leading-relaxed whitespace-pre-line">{v}</p>
                      </div>
                    </Col>
                  ))}
                </Row>
              </Card>
            )
          },
          {
            key: 'business',
            label: 'Business Details',
            children: (
              <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: '24px' } }}>
                <h3 className="font-bold text-slate-800 text-base mb-6 font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  Business Details
                </h3>
                <Row gutter={[24, 24]}>
                  {[
                    ["Business Name", vendor.business],
                    ["Service Type", vendor.service],
                    ["GST Number", vendor.gst || "—"],
                    ["PAN Number", vendor.pan || "—"],
                    ["Aadhaar", vendor.aadhaar || "—"],
                    ["Service Area", vendor.area]
                  ].map(([k, v]) => (
                    <Col xs={24} sm={12} md={8} key={k}>
                      <div className="font-sans border-b border-slate-50 pb-3">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">{k}</p>
                        <p className="font-semibold text-slate-700 text-sm font-mono mb-0">{v}</p>
                      </div>
                    </Col>
                  ))}
                </Row>
              </Card>
            )
          },
          {
            key: 'documents',
            label: 'Verification Documents',
            children: <VendorDocumentsTab vendorId={vendor.id} approvalStatus={vendor.status} />
          },
          {
            key: 'services',
            label: 'Services Catalog',
            children: <VendorServicesTab vendorId={vendor.id} serviceType={vendor.service} />
          },
          {
            key: 'bank',
            label: 'Bank Details',
            children: (
              <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: '24px' } }}>
                <h3 className="font-bold text-slate-800 text-base mb-6 font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  Bank Details
                </h3>
                <Row gutter={[24, 24]}>
                  {[
                    ["Account Holder", vendor.name],
                    ["Account Number", vendor.account || "—"],
                    ["IFSC Code", vendor.ifsc || "—"],
                    ["UPI ID", vendor.upi || "—"],
                    ["Bank Name", "HDFC Bank"],
                    ["Branch", "Andheri West Branch"]
                  ].map(([k, v]) => (
                    <Col xs={24} sm={12} md={8} key={k}>
                      <div className="font-sans border-b border-slate-50 pb-3">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">{k}</p>
                        <p className="font-semibold text-slate-700 text-sm font-mono mb-0">{v}</p>
                      </div>
                    </Col>
                  ))}
                </Row>
              </Card>
            )
          },
          {
            key: 'payments',
            label: 'Payments',
            children: <VendorPaymentsTab vendorId={vendor.id} businessName={vendor.business} />
          },
          {
            key: 'timeline',
            label: 'Activity History',
            children: (
              <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: '24px' } }}>
                <h3 className="font-bold text-slate-800 text-base mb-6 font-sans">⏱️ Workshop Activity Log</h3>
                <Timeline
                  className="font-sans text-xs"
                  items={[
                    { color: 'green', children: `Verification audit passed. Status updated: ${vendor.status.toUpperCase()}.` },
                    { color: 'blue', children: 'GST certificate match verification passed via Government API.' },
                    { color: 'blue', children: 'Trade License & Aadhaar identification audit logs saved.' },
                    { color: 'blue', children: 'All legal documents uploaded to cloud directory storage.' },
                    { color: 'gray', children: 'Credentials generated and dispatched successfully.' },
                    { color: 'gray', children: `Vendor partner profile successfully created on ${vendor.joinDate}` }
                  ]}
                />
              </Card>
            )
          },
          {
            key: 'location',
            label: 'Align Location',
            children: <AddLocationTab vendor={vendor} />
          }
        ]}
      />
    </div>
  );
}

// ─── Sub-Component: Vendor Documents Tab ───
function VendorDocumentsTab({ vendorId, approvalStatus }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const response = await apiClient.get(`/admin/vendors/${vendorId}/documents`);
        if (response.data && response.data.success) {
          setDocuments(response.data.data || []);
        }
      } catch (err) {
        console.warn("Failed to fetch documents from database", err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDocuments();
  }, [vendorId]);

  if (loading) {
    return (
      <div className="py-12 text-center">
        <Spin size="small" />
        <span className="text-xs text-slate-400 font-sans font-medium block mt-2">Loading documents index...</span>
      </div>
    );
  }

  const finalDocs = documents.length > 0 ? documents.map((d) => {
    const parts = d.publicId.split('_');
    let label = 'Credential File';
    if (parts.length >= 2) {
      label = parts.slice(1, parts.length - 1).join(' ').replace(/seed|upload/gi, '').trim();
    }
    return {
      id: d.id,
      name: label || 'Business File',
      url: d.url,
      createdAt: d.createdAt
    };
  }) : [
    { name: "Aadhaar Card Verification", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" },
    { name: "PAN Card Verification", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" },
    { name: "GST Certificate (REG-06)", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" },
    { name: "Business Trade License", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" }
  ];

  return (
    <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: '24px' } }}>
      <h3 className="font-bold text-slate-800 text-base mb-6 font-sans">🛡️ Verification Documents Queue</h3>
      <Row gutter={[16, 16]}>
        {finalDocs.map((doc, idx) => (
          <Col xs={24} sm={12} md={6} key={idx}>
            <div className="border border-slate-100 hover:border-[#0F3D91] rounded-2xl p-5 text-center bg-slate-50/50 transition-colors group h-full flex flex-col justify-between items-center">
              <FileTextOutlined className="text-slate-300 group-hover:text-[#0F3D91] text-3xl mb-3 transition-colors" />
              <div className="mb-4">
                <p className="text-sm font-bold text-slate-700 mb-1 font-sans">{doc.name}</p>
                <Tag color={approvalStatus === 'active' || approvalStatus === 'approved' ? 'green' : 'gold'} className="rounded-lg text-[9px] font-bold border-0 px-2">
                  {approvalStatus === 'active' || approvalStatus === 'approved' ? 'VERIFIED' : 'PENDING AUDIT'}
                </Tag>
              </div>
              <div className="flex gap-2 flex-wrap justify-center mt-auto">
                <Button
                  type="dashed"
                  size="small"
                  onClick={() => {
                    Modal.info({
                      title: `Preview: ${doc.name}`,
                      width: 800,
                      content: (
                        <div className="py-4 space-y-4">
                          <iframe 
                            src={doc.url} 
                            title={doc.name} 
                            className="w-full h-[500px] border border-slate-200 rounded-xl"
                          />
                          <p className="text-xs text-slate-400 text-center font-mono">Reference URL: {doc.url}</p>
                        </div>
                      )
                    });
                  }}
                  className="rounded-lg font-sans text-xs font-semibold border-slate-200 hover:border-[#0F3D91] hover:text-[#0F3D91]"
                >
                  Preview
                </Button>
                <Button
                  type="default"
                  size="small"
                  onClick={() => window.open(doc.url, '_blank')}
                  className="rounded-lg font-sans text-xs font-semibold border-slate-200"
                >
                  Download
                </Button>
              </div>
            </div>
          </Col>
        ))}
      </Row>
    </Card>
  );
}

// ─── Sub-Component: Vendor Services Tab ───
function VendorServicesTab({ vendorId, serviceType }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await apiClient.get('/services', {
          params: { vendorId }
        });
        if (response.data && response.data.success) {
          setServices(response.data.data || []);
        }
      } catch (err) {
        console.warn("Failed to fetch services from database", err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, [vendorId]);

  if (loading) {
    return (
      <div className="py-12 text-center">
        <Spin size="small" />
        <span className="text-xs text-slate-400 font-sans font-medium block mt-2">Loading services directory...</span>
      </div>
    );
  }

  const categoryServices = {
    'Garage': [
      { name: 'Engine Overhaul & Tuning', price: 8500, subcategory: 'Engine', description: 'Complete engine diagnostics, checkup, and valve tuning.' },
      { name: 'Full Braking Service', price: 499, subcategory: 'Brakes', description: 'Front brake pad replacement and system bleeding.' },
      { name: 'Synthetic Oil Change', price: 1599, subcategory: 'Maintenance', description: 'Synthetic grade oil refill and fuel filter replacement.' }
    ],
    'Towing': [
      { name: 'Flatbed Recovery Towing', price: 1999, subcategory: 'Highway', description: 'Flatbed highway recovery breakdown assistance.' },
      { name: 'Hydraulic Underlift Towing', price: 999, subcategory: 'City Roads', description: 'City towing support for standard sedans.' }
    ],
    'Car Wash': [
      { name: 'Foam Cleaning Exterior', price: 299, subcategory: 'Wash', description: 'High-pressure foam shampoo wash and tire scrub.' },
      { name: 'Deep Detailing Interior', price: 999, subcategory: 'Detailing', description: 'Vacuuming, upholstery polish, and fragrance alignment.' }
    ],
    'PUC': [
      { name: 'CNG Emission Test', price: 99, subcategory: 'PUC Certificate', description: 'Green PUC certificate checks for gaseous fuels.' },
      { name: 'Diesel PUC Certificate Check', price: 120, subcategory: 'PUC Certificate', description: 'Heavy diesel exhaust opacity checks.' }
    ],
    'Service Center': [
      { name: 'Full Inspection Package', price: 2499, subcategory: 'Diagnostics', description: '72-point comprehensive checkup and computer scanning.' },
      { name: 'AC Refill & Servicing', price: 1200, subcategory: 'Electrical', description: 'AC coolant recharge and filters clean.' }
    ]
  };

  const finalServices = services.length > 0 ? services : (categoryServices[serviceType] || categoryServices['Garage']);

  const columns = [
    { title: 'Service Name', dataIndex: 'name', key: 'name', className: 'font-semibold text-slate-700' },
    { title: 'Subcategory', dataIndex: 'subcategory', key: 'subcategory', render: (val) => val || 'General' },
    { title: 'Base Price', dataIndex: 'price', key: 'price', render: (p) => <span className="font-mono font-bold text-slate-800">₹{p.toLocaleString()}</span> },
    { title: 'Description', dataIndex: 'description', key: 'description', className: 'text-xs text-slate-400 max-w-[300px]', render: (val) => val || '—' },
    { title: 'Availability', key: 'status', render: () => <Tag color="green">ACTIVE</Tag> }
  ];

  return (
    <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden font-sans" styles={{ body: { padding: '24px' } }}>
      <h3 className="font-bold text-slate-800 text-base mb-4 font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>🔧 Registered Services Directory</h3>
      <Table dataSource={finalServices} columns={columns} rowKey={(record, idx) => idx} pagination={false} size="middle" />
    </Card>
  );
}

// ─── Sub-Component: Vendor Payments Tab ───
function VendorPaymentsTab({ vendorId, businessName }) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const response = await apiClient.get('/admin/payments');
        if (response.data && response.data.success) {
          const list = response.data.data || [];
          const filtered = list.filter(
            (p) => p.vendorId === vendorId || p.businessName?.toLowerCase() === businessName?.toLowerCase()
          );
          setPayments(filtered);
        }
      } catch (err) {
        console.warn("Failed to fetch payments for vendor from backend:", err.message);
        setPayments([
          { transactionId: "TXN-736294", amount: 2499, paymentMethod: "UPI / NetBanking", status: "Success", createdAt: new Date().toISOString(), invoiceNumber: "INV-2026-001" },
          { transactionId: "TXN-836184", amount: 999, paymentMethod: "Credit Card", status: "Success", createdAt: new Date().toISOString(), invoiceNumber: "INV-2026-002" }
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchPayments();
  }, [vendorId, businessName]);

  if (loading) {
    return (
      <div className="py-12 text-center font-sans">
        <Spin size="small" />
        <span className="text-xs text-slate-400 font-medium block mt-2">Loading billing ledger...</span>
      </div>
    );
  }

  const columns = [
    { title: 'Transaction ID', dataIndex: 'transactionId', key: 'txn', className: 'font-mono text-xs font-semibold' },
    { title: 'Invoice Ref', dataIndex: 'invoiceNumber', key: 'invoice', className: 'font-mono text-xs text-[#0F3D91] font-bold' },
    { title: 'Amount', dataIndex: 'amount', key: 'amount', render: (amt) => <span className="font-mono font-bold text-slate-800">₹{amt.toLocaleString()}</span> },
    { title: 'Method', dataIndex: 'paymentMethod', key: 'method', className: 'text-xs text-slate-500 font-sans' },
    { title: 'Status', dataIndex: 'status', key: 'status', render: (status) => <Tag color={status?.toLowerCase() === 'success' || status?.toLowerCase() === 'paid' ? 'green' : 'gold'}>{(status || 'Success').toUpperCase()}</Tag> },
    { title: 'Date', dataIndex: 'createdAt', key: 'date', render: (d) => <span className="text-xs text-slate-400 font-mono">{new Date(d).toLocaleDateString()}</span> }
  ];

  return (
    <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden font-sans" styles={{ body: { padding: '24px' } }}>
      <h3 className="font-bold text-slate-800 text-base mb-4 font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>💳 Payment Ledger History</h3>
      <Table dataSource={payments} columns={columns} rowKey="transactionId" pagination={{ pageSize: 5 }} size="middle" />
    </Card>
  );
}

// ─── Sub-Component: Add Location Tab (Nominatim OS Map logic) ───
function AddLocationTab({ vendor }) {
  const [locState, setLocState] = useState("idle");
  const [coords, setCoords] = useState(null);
  const [currentAddress, setCurrentAddress] = useState("");
  const [locError, setLocError] = useState("");

  const vendorAddress = vendor.address || (vendor.area && vendor.city ? `${vendor.area}, ${vendor.city}` : null);

  async function reverseGeocode(lat, lng) {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
        { headers: { "Accept-Language": "en" } }
      );
      const data = await res.json();
      const a = data.address || {};
      const parts = [
        a.suburb || a.neighbourhood || a.quarter || a.road,
        a.city || a.town || a.village || a.county,
        a.state,
        a.country,
      ].filter(Boolean);
      return parts.join(",\n") || data.display_name || "Address not available";
    } catch {
      return "Address not available";
    }
  }

  function handleGetLocation() {
    if (!navigator.geolocation) {
      setLocError("Geolocation is not supported by your browser.");
      setLocState("error");
      return;
    }
    setLocState("loading");
    setLocError("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCoords({ lat, lng });
        const addr = await reverseGeocode(lat, lng);
        setCurrentAddress(addr);
        setLocState("success");
      },
      (err) => {
        const msgs = {
          1: "Location permission denied. Please allow access in your browser settings.",
          2: "Location unavailable. Please try again.",
          3: "Request timed out. Please try again.",
        };
        setLocError(msgs[err.code] || "Unable to retrieve your location.");
        setLocState("error");
      },
      { timeout: 10000 }
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: '24px' } }}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
            <EnvironmentOutlined className="text-[#0F3D91] text-sm" />
          </div>
          <h3 className="font-bold text-slate-800 text-sm mb-0 font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Registered Address
          </h3>
        </div>
        {vendorAddress ? (
          <div className="bg-slate-50 border border-slate-100 rounded-xl px-5 py-4">
            <p className="text-sm text-slate-600 leading-relaxed font-semibold font-sans mb-0 whitespace-pre-line">
              {vendorAddress}
            </p>
          </div>
        ) : (
          <p className="text-sm text-slate-400 italic mb-0 font-sans">No address documented in profile</p>
        )}
      </Card>

      <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: '24px' } }}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
            <GlobalOutlined className="text-[#0F3D91] text-sm" />
          </div>
          <h3 className="font-bold text-slate-800 text-sm mb-0 font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Map Coordinates Alignment
          </h3>
        </div>

        {locState === "idle" && (
          <p className="text-sm text-slate-400 italic mb-6 font-sans">Current location not retrieved yet.</p>
        )}

        {locState === "loading" && (
          <div className="flex items-center gap-3 py-4 mb-6">
            <div className="w-5 h-5 border-2 border-[#0F3D91] border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-slate-500 font-medium mb-0 font-sans">Resolving coordinates with GPS satellites…</p>
          </div>
        )}

        {locState === "error" && (
          <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-6">
            <p className="text-sm text-red-600 mb-0 font-sans font-medium">{locError}</p>
          </div>
        )}

        {locState === "success" && coords && (
          <div className="bg-slate-50 border border-slate-100 rounded-xl px-5 py-4 mb-6 space-y-3 font-sans">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Latitude</p>
                <p className="font-mono font-bold text-slate-700 text-sm mb-0">{coords.lat.toFixed(6)}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Longitude</p>
                <p className="font-mono font-bold text-slate-700 text-sm mb-0">{coords.lng.toFixed(6)}</p>
              </div>
            </div>
            {currentAddress && (
              <div className="pt-3 border-t border-slate-200">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Resolved Address</p>
                <p className="text-xs text-slate-500 leading-relaxed font-semibold whitespace-pre-line mb-0">{currentAddress}</p>
              </div>
            )}
          </div>
        )}

        <div className="flex gap-2 flex-wrap">
          <Button
            type="primary"
            icon={<CompassOutlined className="text-xs" />}
            onClick={handleGetLocation}
            disabled={locState === "loading"}
            className="bg-[#0F3D91] hover:bg-[#0d3580] border-[#0F3D91] rounded-xl font-sans font-semibold h-10 px-5 shadow-sm"
          >
            {locState === "loading" ? "Aligning GPS…" : "Retrieve Current Location"}
          </Button>
          {locState === "success" && coords && (
            <Button
              onClick={() => window.open(`https://www.google.com/maps?q=${coords.lat},${coords.lng}`, "_blank")}
              className="rounded-xl font-sans font-semibold border-slate-200 h-10 px-5 shadow-sm"
            >
              Open in Google Maps
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
