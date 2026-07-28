import { useState, useEffect } from 'react';
import { Table, Button, Input, Row, Col, Tabs, Card, message, Modal, Spin, Alert, Empty, Select } from 'antd';
import {
  SearchOutlined,
  EyeOutlined,
  LeftOutlined,
  StopOutlined,
  CheckCircleOutlined,
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  FileTextOutlined,
  DollarOutlined,
  RiseOutlined,
  CarOutlined,
  CheckOutlined,
  DeleteOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import apiClient from '../services/apiClient';
import KpiCard from '../components/common/KpiCard';
import StatusBadge from '../components/common/StatusBadge';

const mockBookings = [
  { id: "B001", customer: "Arjun Reddy", vendor: "Kumar Auto Works", service: "Garage Service", amount: 4200, status: "completed", date: "Dec 28, 2024", location: "Andheri, Mumbai" },
  { id: "B002", customer: "Aditya Rao", vendor: "Mehta Towing Services", service: "Flatbed Towing", amount: 2500, status: "ongoing", date: "Dec 28, 2024", location: "Wakad, Pune" },
  { id: "B003", customer: "Neha Sharma", vendor: "Shine Car Wash", service: "Full Detail Wash", amount: 1200, status: "pending", date: "Dec 28, 2024", location: "Koramangala, Bangalore" },
  { id: "B004", customer: "Siddharth Malhotra", vendor: "Nair Battery Solutions", service: "Battery Jumpstart", amount: 800, status: "confirmed", date: "Dec 27, 2024", location: "Banjara Hills, Hyderabad" }
];

const defaultVehicles = [
  { id: '1', name: 'Honda City', number: 'MH-19-AB-1234', fuel: 'Petrol', type: 'car', status: 'Active', brand: 'Honda', model: 'City', ownerName: 'Rushikesh Patil', regDate: 'Apr 20, 2022', color: 'Golden Brown', year: '2022', rcExpiry: '2037-04-20', insuranceExpiry: '2026-08-15', pucExpiry: '2025-12-31' },
  { id: '2', name: 'Activa 6G', number: 'MH-19-CD-5678', fuel: 'Petrol', type: 'scooty', status: 'Active', brand: 'Honda', model: 'Activa 6G', ownerName: 'Rushikesh Patil', regDate: 'Mar 10, 2021', color: 'Matte Blue', year: '2021', rcExpiry: '2036-03-10', insuranceExpiry: '2026-11-10', pucExpiry: '2025-06-15' },
  { id: '3', name: 'Hyundai Creta EV', number: 'MH-19-EF-9012', fuel: 'Electric', type: 'ev', status: 'Active', brand: 'Hyundai', model: 'Creta EV', ownerName: 'Rushikesh Patil', regDate: 'Jun 15, 2023', color: 'Atlas White', year: '2023', rcExpiry: '2038-06-15', insuranceExpiry: '2027-03-15', pucExpiry: '2026-02-28' },
  { id: '4', name: 'Hero Splendor Plus', number: 'MH-19-JK-1111', fuel: 'Petrol', type: 'bike', status: 'Active', brand: 'Hero', model: 'Splendor Plus', ownerName: 'Rushikesh Patil', regDate: 'Jan 10, 2020', color: 'Black Gold', year: '2020', rcExpiry: '2035-01-10', insuranceExpiry: '2026-06-25', pucExpiry: '2025-10-15' },
  { id: '5', name: 'Ola S1 Pro', number: 'MH-19-LM-2222', fuel: 'Electric', type: 'scooty', status: 'Active', brand: 'Other', model: 'Ola S1 Pro', ownerName: 'Rushikesh Patil', regDate: 'Aug 14, 2022', color: 'Neo Mint', year: '2022', rcExpiry: '2037-08-14', insuranceExpiry: '2026-05-20', pucExpiry: '2025-08-20' },
  { id: '6', name: 'Bajaj Freedom 125', number: 'MH-19-NO-3333', fuel: 'CNG', type: 'bike', status: 'Active', brand: 'Bajaj', model: 'Freedom 125', ownerName: 'Rushikesh Patil', regDate: 'Oct 05, 2024', color: 'Caribbean Blue', year: '2024', rcExpiry: '2039-10-05', insuranceExpiry: '2026-09-10', pucExpiry: '2025-04-10' },
  { id: '7', name: 'Mahindra XUV700', number: 'MH-19-OP-4444', fuel: 'Diesel', type: 'car', status: 'Active', brand: 'Mahindra', model: 'XUV700', ownerName: 'Rushikesh Patil', regDate: 'Dec 18, 2021', color: 'Everest White', year: '2021', rcExpiry: '2036-12-18', insuranceExpiry: '2026-12-10', pucExpiry: '2025-09-15' },
  { id: '8', name: 'Toyota Innova Hycross', number: 'MH-19-QR-5555', fuel: 'Hybrid', type: 'car', status: 'Active', brand: 'Toyota', model: 'Innova Hycross', ownerName: 'Rushikesh Patil', regDate: 'Feb 22, 2023', color: 'Blackish Ageha Flake', year: '2023', rcExpiry: '2038-02-22', insuranceExpiry: '2027-02-22', pucExpiry: '2026-01-10' },
];

const customerAppExpenses = [
  { id: 'exp-101', category: 'Fuel', amount: 3500, date: '2026-07-18', vendor: 'HP Fuel Pump, Jalgaon', description: 'Full tank petrol top-up.', status: 'Paid', vehicleName: 'Honda City' },
  { id: 'exp-102', category: 'Service & Maintenance', amount: 8200, date: '2026-05-10', vendor: 'Authorized Honda Service Center', description: 'Scheduled 50,000 km maintenance.', status: 'Paid', vehicleName: 'Honda City' },
  { id: 'exp-103', category: 'Toll', amount: 240, date: '2026-07-15', vendor: 'Highway Toll Plaza, NH6', description: 'Round trip highway toll payment.', status: 'Paid', vehicleName: 'Honda City' },
  { id: 'exp-104', category: 'Repairs', amount: 4800, date: '2026-06-20', vendor: 'Shock Absorber Repair', description: 'Replaced rear shock absorber fluid.', status: 'Paid', vehicleName: 'Honda City' },
  { id: 'exp-201', category: 'Fuel', amount: 480, date: '2026-07-19', vendor: 'Indian Oil, Jalgaon', description: 'Petrol top-up.', status: 'Paid', vehicleName: 'Activa 6G' },
  { id: 'exp-202', category: 'Service & Maintenance', amount: 950, date: '2026-06-28', vendor: 'Local Mechanic Shop', description: 'Engine oil and air filter change.', status: 'Paid', vehicleName: 'Activa 6G' },
  { id: 'exp-301', category: 'Fuel', amount: 256, date: '2026-07-10', vendor: 'Fortum EV Charger, Jalgaon', description: 'EV fast charging session.', status: 'Paid', vehicleName: 'Hyundai Creta EV' },
  { id: 'exp-302', category: 'Service & Maintenance', amount: 1200, date: '2026-06-15', vendor: 'Hyundai Service, Jalgaon', description: 'EV diagnostic checkup.', status: 'Paid', vehicleName: 'Hyundai Creta EV' },
  { id: 'exp-401', category: 'Fuel', amount: 650, date: '2026-07-22', vendor: 'HP Fuel Pump, Jalgaon', description: 'Petrol top-up.', status: 'Paid', vehicleName: 'Hero Splendor Plus' },
  { id: 'exp-501', category: 'Fuel', amount: 180, date: '2026-07-20', vendor: 'BESCOM Charging Station', description: 'EV charging session.', status: 'Paid', vehicleName: 'Ola S1 Pro' },
];

const getCustomerVehicles = (email) => {
  const charCodeSum = email.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const count = (charCodeSum % 3) + 1;
  const vehicles = [];
  for (let i = 0; i < count; i++) {
    const idx = (charCodeSum + i * 2) % defaultVehicles.length;
    vehicles.push(defaultVehicles[idx]);
  }
  return vehicles;
};

const getCustomerActivities = (email) => {
  const charCodeSum = email.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const count = (charCodeSum % 3) + 2;
  const activities = [];
  for (let i = 0; i < count; i++) {
    const idx = (charCodeSum + i * 3) % customerAppExpenses.length;
    activities.push(customerAppExpenses[idx]);
  }
  return activities.sort((a, b) => new Date(b.date) - new Date(a.date));
};

const getCustomerDocuments = (email, name) => {
  const charCodeSum = email.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const vehicles = getCustomerVehicles(email);
  const docs = [];

  docs.push({
    category: 'Driving License',
    label: 'Driving License (Self)',
    number: `DL-MH19${2000 + (charCodeSum % 25)}00${1000 + (charCodeSum % 9000)}`,
    expiry: '2040-09-11',
    status: 'Verified',
    holder: name,
    file: `DL_${name.replace(/\s+/g, '')}.pdf`
  });

  docs.push({
    category: 'Identity Document',
    label: 'Aadhaar Card',
    number: `XXXX-XXXX-${3000 + (charCodeSum % 7000)}`,
    expiry: 'N/A (Lifetime)',
    status: 'Verified',
    holder: name,
    file: `Aadhaar_${name.replace(/\s+/g, '')}.pdf`
  });

  docs.push({
    category: 'Identity Document',
    label: 'PAN Card',
    number: `ABCDE${1000 + (charCodeSum % 9000)}F`,
    expiry: 'N/A (Lifetime)',
    status: 'Verified',
    holder: name,
    file: `PAN_${name.replace(/\s+/g, '')}.pdf`
  });

  vehicles.forEach((veh, idx) => {
    docs.push({
      category: 'Vehicle RC Book',
      label: `RC Book (${veh.brand} ${veh.model})`,
      number: veh.number,
      expiry: veh.rcExpiry || '2037-04-20',
      status: 'Verified',
      holder: name,
      file: `RC_${veh.number.replace(/[^A-Z0-9]/g, '')}.pdf`
    });

    docs.push({
      category: 'Insurance Certificate',
      label: `Insurance (${veh.brand} ${veh.model})`,
      number: `POL-${29283711 + (charCodeSum + idx * 7) % 100000}`,
      expiry: veh.insuranceExpiry || '2026-08-15',
      status: 'Verified',
      holder: name,
      file: `Policy_${veh.number.replace(/[^A-Z0-9]/g, '')}.pdf`
    });

    docs.push({
      category: 'PUC Certificate',
      label: `PUC (${veh.brand} ${veh.model})`,
      number: `MH12-PUC-2026-${(charCodeSum + idx * 3) % 100}`,
      expiry: veh.pucExpiry || '2025-12-31',
      status: 'Verified',
      holder: name,
      file: `PUC_${veh.number.replace(/[^A-Z0-9]/g, '')}.pdf`
    });

    docs.push({
      category: 'Other Document',
      label: `Fitness Certificate (${veh.brand} ${veh.model})`,
      number: `FIT-${88392 + (charCodeSum + idx * 11) % 10000}`,
      expiry: '2036-05-20',
      status: 'Verified',
      holder: name,
      file: `Fitness_${veh.number.replace(/[^A-Z0-9]/g, '')}.pdf`
    });
  });

  return docs;
};

const getCustomerChallans = (email) => {
  const vehicles = getCustomerVehicles(email);
  const challans = [];

  const mockChallansListDb = {
    '1': [
      { id: 'ch-101', violation: 'Over-speeding', location: 'National Highway 6, Jalgaon', date: 'Jun 12, 2026', amount: 1000, status: 'Pending', description: 'Vehicle detected traveling at 85 km/h in a 60 km/h speed zone.' },
      { id: 'ch-102', violation: 'Wrong Side Driving', location: 'Court Chowk, Jalgaon', date: 'Feb 05, 2026', amount: 500, status: 'Paid', description: 'Vehicle operated in opposite direction of traffic.' },
      { id: 'ch-103', violation: 'No Parking Zone', location: 'Station Road, Jalgaon', date: 'Nov 20, 2025', amount: 500, status: 'Paid', description: 'Vehicle parked in clear towing zone.' }
    ],
    '2': [
      { id: 'ch-201', violation: 'No Helmet', location: 'MIDC Gate Chowk, Jalgaon', date: 'Jul 04, 2026', amount: 500, status: 'Pending', description: 'Rider operating two-wheeler without wearing standard protective safety helmet.' },
      { id: 'ch-202', violation: 'Red Light Jump', location: 'Ring Road Chowk, Jalgaon', date: 'May 18, 2026', amount: 700, status: 'Pending', description: 'Vehicle crossed active stop line during stop signal phase.' },
      { id: 'ch-203', violation: 'Wrong Side Driving', location: 'Civil Hospital Road, Jalgaon', date: 'Apr 02, 2026', amount: 800, status: 'Paid', description: 'Driving against the flow of traffic.' }
    ],
    '4': [
      { id: 'ch-401', violation: 'Triple Riding', location: 'NH-6 Checkpoint, Jalgaon', date: 'Mar 15, 2026', amount: 1000, status: 'Pending', description: 'Three persons detected riding on a two-wheeler vehicle.' }
    ],
    '7': [
      { id: 'ch-701', violation: 'Seatbelt Violation', location: 'Ajanta Square, Jalgaon', date: 'Jan 20, 2026', amount: 1000, status: 'Pending', description: 'Driver operating vehicle without securing the safety seatbelt.' }
    ]
  };

  vehicles.forEach(veh => {
    let mappedId = veh.id;
    const vehicleChallans = mockChallansListDb[mappedId] || [];
    vehicleChallans.forEach(ch => {
      challans.push({
        ...ch,
        vehicleNumber: veh.number,
        vehicleName: `${veh.brand} ${veh.model}`
      });
    });
  });

  if (challans.length === 0 && vehicles.length > 0) {
    const charCodeSum = email.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
    challans.push({
      id: `ch-gen-${charCodeSum % 1000}`,
      violation: charCodeSum % 2 === 0 ? 'Over-speeding' : 'No Parking Zone',
      location: 'National Highway 6, Jalgaon',
      date: 'May 10, 2026',
      amount: charCodeSum % 2 === 0 ? 1000 : 500,
      status: charCodeSum % 3 === 0 ? 'Pending' : 'Paid',
      description: 'Traffic violation.',
      vehicleNumber: vehicles[0].number,
      vehicleName: `${vehicles[0].brand} ${vehicles[0].model}`
    });
  }

  return challans.sort((a, b) => new Date(b.date) - new Date(a.date));
};

const getCustomerTotalSpend = (email) => {
  const activities = getCustomerActivities(email);
  const challans = getCustomerChallans(email);
  const activitiesSum = activities.reduce((sum, act) => sum + act.amount, 0);
  const challansSum = challans.reduce((sum, ch) => sum + ch.amount, 0);
  return activitiesSum + challansSum;
};

export default function CustomerListPage() {
  const [customersList, setCustomersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchText, setSearchText] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [vehicleFilter, setVehicleFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const mapBackendCustomer = (c) => {
    const joinDate = c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }) : 'Jul 24, 2026';

    const charCodeSum = c.email.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
    const spend = getCustomerTotalSpend(c.email);

    return {
      id: c.id,
      name: c.customerProfile ? `${c.customerProfile.firstName} ${c.customerProfile.lastName}` : 'Customer Partner',
      mobile: c.phone || '9876543210',
      email: c.email,
      city: 'Jalgaon',
      address: 'Near Civil Hospital, Jalgaon - 425001',
      spend,
      status: c.status ? c.status.toLowerCase() : 'active',
      vehicle: 'MH19AB' + (2000 + (charCodeSum % 7000)),
      brand: charCodeSum % 2 === 0 ? 'Maruti' : 'Hyundai',
      model: charCodeSum % 2 === 0 ? 'Swift' : 'i20',
      fuel: charCodeSum % 3 === 0 ? 'EV' : charCodeSum % 3 === 1 ? 'Petrol' : 'Diesel',
      year: 2018 + (charCodeSum % 6),
      joinDate
    };
  };

  const fetchCustomersList = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get('/admin/customers', {
        params: {
          search: searchText,
          status: filterStatus !== 'all' ? filterStatus.toUpperCase() : undefined
        }
      });
      if (response.data && response.data.success) {
        const mapped = (response.data.data || []).map(mapBackendCustomer);
        setCustomersList(mapped);
      } else {
        throw new Error('Failed to retrieve customer accounts');
      }
    } catch (err) {
      console.warn('Backend offline, using fallback client mock store:', err.message);
      // Fallback local store
      const baseline = [
        { id:"C001", name:"Arjun Reddy",       mobile:"9811234567", email:"arjun@gmail.com",       city:"Hyderabad",  address:"Flat 3B, Sunshine Apts, Madhapur, Hyderabad - 500081",        status:"active",   vehicle:"TS09AB1234", brand:"Maruti",  model:"Swift",    fuel:"Petrol", year:2021, joinDate:"Feb 12, 2023" },
        { id:"C002", name:"Sneha Gupta",        mobile:"9722345678", email:"sneha@gmail.com",        city:"Delhi",      address:"House 42, Sector 15, Rohini, New Delhi - 110085",             status:"active",   vehicle:"DL01XY5678", brand:"Hyundai", model:"i20",      fuel:"Diesel", year:2020, joinDate:"Mar 5, 2023"  },
        { id:"C003", name:"Vikram Singh",       mobile:"9633456789", email:"vikram@gmail.com",       city:"Jaipur",     address:"12, Vaishali Nagar, Jaipur - 302021",                         status:"active",   vehicle:"RJ14CD9012", brand:"Honda",   model:"City",     fuel:"Petrol", year:2022, joinDate:"Apr 18, 2023" },
        { id:"C004", name:"Deepa Menon",        mobile:"9544567890", email:"deepa@gmail.com",        city:"Kochi",      address:"TC 14/2201, Palarivattom, Ernakulam, Kochi - 682025",         status:"active",   vehicle:"KL07EF3456", brand:"Toyota",  model:"Innova",   fuel:"Diesel", year:2019, joinDate:"Jan 3, 2023"  },
        { id:"C005", name:"Rahul Joshi",        mobile:"9455678901", email:"rahul@gmail.com",        city:"Lucknow",    address:"D-Block, Gomti Nagar, Lucknow - 226010",                      status:"suspended", vehicle:"UP32GH7890", brand:"Tata",    model:"Nexon",    fuel:"EV",     year:2023, joinDate:"Aug 20, 2023" },
        { id:"C006", name:"Preethi Narayanan", mobile:"9346789012", email:"preethi@gmail.com",      city:"Chennai",    address:"5/2, Anna Nagar East, Chennai - 600102",                      status:"active",   vehicle:"TN09BC2345", brand:"Maruti",  model:"Baleno",   fuel:"Petrol", year:2022, joinDate:"May 8, 2023"  },
        { id:"C007", name:"Ajay Sharma",        mobile:"9237890123", email:"ajay@gmail.com",         city:"Mumbai",     address:"301, Sai Residency, Malad West, Mumbai - 400064",             status:"active",   vehicle:"MH01DE3456", brand:"Hyundai", model:"Verna",    fuel:"Petrol", year:2021, joinDate:"Jun 14, 2023" },
        { id:"C008", name:"Kavya Krishnan",    mobile:"9128901234", email:"kavya@gmail.com",        city:"Bangalore",  address:"No 8, BTM Layout 2nd Stage, Bangalore - 560076",              status:"active",   vehicle:"KA03EF4567", brand:"Honda",   model:"Amaze",    fuel:"Diesel", year:2020, joinDate:"Jul 22, 2023" },
        { id:"C009", name:"Siddharth Rao",     mobile:"9019012345", email:"sid@gmail.com",          city:"Pune",       address:"A-204, Aundh Enclave, Aundh, Pune - 411007",                  status:"active",   vehicle:"MH12GH5678", brand:"Maruti",  model:"Ertiga",   fuel:"CNG",    year:2021, joinDate:"Sep 1, 2023"  },
        { id:"C010", name:"Fatima Sheikh",     mobile:"8910123456", email:"fatima@gmail.com",       city:"Hyderabad",  address:"6-3-248/1, Banjara Hills, Hyderabad - 500034",                status:"active",   vehicle:"TS07IJ6789", brand:"Renault", model:"Kwid",     fuel:"Petrol", year:2022, joinDate:"Oct 10, 2023" },
      ];

      const mappedBaseline = baseline.map(c => ({
        ...c,
        spend: getCustomerTotalSpend(c.email)
      }));

      const filtered = mappedBaseline.filter((c) => {
        const matchStatus = filterStatus === "all" || c.status === filterStatus;
        const s = searchText.toLowerCase().trim();
        const cleanSearch = s.replace(/[^a-z0-9]/g, '');
        const customerVehicles = getCustomerVehicles(c.email);
        const matchSearch =
          !s ||
          c.name.toLowerCase().includes(s) ||
          c.email.toLowerCase().includes(s) ||
          c.mobile.includes(s) ||
          c.city.toLowerCase().includes(s) ||
          (c.vehicle && c.vehicle.toLowerCase().replace(/[^a-z0-9]/g, '').includes(cleanSearch)) ||
          customerVehicles.some(v => v.number.toLowerCase().replace(/[^a-z0-9]/g, '').includes(cleanSearch));
        return matchStatus && matchSearch;
      });

      setCustomersList(filtered);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomersList();
  }, [filterStatus, searchText]);

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await apiClient.put(`/admin/customers/${id}/status`, { status: newStatus.toUpperCase() });
      message.success(`Customer status updated to ${newStatus}`);
      fetchCustomersList();
      if (selectedCustomer && selectedCustomer.id === id) {
        setSelectedCustomer({ ...selectedCustomer, status: newStatus });
      }
    } catch (err) {
      console.warn("Backend status update failed, shifting state locally:", err.message);
      // Fallback local update
      setCustomersList(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c));
      if (selectedCustomer && selectedCustomer.id === id) {
        setSelectedCustomer({ ...selectedCustomer, status: newStatus });
      }
      message.success(`[Mock] Customer status updated to ${newStatus}`);
    }
  };

  const handleDeleteCustomer = (id) => {
    Modal.confirm({
      title: 'Permanently Delete Account',
      content: 'Are you sure you want to permanently delete this customer profile? This action is destructive and cannot be undone.',
      okText: 'Delete Account',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          await apiClient.delete(`/admin/customers/${id}`);
          message.success('Customer profile deleted successfully.');
          fetchCustomersList();
          setSelectedCustomer(null);
        } catch (err) {
          console.warn("Backend delete request failed, falling back locally:", err.message);
          setCustomersList(prev => prev.filter(c => c.id !== id));
          message.success('[Mock] Customer profile deleted.');
          setSelectedCustomer(null);
        }
      }
    });
  };

  const filteredCustomers = customersList.filter(c => {
    const vehicles = getCustomerVehicles(c.email);
    if (vehicleFilter === 'all') return true;
    if (vehicleFilter === 'four_wheeler') {
      return vehicles.some(v => v.type === 'car' || v.type === 'ev');
    }
    if (vehicleFilter === 'two_wheeler') {
      return vehicles.some(v => v.type === 'scooty' || v.type === 'bike');
    }
    return true;
  });

  const getLatestActivityTime = (email) => {
    const activities = getCustomerActivities(email);
    if (activities.length === 0) return 0;
    return new Date(activities[0].date).getTime();
  };

  const sortedCustomers = [...filteredCustomers].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.joinDate).getTime() - new Date(a.joinDate).getTime();
    }
    if (sortBy === 'oldest') {
      return new Date(a.joinDate).getTime() - new Date(b.joinDate).getTime();
    }
    if (sortBy === 'recently_active') {
      return getLatestActivityTime(b.email) - getLatestActivityTime(a.email);
    }
    if (sortBy === 'name_az') {
      return a.name.localeCompare(b.name);
    }
    if (sortBy === 'name_za') {
      return b.name.localeCompare(a.name);
    }
    return 0;
  });

  const handleResetFilters = () => {
    setSearchText("");
    setFilterStatus("all");
    setVehicleFilter("all");
    setSortBy("newest");
  };

  const counts = {
    all: filteredCustomers.length,
    active: filteredCustomers.filter((c) => c.status === "active").length,
    blocked: filteredCustomers.filter((c) => c.status === "inactive" || c.status === "suspended" || c.status === "blocked").length,
  };

  const columns = [
    {
      title: '#',
      key: 'idx',
      render: (_, __, idx) => <span className="font-mono text-slate-400 text-xs">{idx + 1}</span>,
    },
    {
      title: 'Customer',
      key: 'customer',
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-green-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            {record.name[0]}
          </div>
          <div>
            <p className="font-bold text-slate-800 text-sm mb-0.5 font-sans">{record.name}</p>
            <p className="text-[10px] text-slate-400 mb-0 font-sans">{record.id} · Joined {record.joinDate}</p>
          </div>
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
      title: 'City',
      dataIndex: 'city',
      key: 'city',
      className: 'text-sm text-slate-700 font-sans',
    },
    {
      title: 'Total Vehicles',
      key: 'vehicle',
      render: (_, record) => {
        const vehicles = getCustomerVehicles(record.email);
        const fourWheelers = vehicles.filter(v => v.type === 'car' || v.type === 'ev');
        const twoWheelers = vehicles.filter(v => v.type === 'scooty' || v.type === 'bike');
        return (
          <div>
            <p className="font-bold text-slate-700 text-xs mb-0.5 font-sans">
              {vehicles.length} {vehicles.length === 1 ? 'Vehicle' : 'Vehicles'}
            </p>
            <p className="text-[10px] text-slate-400 mb-0 font-sans">
              {fourWheelers.length} Four-Wheeler{fourWheelers.length !== 1 ? 's' : ''} · {twoWheelers.length} Two-Wheeler{twoWheelers.length !== 1 ? 's' : ''}
            </p>
          </div>
        );
      },
    },
    {
      title: 'Spend Total',
      key: 'spend',
      className: 'font-mono font-semibold text-slate-800 text-sm',
      render: (_, record) => <span>₹{record.spend.toLocaleString()}</span>,
    },
    {
      title: 'Account Status',
      key: 'status',
      render: (_, record) => <StatusBadge status={record.status} />,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
          <Button
            type="primary"
            onClick={() => setSelectedCustomer(record)}
            size="small"
            icon={<EyeOutlined />}
            className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] hover:border-[#0c3278] rounded-lg text-xs font-semibold flex items-center"
          >
            View
          </Button>
          {record.status === "active" ? (
            <Button
              danger
              icon={<StopOutlined />}
              onClick={() => handleUpdateStatus(record.id, "suspended")}
              size="small"
              className="rounded-lg text-xs font-semibold flex items-center"
            >
              Suspend
            </Button>
          ) : (
            <Button
              onClick={() => handleUpdateStatus(record.id, "active")}
              size="small"
              icon={<CheckCircleOutlined />}
              className="bg-green-600 hover:bg-green-700 border-green-600 hover:border-green-700 text-white rounded-lg text-xs font-semibold flex items-center"
            >
              Activate
            </Button>
          )}
          <Button
            danger
            type="primary"
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteCustomer(record.id)}
            size="small"
            className="rounded-lg text-xs font-semibold flex items-center bg-red-600 hover:bg-red-700 border-red-600"
          />
        </div>
      ),
    },
  ];

  if (selectedCustomer) {
    return (
      <CustomerDetail
        customer={selectedCustomer}
        onBack={() => setSelectedCustomer(null)}
        onUpdateStatus={handleUpdateStatus}
        onDelete={handleDeleteCustomer}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 font-sans tracking-tight mb-0.5" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Customer Management
          </h1>
          <p className="text-slate-400 text-sm mb-0 font-medium">Manage and audit registered customer profiles and vehicle logs</p>
        </div>
        <Button 
          type="default" 
          icon={<ReloadOutlined />} 
          onClick={fetchCustomersList}
          className="rounded-xl flex items-center font-sans font-semibold border-slate-200 text-slate-600 shadow-sm"
        >
          Refresh Ledger
        </Button>
      </div>

      {/* KPI Cards */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={12}>
          <KpiCard
            label="Total Customers"
            value={counts.all.toString()}
            icon={UserOutlined}
            color="#0F3D91"
            onClick={() => setFilterStatus("all")}
          />
        </Col>
        <Col xs={24} sm={12} md={12}>
          <KpiCard
            label="Active Customers"
            value={counts.active.toString()}
            icon={CheckCircleOutlined}
            color="#16A34A"
            onClick={() => setFilterStatus("active")}
          />
        </Col>
      </Row>

      {/* Search and Filters Toolbar */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap gap-3 items-stretch lg:items-center w-full bg-white p-3 rounded-xl border border-slate-200/80 shadow-sm">
        {/* Large Search Box */}
        <div className="w-full sm:w-[48%] lg:w-[45%] flex-shrink-0">
          <Input
            prefix={<SearchOutlined className="text-slate-400 mr-2 text-base" />}
            placeholder="Search by Name, Email, Phone Number or Vehicle Number..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            size="large"
            className="h-10 rounded-xl font-sans border-slate-200 hover:border-[#0F3D91] focus:border-[#0F3D91] transition-all"
          />
        </div>

        {/* Vehicle Filter */}
        <div className="w-full sm:w-[48%] lg:w-[16%] flex-grow relative flex items-center border border-slate-200 hover:border-[#0F3D91] focus-within:border-[#0F3D91] focus-within:ring-2 focus-within:ring-blue-100/50 rounded-xl px-3 bg-white h-10 transition-all cursor-pointer">
          <span className="text-slate-400 text-xs font-bold mr-1 whitespace-nowrap font-sans uppercase tracking-wider">Vehicle Type:</span>
          <Select
            value={vehicleFilter}
            onChange={setVehicleFilter}
            bordered={false}
            className="flex-grow font-sans font-semibold text-slate-700 text-sm -ml-2 h-full flex items-center"
            popupClassName="font-sans"
            options={[
              { value: 'all', label: 'All Vehicles' },
              { value: 'two_wheeler', label: 'Two Wheeler' },
              { value: 'four_wheeler', label: 'Four Wheeler' },
            ]}
          />
        </div>

        {/* Status Filter */}
        <div className="w-full sm:w-[31%] lg:w-[13%] flex-grow relative flex items-center border border-slate-200 hover:border-[#0F3D91] focus-within:border-[#0F3D91] focus-within:ring-2 focus-within:ring-blue-100/50 rounded-xl px-3 bg-white h-10 transition-all cursor-pointer">
          <span className="text-slate-400 text-xs font-bold mr-1 whitespace-nowrap font-sans uppercase tracking-wider">Status:</span>
          <Select
            value={filterStatus}
            onChange={setFilterStatus}
            bordered={false}
            className="flex-grow font-sans font-semibold text-slate-700 text-sm -ml-2 h-full flex items-center"
            popupClassName="font-sans"
            options={[
              { value: 'all', label: 'All' },
              { value: 'active', label: 'Active' },
              { value: 'suspended', label: 'Suspended' },
              { value: 'blocked', label: 'Blocked' },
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
              { value: 'recently_active', label: 'Recently Active' },
              { value: 'name_az', label: 'Name A–Z' },
              { value: 'name_za', label: 'Name Z–A' },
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

      {/* Result Metrics */}
      <p className="text-xs text-slate-400 font-medium">
        Showing <span className="font-semibold text-slate-700">{filteredCustomers.length}</span> customer accounts
        {searchText && (
          <> matching "<span className="text-[#0F3D91] font-semibold">{searchText}</span>"</>
        )}
      </p>

      {/* Data Table */}
      <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: 0 } }}>
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-3">
            <Spin />
            <span className="text-xs text-slate-400 font-sans font-medium">Fetching accounts ledger...</span>
          </div>
        ) : customersList.length === 0 ? (
          <div className="py-12">
            <Empty description="No customer records match active filters" />
          </div>
        ) : (
          <Table
            columns={columns}
            dataSource={sortedCustomers}
            rowKey="id"
            onRow={(record) => ({
              onClick: () => setSelectedCustomer(record),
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
    </div>
  );
}

// ─── Sub-Component: Customer Detail Panel ───
function CustomerDetail({ customer, onBack, onUpdateStatus, onDelete }) {
  const [activeTab, setActiveTab] = useState("profile");

  return (
    <div className="space-y-6">
      {/* Return Navigation */}
      <div>
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-[#0F3D91] border-0 bg-transparent cursor-pointer font-bold font-sans transition-colors focus:outline-none"
        >
          <LeftOutlined style={{ fontSize: '13px' }} />
          Back to Customers list
        </button>
      </div>

      {/* Header Panel */}
      <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: '24px' } }}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-green-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
              {customer.name[0]}
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-xl font-bold text-slate-800 font-sans mb-0" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  {customer.name}
                </h2>
                <StatusBadge status={customer.status} />
              </div>
              <div className="flex items-center gap-4 mt-2 text-xs text-slate-400 flex-wrap font-sans font-medium">
                <span className="flex items-center gap-1">
                  <MailOutlined />
                  {customer.email}
                </span>
                <span className="flex items-center gap-1">
                  <PhoneOutlined />
                  {customer.mobile}
                </span>
                <span className="flex items-center gap-1">
                  <EnvironmentOutlined />
                  {customer.city}
                </span>
                <span className="flex items-center gap-1">
                  <CalendarOutlined />
                  Joined {customer.joinDate} · ID: {customer.id}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {customer.status === "active" ? (
              <Button
                danger
                icon={<StopOutlined />}
                onClick={() => onUpdateStatus(customer.id, "suspended")}
                className="rounded-xl font-semibold shadow-sm h-10 px-5 font-sans flex items-center"
              >
                Suspend Customer
              </Button>
            ) : (
              <Button
                type="primary"
                icon={<CheckCircleOutlined />}
                onClick={() => onUpdateStatus(customer.id, "active")}
                className="bg-green-600 hover:bg-green-700 border-green-600 hover:border-green-700 rounded-xl font-semibold shadow-sm h-10 px-5 font-sans flex items-center"
              >
                Activate Customer
              </Button>
            )}
            <Button
              danger
              type="primary"
              icon={<DeleteOutlined />}
              onClick={() => onDelete(customer.id)}
              className="rounded-xl font-semibold shadow-sm h-10 px-4 font-sans flex items-center bg-red-600 hover:bg-red-700 border-red-600"
            />
          </div>
        </div>
      </Card>

      {/* Overview stats */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12}>
          <KpiCard
            label="Total Spend"
            value={`₹${customer.spend.toLocaleString()}`}
            icon={DollarOutlined}
            color="#16A34A"
          />
        </Col>
        <Col xs={24} sm={12}>
          <KpiCard
            label="Registered Vehicles"
            value={getCustomerVehicles(customer.email).length.toString()}
            icon={CarOutlined}
            color="#8B5CF6"
          />
        </Col>
      </Row>

      {/* Tabs Layout */}
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        type="card"
        className="customer-detail-tabs font-sans"
        items={[
          {
            key: 'profile',
            label: 'Profile Info',
            children: (
              <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: '24px' } }}>
                <h3 className="font-bold text-slate-800 text-base mb-6 font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  Personal Information
                </h3>
                <Row gutter={[24, 24]}>
                  {[
                    ["Full Name", customer.name],
                    ["Email Address", customer.email],
                    ["Mobile Number", customer.mobile],
                    ["City", customer.city],
                    ["Member Since", customer.joinDate],
                    ["Account Status", customer.status === "active" ? "Active" : "Blocked/Suspended"],
                    ["Full Address", customer.address || `${customer.city}, India`]
                  ].map(([k, v]) => (
                    <Col xs={24} sm={12} key={k}>
                      <div className="font-sans border-b border-slate-50 pb-3">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">{k}</p>
                        <p className="font-semibold text-slate-700 text-sm mb-0 leading-relaxed">{v}</p>
                      </div>
                    </Col>
                  ))}
                </Row>
              </Card>
            )
          },
          {
            key: 'vehicle',
            label: 'Vehicle Info',
            children: (
              <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: '24px' } }}>
                <h3 className="font-bold text-slate-800 text-base mb-6 font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  Vehicle Information
                </h3>
                <div className="space-y-6">
                  {getCustomerVehicles(customer.email).map((veh, index) => (
                    <div key={veh.id || index} className="p-5 border border-slate-100 rounded-2xl bg-slate-50/30">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-[#0F3D91] flex items-center justify-center flex-shrink-0">
                          <CarOutlined className="text-white text-2xl" />
                        </div>
                        <div>
                          <p className="font-bold text-base text-slate-800 font-mono mb-0.5 leading-none">{veh.number}</p>
                          <p className="text-slate-400 text-xs mb-0 font-sans font-semibold">{veh.brand} {veh.model} · {veh.year || 'N/A'}</p>
                        </div>
                      </div>
                      <Row gutter={[16, 16]}>
                        {[
                          ["Vehicle Plate No", veh.number],
                          ["Brand Name", veh.brand],
                          ["Model Series", veh.model],
                          ["Fuel Category", veh.fuel],
                          ["Manufacturing Year", veh.year || 'N/A'],
                          ["Vehicle Category", veh.type === 'car' || veh.type === 'ev' ? 'Four Wheeler' : 'Two Wheeler']
                        ].map(([k, v]) => (
                          <Col xs={12} sm={8} key={k}>
                            <div className="font-sans border-b border-slate-100/50 pb-2">
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">{k}</p>
                              <p className="font-semibold text-slate-700 text-xs mb-0">{v}</p>
                            </div>
                          </Col>
                        ))}
                      </Row>
                    </div>
                  ))}
                </div>
              </Card>
            )
          },
          {
            key: 'activity',
            label: 'Customer-App Activity',
            children: (
              <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: '24px' } }}>
                <h3 className="font-bold text-slate-800 text-base mb-6 font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  Customer-App Synchronized Activity & History Logs
                </h3>
                <div className="space-y-3">
                  {getCustomerActivities(customer.email).map(act => (
                    <div key={act.id} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl hover:bg-blue-50/10 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-100/60 flex items-center justify-center text-[#0F3D91] font-bold text-sm font-sans flex-shrink-0">
                          {act.category === 'Fuel' ? '⛽' : act.category === 'Service & Maintenance' ? '🔧' : '📝'}
                        </div>
                        <div>
                          <p className="font-bold text-slate-700 text-sm mb-0.5 font-sans">{act.category} - {act.vehicleName}</p>
                          <p className="text-xs text-slate-400 font-sans font-semibold mb-1">{act.vendor} · {act.date}</p>
                          <p className="text-[11px] text-slate-500 font-sans font-medium mb-0">
                            {act.description}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-slate-800 font-sans mb-1">₹{act.amount.toLocaleString()}</p>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-green-50 text-green-700 border border-green-100 uppercase tracking-wide">
                          {act.status}
                        </span>
                        <p className="text-[10px] text-slate-400 font-mono mt-1 mb-0">#{act.id}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )
          },
          {
            key: 'documents',
            label: 'Documents',
            children: (
              <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: '24px' } }}>
                <h3 className="font-bold text-slate-800 text-base mb-6 font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  Synchronized Verification Documents
                </h3>
                <Row gutter={[16, 16]}>
                  {getCustomerDocuments(customer.email, customer.name).map((doc, idx) => (
                    <Col xs={24} sm={12} md={8} key={idx}>
                      <div className="border border-slate-100 rounded-2xl p-5 bg-slate-50/50 group hover:bg-slate-50 transition-all flex flex-col justify-between h-full">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide font-sans">{doc.category}</span>
                            <span className="text-xs text-green-600 font-semibold flex items-center gap-1 font-sans">
                              <CheckOutlined />
                              {doc.status}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-slate-700 mb-1 font-sans">{doc.label}</p>
                          <p className="text-xs text-slate-500 font-mono mb-2">No: {doc.number}</p>
                        </div>
                        <div className="pt-3 border-t border-slate-100 mt-2 flex items-center justify-between">
                          <span className="text-[10px] text-slate-400 font-sans">Expiry: {doc.expiry}</span>
                          <span className="text-[11px] text-[#0F3D91] hover:underline cursor-pointer font-sans font-bold">
                            View {doc.file.split('.').pop().toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </Col>
                  ))}
                </Row>
              </Card>
            )
          },
          {
            key: 'challans',
            label: 'Traffic Challans',
            children: (
              <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: '24px' } }}>
                <h3 className="font-bold text-slate-800 text-base mb-6 font-sans" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  Traffic Challan Governance & Payment Status
                </h3>
                {(() => {
                  const challans = getCustomerChallans(customer.email);
                  const pending = challans.filter(c => c.status === 'Pending');
                  const paid = challans.filter(c => c.status === 'Paid');
                  const pendingAmount = pending.reduce((sum, c) => sum + c.amount, 0);
                  
                  return (
                    <div className="space-y-6">
                      <Row gutter={[16, 16]}>
                        <Col xs={8}>
                          <div className="bg-amber-50/55 border border-amber-100 rounded-xl p-3 text-center">
                            <p className="text-[10px] font-bold text-amber-500 uppercase tracking-wide mb-1 font-sans">Pending Challans</p>
                            <p className="text-xl font-extrabold text-amber-700 font-sans mb-0">{pending.length}</p>
                          </div>
                        </Col>
                        <Col xs={8}>
                          <div className="bg-green-50/55 border border-green-100 rounded-xl p-3 text-center">
                            <p className="text-[10px] font-bold text-green-500 uppercase tracking-wide mb-1 font-sans">Paid Challans</p>
                            <p className="text-xl font-extrabold text-green-700 font-sans mb-0">{paid.length}</p>
                          </div>
                        </Col>
                        <Col xs={8}>
                          <div className="bg-red-50/55 border border-red-100 rounded-xl p-3 text-center">
                            <p className="text-[10px] font-bold text-red-500 uppercase tracking-wide mb-1 font-sans">Pending Amount</p>
                            <p className="text-xl font-extrabold text-red-700 font-sans mb-0">₹{pendingAmount.toLocaleString()}</p>
                          </div>
                        </Col>
                      </Row>
                      
                      <div className="space-y-3">
                        {challans.length === 0 ? (
                          <p className="text-slate-400 text-sm text-center py-8 font-sans font-medium">No challans logged for this customer profile.</p>
                        ) : (
                          challans.map(c => (
                            <div key={c.id} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl hover:bg-blue-50/10 transition-colors">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-red-100/60 flex items-center justify-center text-red-600 font-bold text-sm font-sans flex-shrink-0">
                                  🚔
                                </div>
                                <div className="min-w-0">
                                  <p className="font-bold text-slate-700 text-sm mb-0.5 font-sans truncate">{c.violation} - {c.vehicleNumber}</p>
                                  <p className="text-xs text-slate-400 font-sans font-semibold mb-1 truncate">{c.location} · {c.date}</p>
                                  <p className="text-[11px] text-slate-500 font-sans font-medium mb-0 leading-relaxed">{c.description}</p>
                                </div>
                              </div>
                              <div className="text-right flex-shrink-0 ml-4">
                                <p className="font-bold text-slate-800 font-sans mb-1">₹{c.amount.toLocaleString()}</p>
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide ${
                                  c.status === 'Pending' ? 'bg-amber-50 text-amber-700 border border-amber-100' : 'bg-green-50 text-green-700 border border-green-100'
                                }`}>
                                  {c.status}
                                </span>
                                <p className="text-[10px] text-slate-400 font-mono mt-1 mb-0">#{c.id}</p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })()}
              </Card>
            )
          }
        ]}
      />
    </div>
  );
}
