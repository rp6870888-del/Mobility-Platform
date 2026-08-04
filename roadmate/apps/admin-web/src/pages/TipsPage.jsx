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
  Select,
  Popconfirm,
  message,
  Spin,
  Empty,
  Tabs,
  Tooltip,
  Divider,
  Timeline,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  SearchOutlined,
  CheckCircleOutlined,
  EyeOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  UserOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import apiClient from '../services/apiClient';
import KpiCard from '../components/common/KpiCard';

const demoTips = [
  // --- SUPER ADMIN INITIATED ---
  {
    id: "T001",
    title: "Engine Oil Maintenance Guide",
    category: "Engine",
    shortDescription: "Regularly replacing engine oil reduces friction, prevents wear, and extends engine lifespan.",
    detailedContent: "Always use the recommended grade of engine oil for your vehicle. Changing the oil filter at the same time ensures contaminants are completely removed. For most cars and bikes, this change should happen every 5,000 km or 6 months to maintain peak internal engine efficiency.",
    thumbnailImage: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=200",
    coverImage: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=800",
    tags: ["Engine", "Oil Change", "Lubrication"],
    status: "Published",
    vendorId: "Super Admin",
    source: "Super Admin",
    submittedBy: "Super Admin",
    vehicleType: "Both",
    priority: "High",
    visibility: "Public",
    createdDate: "2026-07-20",
    lastUpdated: "2026-07-25",
    analytics: { views: 1200, likes: 45 },
    reviewerNotes: "",
    statusHistory: [
      { status: "Draft", date: "2026-07-20", note: "Initial draft created" },
      { status: "Published", date: "2026-07-25", note: "Approved and published directly by admin" }
    ]
  },
  {
    id: "T002",
    title: "Battery Safety Tips",
    category: "Battery",
    shortDescription: "Prevent hard-starting issues and corroded terminals with standard monthly cleanups.",
    detailedContent: "A build-up of white or green powdery lead sulfate on battery terminals restricts electric current flow, causing starting issues. Clean terminals with a stiff wire brush and a mixture of baking soda and water, then coat with petroleum jelly to prevent rust.",
    thumbnailImage: "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=200",
    coverImage: "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=800",
    tags: ["Battery", "Electrical", "Preventive"],
    status: "Published",
    vendorId: "Super Admin",
    source: "Super Admin",
    submittedBy: "Super Admin",
    vehicleType: "Both",
    priority: "High",
    visibility: "Public",
    createdDate: "2026-07-18",
    lastUpdated: "2026-07-24",
    analytics: { views: 950, likes: 38 },
    reviewerNotes: "",
    statusHistory: [
      { status: "Draft", date: "2026-07-18", note: "Draft finalized" },
      { status: "Published", date: "2026-07-24", note: "Published by admin" }
    ]
  },
  {
    id: "T003",
    title: "Monsoon Vehicle Checklist",
    category: "General",
    shortDescription: "Prepare your vehicle for heavy rains by inspecting wipers, tread depth, and brakes.",
    detailedContent: "Ensure your wipers are streak-free and replace them if needed. Test all external lights, keep your windshield washer fluid topped up, and check brake responsiveness. Worn-out tyre treads can cause hydroplaning on wet surfaces; maintain at least 2mm tread depth.",
    thumbnailImage: "https://images.unsplash.com/photo-1508873699372-7aeab60b44ab?w=200",
    coverImage: "https://images.unsplash.com/photo-1508873699372-7aeab60b44ab?w=800",
    tags: ["Rain", "Monsoon", "Safety", "Checklist"],
    status: "Published",
    vendorId: "Super Admin",
    source: "Super Admin",
    submittedBy: "Super Admin",
    vehicleType: "Both",
    priority: "High",
    visibility: "Public",
    createdDate: "2026-07-12",
    lastUpdated: "2026-07-22",
    analytics: { views: 880, likes: 34 },
    reviewerNotes: "",
    statusHistory: [
      { status: "Draft", date: "2026-07-12", note: "Initial draft created" },
      { status: "Published", date: "2026-07-22", note: "Published by admin" }
    ]
  },
  {
    id: "T004",
    title: "Brake Fluid Inspection Guide",
    category: "Brake",
    shortDescription: "Brake fluid absorbs water over time, causing rust and diminished stopping capability.",
    detailedContent: "Brake fluid is hygroscopic and absorbs ambient moisture, which lowers its boiling point and causes brake fade under heavy load. Flush the system and replace fluid every two years or 30,000 km to guarantee absolute stopping power when it matters most.",
    thumbnailImage: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=200",
    coverImage: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=800",
    tags: ["Brakes", "Safety", "Fluids"],
    status: "Published",
    vendorId: "Super Admin",
    source: "Super Admin",
    submittedBy: "Super Admin",
    vehicleType: "Both",
    priority: "Medium",
    visibility: "Public",
    createdDate: "2026-07-10",
    lastUpdated: "2026-07-15",
    analytics: { views: 670, likes: 18 },
    reviewerNotes: "",
    statusHistory: [
      { status: "Draft", date: "2026-07-10", note: "Draft created" },
      { status: "Published", date: "2026-07-15", note: "Published by admin" }
    ]
  },
  {
    id: "T005",
    title: "Increasing Fuel Economy Habits",
    category: "Fuel",
    shortDescription: "Eco-driving habits and maintenance tips to boost your mileage per litre.",
    detailedContent: "Fuel efficiency depends directly on driving behavior. Accelerate gently, avoid speeding, and turn off your engine during extended traffic halts. Additionally, remove heavy luggage from the boot and ensure clean spark plugs to optimize fuel combustion.",
    thumbnailImage: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=200",
    coverImage: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=800",
    tags: ["Mileage", "Fuel Economy", "Eco-Driving"],
    status: "Draft",
    vendorId: "Super Admin",
    source: "Super Admin",
    submittedBy: "Super Admin",
    vehicleType: "Four Wheeler",
    priority: "Medium",
    visibility: "Public",
    createdDate: "2026-07-08",
    lastUpdated: "2026-07-08",
    analytics: { views: 0, likes: 0 },
    reviewerNotes: "",
    statusHistory: [
      { status: "Draft", date: "2026-07-08", note: "Initial draft created" }
    ]
  },
  {
    id: "T006",
    title: "Emergency Roadside Kit Checklist",
    category: "General",
    shortDescription: "What to keep in your vehicle emergency kit for unexpected breakdowns.",
    detailedContent: "Being stranded on a highway is stressful and dangerous. Assemble an emergency kit comprising a reflective warning triangle, jumper cables, tyre inflator, flashlight, simple toolkit (screwdrivers, wrench, pliers), a small first aid kit, and bottled water.",
    thumbnailImage: "https://images.unsplash.com/photo-1506015391300-4802dc74de2e?w=200",
    coverImage: "https://images.unsplash.com/photo-1506015391300-4802dc74de2e?w=800",
    tags: ["Emergency", "Safety", "Roadside"],
    status: "Published",
    vendorId: "Super Admin",
    source: "Super Admin",
    submittedBy: "Super Admin",
    vehicleType: "Both",
    priority: "High",
    visibility: "Public",
    createdDate: "2026-07-02",
    lastUpdated: "2026-07-06",
    analytics: { views: 540, likes: 21 },
    reviewerNotes: "",
    statusHistory: [
      { status: "Draft", date: "2026-07-02", note: "Created by editor" },
      { status: "Published", date: "2026-07-06", note: "Approved and published" }
    ]
  },
  {
    id: "T007",
    title: "Checking Two-Wheeler Chain Slack",
    category: "General",
    shortDescription: "Inspect chain tension and lubricate regularly to protect sprockets and gear changes.",
    detailedContent: "A loose motorcycle chain can slip off the sprocket and lock the rear wheel. Correct drive chain slack is usually between 20 mm and 30 mm. Clean the chain with kerosene or specialized chain cleaner and apply high-viscosity lubricant every 500 km.",
    thumbnailImage: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=200",
    coverImage: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800",
    tags: ["Bike", "Chain Slack", "Lubrication"],
    status: "Archived",
    vendorId: "Super Admin",
    source: "Super Admin",
    submittedBy: "Super Admin",
    vehicleType: "Two Wheeler",
    priority: "Low",
    visibility: "Private",
    createdDate: "2026-06-25",
    lastUpdated: "2026-07-01",
    analytics: { views: 190, likes: 6 },
    reviewerNotes: "",
    statusHistory: [
      { status: "Draft", date: "2026-06-25", note: "Draft created" },
      { status: "Published", date: "2026-06-28", note: "Published live" },
      { status: "Archived", date: "2026-07-01", note: "Archived by admin" }
    ]
  },
  {
    id: "T008",
    title: "Understanding EV Thermal Control",
    category: "EV",
    shortDescription: "Essential radiator coolant and cooling fan inspections for high-voltage EV battery packs.",
    detailedContent: "Electric vehicles use active liquid cooling loops to regulate cell temperatures. Regularly check coolant levels in the dedicated EV reservoir. Ensure the front cooling radiator intake is clear of leaves or trash to prevent thermal throttling during charging.",
    thumbnailImage: "https://images.unsplash.com/photo-1563720223185-11003d516935?w=200",
    coverImage: "https://images.unsplash.com/photo-1563720223185-11003d516935?w=800",
    tags: ["EV", "Thermal", "Cooling"],
    status: "Draft",
    vendorId: "Super Admin",
    source: "Super Admin",
    submittedBy: "Super Admin",
    vehicleType: "Both",
    priority: "High",
    visibility: "Public",
    createdDate: "2026-07-25",
    lastUpdated: "2026-07-25",
    analytics: { views: 0, likes: 0 },
    reviewerNotes: "",
    statusHistory: [
      { status: "Draft", date: "2026-07-25", note: "Draft created" }
    ]
  },

  // --- VENDOR INITIATED ---
  {
    id: "T009",
    title: "Premium Car Wash Guide",
    category: "Washing",
    shortDescription: "A professional step-by-step guide to washing your vehicle without causing micro-scratches.",
    detailedContent: "Always use the two-bucket wash method: one bucket containing soap solution, and another filled with clean water to rinse your mitt. Utilize a soft microfibre washing mitt rather than standard sponges, and dry with a plush microfibre towel. Avoid direct sunlight during the wash to prevent water spots.",
    thumbnailImage: "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=200",
    coverImage: "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=800",
    tags: ["Car Wash", "Detailing", "Paint Protection"],
    status: "Published",
    vendorId: "vendor-1",
    source: "Vendor",
    submittedBy: "Crystal Car Wash",
    vendorInfo: { name: "Crystal Car Wash", email: "wash@crystal.com", phone: "+91 98765 44210" },
    vehicleType: "Both",
    priority: "Medium",
    visibility: "Public",
    createdDate: "2026-07-15",
    lastUpdated: "2026-07-20",
    analytics: { views: 480, likes: 64 },
    reviewerNotes: "Approved - high quality content and clear instructions.",
    statusHistory: [
      { status: "Draft", date: "2026-07-15", note: "Submitted by vendor" },
      { status: "Pending Review", date: "2026-07-16", note: "Queued for audit" },
      { status: "Approved", date: "2026-07-19", note: "Audit completed successfully" },
      { status: "Published", date: "2026-07-20", note: "Published live" }
    ]
  },
  {
    id: "T010",
    title: "Ceramic Coating Benefits",
    category: "Washing",
    shortDescription: "Understand why nano-ceramic coating is superior to traditional waxing for paint protection.",
    detailedContent: "Nano-ceramic coatings form a permanent chemical bond with the vehicle's paint, creating a highly hydrophobic shield. This protection repels water, mud, acid rain, and bird droppings, and prevents oxidation. It lasts between 2 to 5 years, far exceeding wax durability.",
    thumbnailImage: "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=200",
    coverImage: "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=800",
    tags: ["Ceramic", "Paint Protection", "Detailing"],
    status: "Pending Review",
    vendorId: "vendor-1",
    source: "Vendor",
    submittedBy: "Crystal Car Wash",
    vendorInfo: { name: "Crystal Car Wash", email: "wash@crystal.com", phone: "+91 98765 44210" },
    vehicleType: "Both",
    priority: "High",
    visibility: "Public",
    createdDate: "2026-07-22",
    lastUpdated: "2026-07-22",
    analytics: { views: 0, likes: 0 },
    reviewerNotes: "",
    statusHistory: [
      { status: "Draft", date: "2026-07-21", note: "Created by partner" },
      { status: "Pending Review", date: "2026-07-22", note: "Submitted to admin for approval" }
    ]
  },
  {
    id: "T011",
    title: "EV Charging Best Practices",
    category: "EV",
    shortDescription: "A guide by Nair Battery Solutions to optimize range and prevent battery swelling.",
    detailedContent: "Ensure you charge your electric vehicle in a shaded area during summer to avoid extreme temperatures. Keep battery levels between 20% and 80% to avoid chemical stresses, and restrict DC fast charging sessions to once a week. Check high-voltage wiring for any visual insulation wear.",
    thumbnailImage: "https://images.unsplash.com/photo-1563720223185-11003d516935?w=200",
    coverImage: "https://images.unsplash.com/photo-1563720223185-11003d516935?w=800",
    tags: ["EV", "Charging", "Battery Health"],
    status: "Published",
    vendorId: "vendor-2",
    source: "Vendor",
    submittedBy: "Nair Battery Solutions",
    vendorInfo: { name: "Nair Battery Solutions", email: "nair@battery.com", phone: "+91 98765 45210" },
    vehicleType: "Both",
    priority: "High",
    visibility: "Public",
    createdDate: "2026-07-12",
    lastUpdated: "2026-07-18",
    analytics: { views: 524, likes: 89 },
    reviewerNotes: "Approved - covers critical safety tips for EVs.",
    statusHistory: [
      { status: "Draft", date: "2026-07-12", note: "Draft submitted" },
      { status: "Pending Review", date: "2026-07-14", note: "Pending audit" },
      { status: "Approved", date: "2026-07-17", note: "Approved" },
      { status: "Published", date: "2026-07-18", note: "Published live" }
    ]
  },
  {
    id: "T012",
    title: "Tyre Rotation Tips",
    category: "Tyre",
    shortDescription: "Extending the life of front and rear tyres with strategic rotation schedules.",
    detailedContent: "For front-wheel drive cars, move front tyres straight back, and move rear tyres to opposite front corners. Conduct this rotation every 10,000 km. It balances tread depth across all tyres, ensuring uniform braking grip and preventing tread cupping.",
    thumbnailImage: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=200",
    coverImage: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800",
    tags: ["Tyres", "Rotation", "Treads"],
    status: "Pending Review",
    vendorId: "vendor-3",
    source: "Vendor",
    submittedBy: "Kumar Auto Works",
    vendorInfo: { name: "Kumar Auto Works", email: "kumar@autoworks.com", phone: "+91 98765 46210" },
    vehicleType: "Four Wheeler",
    priority: "Medium",
    visibility: "Public",
    createdDate: "2026-07-24",
    lastUpdated: "2026-07-24",
    analytics: { views: 0, likes: 0 },
    reviewerNotes: "",
    statusHistory: [
      { status: "Draft", date: "2026-07-23", note: "Draft finalized" },
      { status: "Pending Review", date: "2026-07-24", note: "Submitted for moderation" }
    ]
  },
  {
    id: "T013",
    title: "Interior Cleaning Guide",
    category: "Washing",
    shortDescription: "A sanitization checklist for dashboards, steering wheels, and fabric upholstery.",
    detailedContent: "Vacuum all loose dirt from carpet crevices. Clean dashboard plastic with a soft microfibre towel and specialized UV-protectant interior detailer. For fabric seats, apply upholstery shampoo and vacuum dry. Clean the steering wheel thoroughly as it harbors the most bacteria.",
    thumbnailImage: "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=200",
    coverImage: "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=800",
    tags: ["Upholstery", "Sanitization", "Interior"],
    status: "Approved",
    vendorId: "vendor-1",
    source: "Vendor",
    submittedBy: "Crystal Car Wash",
    vendorInfo: { name: "Crystal Car Wash", email: "wash@crystal.com", phone: "+91 98765 44210" },
    vehicleType: "Both",
    priority: "Medium",
    visibility: "Public",
    createdDate: "2026-07-14",
    lastUpdated: "2026-07-16",
    analytics: { views: 180, likes: 12 },
    reviewerNotes: "Approved. Ready for publishing in next newsletter wave.",
    statusHistory: [
      { status: "Draft", date: "2026-07-14", note: "Created by vendor" },
      { status: "Pending Review", date: "2026-07-15", note: "Submitted" },
      { status: "Approved", date: "2026-07-16", note: "Approved by moderator" }
    ]
  },
  {
    id: "T014",
    title: "Troubleshooting ABS Brake Lights",
    category: "Brake",
    shortDescription: "What it means when the anti-lock braking system alert stays lit on your screen.",
    detailedContent: "An active ABS warning light means the anti-lock brake computer has logged a diagnostic trouble code, often caused by dirty wheel speed sensors or low brake fluid. Your standard brakes will still operate, but emergency anti-skid modulation will be inactive. Schedule diagnostics immediately.",
    thumbnailImage: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=200",
    coverImage: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=800",
    tags: ["ABS", "Brakes", "Electrical"],
    status: "Rejected",
    vendorId: "vendor-3",
    source: "Vendor",
    submittedBy: "Kumar Auto Works",
    vendorInfo: { name: "Kumar Auto Works", email: "kumar@autoworks.com", phone: "+91 98765 46210" },
    vehicleType: "Both",
    priority: "High",
    visibility: "Public",
    createdDate: "2026-07-08",
    lastUpdated: "2026-07-10",
    analytics: { views: 0, likes: 0 },
    reviewerNotes: "Rejected - content contains inaccurate details about driving safety. ABS warning light warrants immediate towing in case of companion warning indicators.",
    statusHistory: [
      { status: "Draft", date: "2026-07-08", note: "Created by partner" },
      { status: "Pending Review", date: "2026-07-09", note: "Submitted" },
      { status: "Rejected", date: "2026-07-10", note: "Rejected by moderator due to safety inaccuracy" }
    ]
  },
  {
    id: "T015",
    title: "Motorcycle Sprocket Wear Inspection",
    category: "General",
    shortDescription: "How to identify worn sprockets and when to replace sprockets and chain together.",
    detailedContent: "Inspect sprocket teeth for hooked, sharp, or chipped profiles. If sprocket teeth look like shark fins, replace them. Drive chains stretch and wear down with the sprockets, so you must always replace the chain and both front/rear sprockets as a matched set.",
    thumbnailImage: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=200",
    coverImage: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800",
    tags: ["Bike", "Chain", "Sprockets"],
    status: "Pending Review",
    vendorId: "vendor-3",
    source: "Vendor",
    submittedBy: "Kumar Auto Works",
    vendorInfo: { name: "Kumar Auto Works", email: "kumar@autoworks.com", phone: "+91 98765 46210" },
    vehicleType: "Two Wheeler",
    priority: "High",
    visibility: "Public",
    createdDate: "2026-07-26",
    lastUpdated: "2026-07-26",
    analytics: { views: 0, likes: 0 },
    reviewerNotes: "",
    statusHistory: [
      { status: "Draft", date: "2026-07-25", note: "Draft completed" },
      { status: "Pending Review", date: "2026-07-26", note: "Submitted for approval" }
    ]
  },
  {
    id: "T016",
    title: "Diagnostic Check for Spark Plugs",
    category: "General",
    shortDescription: "A brief guide on inspecting spark plug colors to diagnose rich or lean combustion.",
    detailedContent: "A healthy spark plug has light tan or grey deposits. Heavy carbon soot indicates a rich fuel-air mixture, whereas dry white scaling indicates a lean mixture. Clean carbon deposits with a wire brush or replace the plug entirely every 12,000 km.",
    thumbnailImage: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=200",
    coverImage: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800",
    tags: ["Spark Plug", "Ignition", "Bike"],
    status: "Draft",
    vendorId: "vendor-3",
    source: "Vendor",
    submittedBy: "Kumar Auto Works",
    vendorInfo: { name: "Kumar Auto Works", email: "kumar@autoworks.com", phone: "+91 98765 46210" },
    vehicleType: "Two Wheeler",
    priority: "Medium",
    visibility: "Private",
    createdDate: "2026-07-27",
    lastUpdated: "2026-07-27",
    analytics: { views: 0, likes: 0 },
    reviewerNotes: "Requested changes - please provide standard socket sizes.",
    statusHistory: [
      { status: "Draft", date: "2026-07-27", note: "Draft created" }
    ]
  }
];

export default function TipsPage() {
  const [tips, setTips] = useState(demoTips);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('ALL');
  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [vehicleFilter, setVehicleFilter] = useState('all');

  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [editingTip, setEditingTip] = useState(null);
  const [showPreviewModal, setShowPreviewModal] = useState(null);
  const [moderationModal, setModerationModal] = useState(null); // { tip, action: 'reject' | 'request_changes' }

  const [form] = Form.useForm();
  const [moderationForm] = Form.useForm();

  // Load merged database state
  const fetchTips = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('/services/vendor-full-profile');
      if (response.data && response.data.success && response.data.data?.tips) {
        const syncedVendorTips = response.data.data.tips.map(t => ({
          ...t,
          source: 'Vendor',
          submittedBy: t.submittedBy || t.vendorInfo?.name || t.vendorId || 'Partner Vendor',
          statusHistory: t.statusHistory || [
            { status: t.status || 'Pending Review', date: t.createdDate || '2026-07-20', note: 'Submitted via Vendor App' }
          ]
        }));
        
        const adminTipsOnly = demoTips.filter(t => t.source === 'Super Admin');
        
        if (syncedVendorTips.length > 0) {
          // Merge lists uniquely by ID (favoring synced items)
          const merged = [...adminTipsOnly];
          syncedVendorTips.forEach(st => {
            const idx = merged.findIndex(m => m.id === st.id);
            if (idx > -1) {
              merged[idx] = st;
            } else {
              merged.push(st);
            }
          });
          setTips(merged);
        } else {
          setTips(demoTips);
        }
      } else {
        setTips(demoTips);
      }
    } catch (err) {
      console.warn('Backend profile fetch failed, using mixed offline baseline:', err.message);
      setTips(demoTips);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTips();
  }, []);

  // Write changes back to backend vendor sync file
  const syncToBackend = async (allTips) => {
    try {
      const vendorTips = allTips.filter(t => t.source === 'Vendor');
      const publishedVendorTips = vendorTips.filter(t => t.status === 'Published');
      await apiClient.post('/services/sync-all', {
        tips: vendorTips,
        publishedTips: publishedVendorTips
      });
    } catch (err) {
      console.warn('Backend synchronization failed:', err.message);
    }
  };

  const handleOpenAddModal = () => {
    setEditingTip(null);
    form.resetFields();
    form.setFieldsValue({
      status: 'Published',
      category: 'General',
      vehicleType: 'Both',
      priority: 'Medium',
      visibility: 'Public'
    });
    setShowAddEditModal(true);
  };

  const handleOpenEditModal = (tip) => {
    setEditingTip(tip);
    form.resetFields();
    form.setFieldsValue({
      title: tip.title,
      category: tip.category,
      shortDescription: tip.shortDescription,
      detailedContent: tip.detailedContent,
      thumbnailImage: tip.thumbnailImage,
      coverImage: tip.coverImage,
      tags: tip.tags ? tip.tags.join(', ') : '',
      status: tip.status,
      vendorId: tip.vendorId || 'Super Admin',
      vehicleType: tip.vehicleType || 'Both',
      priority: tip.priority || 'Medium',
      visibility: tip.visibility || 'Public'
    });
    setShowAddEditModal(true);
  };

  const handleAddEditSubmit = async (values) => {
    const payload = {
      ...values,
      tags: values.tags ? values.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      source: 'Super Admin',
      submittedBy: 'Super Admin',
      vendorId: 'Super Admin',
      lastUpdated: new Date().toLocaleDateString('en-IN')
    };

    let updatedTips = [...tips];
    try {
      if (editingTip) {
        // Try hitting backend if configured
        await apiClient.put(`/admin/tips/${editingTip.id}`, payload);
        message.success('Article updated successfully!');
      } else {
        await apiClient.post('/admin/tips', payload);
        message.success('New care article published!');
      }
      fetchTips();
    } catch (err) {
      // Offline fallback mutation
      if (editingTip) {
        updatedTips = tips.map(t => t.id === editingTip.id ? {
          ...t,
          ...payload,
          statusHistory: [
            ...(t.statusHistory || []),
            { status: payload.status, date: new Date().toLocaleDateString('en-IN'), note: 'Edited by admin' }
          ]
        } : t);
        setTips(updatedTips);
        message.success('[Mock] Article updated successfully!');
      } else {
        const newTip = {
          ...payload,
          id: `T-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
          analytics: { views: 0, likes: 0 },
          createdDate: new Date().toLocaleDateString('en-IN'),
          statusHistory: [
            { status: payload.status || 'Published', date: new Date().toLocaleDateString('en-IN'), note: 'Created by admin' }
          ]
        };
        updatedTips = [newTip, ...tips];
        setTips(updatedTips);
        message.success('[Mock] New care article published!');
      }
    }
    syncToBackend(updatedTips);
    setShowAddEditModal(false);
    form.resetFields();
  };

  const handleApprove = async (tip) => {
    const updatedHistory = [
      ...(tip.statusHistory || []),
      { status: 'Approved', date: new Date().toLocaleDateString('en-IN'), note: 'Approved by admin' }
    ];
    const updatedTips = tips.map(t => t.id === tip.id ? {
      ...t,
      status: 'Approved',
      statusHistory: updatedHistory,
      lastUpdated: new Date().toLocaleDateString('en-IN')
    } : t);
    setTips(updatedTips);
    syncToBackend(updatedTips);
    message.success('Article approved successfully!');
    if (showPreviewModal && showPreviewModal.id === tip.id) {
      setShowPreviewModal(prev => ({ ...prev, status: 'Approved', statusHistory: updatedHistory }));
    }
  };

  const handlePublish = async (tip) => {
    const updatedHistory = [
      ...(tip.statusHistory || []),
      { status: 'Published', date: new Date().toLocaleDateString('en-IN'), note: 'Published live by admin' }
    ];
    const updatedTips = tips.map(t => t.id === tip.id ? {
      ...t,
      status: 'Published',
      statusHistory: updatedHistory,
      lastUpdated: new Date().toLocaleDateString('en-IN')
    } : t);
    setTips(updatedTips);
    syncToBackend(updatedTips);
    message.success('Article published live!');
    if (showPreviewModal && showPreviewModal.id === tip.id) {
      setShowPreviewModal(prev => ({ ...prev, status: 'Published', statusHistory: updatedHistory }));
    }
  };

  const handleArchive = async (tip) => {
    const updatedHistory = [
      ...(tip.statusHistory || []),
      { status: 'Archived', date: new Date().toLocaleDateString('en-IN'), note: 'Archived by admin' }
    ];
    const updatedTips = tips.map(t => t.id === tip.id ? {
      ...t,
      status: 'Archived',
      statusHistory: updatedHistory,
      lastUpdated: new Date().toLocaleDateString('en-IN')
    } : t);
    setTips(updatedTips);
    syncToBackend(updatedTips);
    message.success('Article archived.');
    if (showPreviewModal && showPreviewModal.id === tip.id) {
      setShowPreviewModal(prev => ({ ...prev, status: 'Archived', statusHistory: updatedHistory }));
    }
  };

  const handleDeleteTip = async (id) => {
    let updatedTips = tips.filter(t => t.id !== id);
    try {
      await apiClient.delete(`/admin/tips/${id}`);
      message.success('Article permanently deleted');
      fetchTips();
    } catch (err) {
      setTips(updatedTips);
      message.success('[Mock] Article permanently deleted');
    }
    syncToBackend(updatedTips);
  };

  // KPI Computations
  const counts = {
    total: tips.length,
    pending: tips.filter(t => t.status === 'Pending Review').length,
    published: tips.filter(t => t.status === 'Published').length,
    rejected: tips.filter(t => t.status === 'Rejected').length,
    vendor: tips.filter(t => t.source === 'Vendor').length,
  };

  // Expanded filters & search text matching logic
  const filteredTips = tips.filter(tip => {
    // 1. Tab / Dropdown Status Sync Filter
    if (activeTab !== 'ALL' && tip.status !== activeTab) return false;

    // 2. Content Source Filter
    if (sourceFilter !== 'all') {
      if (sourceFilter === 'super_admin' && tip.source !== 'Super Admin') return false;
      if (sourceFilter === 'vendor' && tip.source !== 'Vendor') return false;
    }

    // 3. Vehicle Type Filter
    if (vehicleFilter !== 'all') {
      if (vehicleFilter === 'Two Wheeler' && tip.vehicleType !== 'Two Wheeler' && tip.vehicleType !== 'Both') return false;
      if (vehicleFilter === 'Four Wheeler' && tip.vehicleType !== 'Four Wheeler' && tip.vehicleType !== 'Both') return false;
      if (vehicleFilter === 'Both' && tip.vehicleType !== 'Both') return false;
    }

    // 4. Category Filter
    if (categoryFilter !== 'all') {
      const cat = categoryFilter.toLowerCase();
      const matches = tip.category.toLowerCase().includes(cat) || 
                      (cat === 'general' && (tip.category.toLowerCase().includes('emergency') || tip.category.toLowerCase().includes('seasonal') || tip.category.toLowerCase().includes('maintenance')));
      if (!matches) return false;
    }

    // 5. Search Text matching (Title, Vendor Name, Keywords/Tags, Category)
    if (searchText.trim() !== '') {
      const q = searchText.toLowerCase().trim();
      const matchTitle = tip.title.toLowerCase().includes(q);
      const matchDesc = (tip.shortDescription || '').toLowerCase().includes(q);
      const matchTags = tip.tags && tip.tags.some(t => t.toLowerCase().includes(q));
      const matchCategory = tip.category.toLowerCase().includes(q);
      const matchVendor = tip.submittedBy && tip.submittedBy.toLowerCase().includes(q);
      return matchTitle || matchDesc || matchTags || matchCategory || matchVendor;
    }

    return true;
  });

  const columns = [
    {
      title: 'Cover Image',
      key: 'image',
      width: 90,
      render: (_, record) => (
        <img
          src={record.thumbnailImage || 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=100'}
          alt="thumbnail"
          className="w-16 h-10 object-cover rounded-lg border border-slate-100 shadow-sm"
        />
      )
    },
    {
      title: 'Article / Tip Details',
      key: 'details',
      render: (_, record) => (
        <div>
          <p className="font-bold text-slate-800 text-sm mb-0.5 font-sans leading-snug">{record.title}</p>
          <p className="text-[11px] text-slate-400 mb-1 font-sans">{record.shortDescription}</p>
          <div className="flex flex-wrap gap-1 mt-1">
            {(record.tags || []).map((t, idx) => (
              <span key={idx} className="text-[9px] font-bold bg-slate-50 text-slate-500 rounded border border-slate-100 px-1 py-0.2">#{t}</span>
            ))}
            {record.vehicleType && (
              <span className="text-[9px] font-bold bg-blue-50 text-[#0F3D91] rounded border border-blue-100 px-1 py-0.2">{record.vehicleType}</span>
            )}
            {record.priority && (
              <span className={`text-[9px] font-bold rounded border px-1 py-0.2 ${
                record.priority === 'High' ? 'bg-red-50 text-red-600 border-red-100' :
                record.priority === 'Medium' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                'bg-green-50 text-green-600 border-green-100'
              }`}>{record.priority} Priority</span>
            )}
          </div>
        </div>
      )
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      width: 110,
      render: (cat) => <Tag color="blue" className="rounded-lg text-[10px] font-bold border-0 px-2.5 py-0.5">{cat}</Tag>
    },
    {
      title: 'Submitted By',
      dataIndex: 'submittedBy',
      key: 'submittedBy',
      width: 140,
      render: (text) => <span className="font-semibold text-slate-700 text-xs font-sans">{text || 'Super Admin'}</span>
    },
    {
      title: 'Source',
      dataIndex: 'source',
      key: 'source',
      width: 110,
      render: (source) => (
        <Tag color={source === 'Super Admin' ? 'purple' : 'cyan'} className="rounded-lg text-[9px] font-bold border-0 px-2.5 py-0.5">
          {(source || 'SUPER ADMIN').toUpperCase()}
        </Tag>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => {
        let color = 'green';
        if (status === 'Draft') color = 'orange';
        if (status === 'Pending Review') color = 'gold';
        if (status === 'Rejected') color = 'red';
        if (status === 'Approved') color = 'blue';
        if (status === 'Archived') color = 'default';
        return (
          <Tag color={color} className="rounded-lg text-[9px] font-bold border-0 px-2.5 py-0.5">
            {status.toUpperCase()}
          </Tag>
        );
      }
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 160,
      render: (_, record) => (
        <div className="flex gap-1 items-center">
          <Tooltip title="View & Moderate">
            <Button
              type="text"
              icon={<EyeOutlined className="text-slate-500 hover:text-blue-600" />}
              size="small"
              onClick={() => setShowPreviewModal(record)}
            />
          </Tooltip>
          
          {record.source === 'Super Admin' ? (
            <>
              <Tooltip title="Edit Article">
                <Button
                  type="text"
                  icon={<EditOutlined className="text-slate-500 hover:text-blue-600" />}
                  size="small"
                  onClick={() => handleOpenEditModal(record)}
                />
              </Tooltip>
              {record.status !== 'Published' && (
                <Tooltip title="Publish Live">
                  <Button
                    type="text"
                    icon={<CheckCircleOutlined className="text-green-600" />}
                    size="small"
                    onClick={() => handlePublish(record)}
                  />
                </Tooltip>
              )}
            </>
          ) : (
            <>
              {record.status === 'Pending Review' && (
                <>
                  <Tooltip title="Approve">
                    <Button
                      type="text"
                      icon={<CheckCircleOutlined className="text-green-600" />}
                      size="small"
                      onClick={() => handleApprove(record)}
                    />
                  </Tooltip>
                  <Tooltip title="Reject">
                    <Button
                      type="text"
                      icon={<CloseCircleOutlined className="text-red-500" />}
                      size="small"
                      onClick={() => setModerationModal({ tip: record, action: 'reject' })}
                    />
                  </Tooltip>
                </>
              )}
              {record.status === 'Approved' && (
                <Tooltip title="Publish Live">
                  <Button
                    type="text"
                    icon={<CheckCircleOutlined className="text-green-600" />}
                    size="small"
                    onClick={() => handlePublish(record)}
                  />
                </Tooltip>
              )}
            </>
          )}

          <Popconfirm
            title="Delete Article"
            description="Delete this article permanently?"
            okText="Delete"
            cancelText="Cancel"
            onConfirm={() => handleDeleteTip(record.id)}
            okButtonProps={{ danger: true, className: "rounded-lg" }}
            cancelButtonProps={{ className: "rounded-lg" }}
          >
            <Tooltip title="Delete Article">
              <Button type="text" icon={<DeleteOutlined className="text-red-500" />} size="small" />
            </Tooltip>
          </Popconfirm>
        </div>
      )
    }
  ];

  return (
    <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight font-sans">Tips & Maintenance Hub</h1>
          <p className="text-xs text-slate-400 font-semibold font-sans mt-0.5">
            Centralized content management, moderation, and sync dashboard
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            icon={<ReloadOutlined />}
            onClick={fetchTips}
            className="rounded-xl border-slate-200 hover:border-slate-350 hover:bg-slate-50 transition-all font-semibold py-2 h-10 px-4"
          >
            Sync State
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleOpenAddModal}
            className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] hover:border-[#0c3278] text-white rounded-xl transition-all font-semibold py-2 h-10 px-4 border-0"
          >
            Write Article
          </Button>
        </div>
      </div>

      {/* Dashboard Summary cards */}
      <Row gutter={[16, 16]}>
        <Col xs={12} sm={12} md={4.8} className="lg:flex-grow">
          <KpiCard
            label="Total Articles"
            value={counts.total.toString()}
            icon={FileTextOutlined}
            color="#0F3D91"
          />
        </Col>
        <Col xs={12} sm={12} md={4.8} className="lg:flex-grow">
          <KpiCard
            label="Pending Review"
            value={counts.pending.toString()}
            icon={ClockCircleOutlined}
            color="#EAB308"
            onClick={() => setActiveTab('Pending Review')}
          />
        </Col>
        <Col xs={12} sm={12} md={4.8} className="lg:flex-grow">
          <KpiCard
            label="Published"
            value={counts.published.toString()}
            icon={CheckCircleOutlined}
            color="#16A34A"
            onClick={() => setActiveTab('Published')}
          />
        </Col>
        <Col xs={12} sm={12} md={4.8} className="lg:flex-grow">
          <KpiCard
            label="Rejected"
            value={counts.rejected.toString()}
            icon={CloseCircleOutlined}
            color="#DC2626"
            onClick={() => setActiveTab('Rejected')}
          />
        </Col>
        <Col xs={12} sm={12} md={4.8} className="lg:flex-grow">
          <KpiCard
            label="Vendor Submissions"
            value={counts.vendor.toString()}
            icon={UserOutlined}
            color="#8B5CF6"
          />
        </Col>
      </Row>

      {/* Tabs Filter */}
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        className="font-semibold text-slate-500"
        items={[
          { key: 'ALL', label: 'All Tips' },
          { key: 'Published', label: 'Published' },
          { key: 'Draft', label: 'Drafts' },
          { key: 'Pending Review', label: 'Pending Review' },
          { key: 'Rejected', label: 'Rejected' },
          { key: 'Approved', label: 'Approved' },
          { key: 'Archived', label: 'Archived' }
        ]}
      />

      {/* Consolidated Filters Toolbar */}
      <Card variant="borderless" className="rounded-2xl shadow-sm border border-slate-100" styles={{ body: { padding: '16px' } }}>
        <Row gutter={[12, 12]} className="items-center">
          {/* Search Box */}
          <Col xs={24} md={8}>
            <Input
              prefix={<SearchOutlined className="text-slate-400 mr-2 text-base" />}
              placeholder="Search by Title, Vendor, Category or Tags..."
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              allowClear
              className="rounded-xl border-slate-200 py-1.5"
            />
          </Col>

          {/* Content Source */}
          <Col xs={12} sm={6} md={4}>
            <Select value={sourceFilter} onChange={setSourceFilter} className="w-full rounded-xl" size="middle">
              <Select.Option value="all">All Sources</Select.Option>
              <Select.Option value="super_admin">Super Admin</Select.Option>
              <Select.Option value="vendor">Vendor</Select.Option>
            </Select>
          </Col>

          {/* Status Dropdown */}
          <Col xs={12} sm={6} md={4}>
            <Select value={activeTab} onChange={setActiveTab} className="w-full rounded-xl" size="middle">
              <Select.Option value="ALL">All Statuses</Select.Option>
              <Select.Option value="Draft">Draft</Select.Option>
              <Select.Option value="Pending Review">Pending Review</Select.Option>
              <Select.Option value="Approved">Approved</Select.Option>
              <Select.Option value="Rejected">Rejected</Select.Option>
              <Select.Option value="Published">Published</Select.Option>
              <Select.Option value="Archived">Archived</Select.Option>
            </Select>
          </Col>

          {/* Vehicle Type */}
          <Col xs={12} sm={6} md={4}>
            <Select value={vehicleFilter} onChange={setVehicleFilter} className="w-full rounded-xl" size="middle">
              <Select.Option value="all">All Vehicles</Select.Option>
              <Select.Option value="Two Wheeler">Two Wheeler</Select.Option>
              <Select.Option value="Four Wheeler">Four Wheeler</Select.Option>
              <Select.Option value="Both">Both</Select.Option>
            </Select>
          </Col>

          {/* Category */}
          <Col xs={12} sm={6} md={4}>
            <Select value={categoryFilter} onChange={setCategoryFilter} className="w-full rounded-xl" size="middle">
              <Select.Option value="all">All Categories</Select.Option>
              <Select.Option value="Engine">Engine</Select.Option>
              <Select.Option value="Battery">Battery</Select.Option>
              <Select.Option value="Brake">Brake</Select.Option>
              <Select.Option value="Tyre">Tyre</Select.Option>
              <Select.Option value="Washing">Washing</Select.Option>
              <Select.Option value="Fuel">Fuel</Select.Option>
              <Select.Option value="EV">EV</Select.Option>
              <Select.Option value="General">General</Select.Option>
            </Select>
          </Col>
        </Row>
      </Card>

      {/* Tips Table */}
      <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: 0 } }}>
        {loading ? (
          <div className="py-20 text-center">
            <Spin />
            <span className="text-xs text-slate-400 block mt-2 font-medium">Loading maintenance tips hub...</span>
          </div>
        ) : filteredTips.length === 0 ? (
          <Empty description="No articles found matching filters" className="py-12" />
        ) : (
          <Table
            columns={columns}
            dataSource={filteredTips}
            rowKey="id"
            className="font-sans"
            pagination={{ pageSize: 6, showSizeChanger: false, className: "pr-6 pb-4" }}
          />
        )}
      </Card>

      {/* Edit / Write Tip Modal (Super Admin Content Only) */}
      <Modal
        title={<span className="font-bold text-slate-800 font-sans">{editingTip ? 'Edit Care Article' : 'Write New Care Article'}</span>}
        open={showAddEditModal}
        onCancel={() => setShowAddEditModal(false)}
        footer={null}
        destroyOnClose
        className="rounded-2xl font-sans"
        width={650}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAddEditSubmit}
          className="mt-4"
          requiredMark={false}
        >
          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Article Title</span>}
            name="title"
            rules={[{ required: true, message: 'Please enter article title!' }]}
          >
            <Input placeholder="e.g. Engine Oil Maintenance Guide" className="rounded-xl py-2" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Category</span>}
                name="category"
                rules={[{ required: true, message: 'Category required!' }]}
              >
                <Select className="rounded-xl h-10">
                  <Select.Option value="Engine">Engine</Select.Option>
                  <Select.Option value="Battery">Battery</Select.Option>
                  <Select.Option value="Brake">Brake</Select.Option>
                  <Select.Option value="Tyre">Tyre</Select.Option>
                  <Select.Option value="Washing">Washing</Select.Option>
                  <Select.Option value="Fuel">Fuel</Select.Option>
                  <Select.Option value="EV">EV</Select.Option>
                  <Select.Option value="General">General</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Tags (comma-separated list)</span>}
                name="tags"
              >
                <Input placeholder="Engine, Maintenance, Checklist" className="rounded-xl py-2" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Vehicle Type</span>}
                name="vehicleType"
                rules={[{ required: true, message: 'Vehicle type required!' }]}
              >
                <Select className="rounded-xl h-10">
                  <Select.Option value="Two Wheeler">Two Wheeler</Select.Option>
                  <Select.Option value="Four Wheeler">Four Wheeler</Select.Option>
                  <Select.Option value="Both">Both</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Priority</span>}
                name="priority"
                rules={[{ required: true, message: 'Priority required!' }]}
              >
                <Select className="rounded-xl h-10">
                  <Select.Option value="High">High</Select.Option>
                  <Select.Option value="Medium">Medium</Select.Option>
                  <Select.Option value="Low">Low</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Visibility</span>}
                name="visibility"
                rules={[{ required: true, message: 'Visibility required!' }]}
              >
                <Select className="rounded-xl h-10">
                  <Select.Option value="Public">Public</Select.Option>
                  <Select.Option value="Private">Private</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Short Teaser Description</span>}
            name="shortDescription"
            rules={[{ required: true, message: 'Teaser text required!' }]}
          >
            <Input placeholder="Write a short engaging outline summary of this article..." className="rounded-xl py-2" />
          </Form.Item>

          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Detailed Content Body</span>}
            name="detailedContent"
            rules={[{ required: true, message: 'Content body required!' }]}
          >
            <Input.TextArea rows={6} placeholder="Detailed content structure, points, checklist guides..." className="rounded-xl" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Thumbnail Image URL</span>}
                name="thumbnailImage"
              >
                <Input placeholder="https://images.unsplash.com/..." className="rounded-xl py-2" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Cover Image URL</span>}
                name="coverImage"
              >
                <Input placeholder="https://images.unsplash.com/..." className="rounded-xl py-2" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Author Identifier</span>}
                name="vendorId"
              >
                <Input disabled placeholder="Super Admin" className="rounded-xl py-2" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Initial Status</span>}
                name="status"
              >
                <Select className="rounded-xl h-10">
                  <Select.Option value="Published">Published</Select.Option>
                  <Select.Option value="Draft">Draft</Select.Option>
                  <Select.Option value="Archived">Archived</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <div className="flex gap-2 justify-end mt-6 font-sans">
            <Button onClick={() => setShowAddEditModal(false)} size="large" className="rounded-xl">
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              className="bg-[#0F3D91] hover:bg-[#0c3278] border-[#0F3D91] hover:border-[#0c3278] rounded-xl font-semibold px-6 shadow-sm text-white border-0"
            >
              {editingTip ? 'Update Article' : 'Publish Article'}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Detail Preview & Moderation Modal */}
      <Modal
        title={null}
        open={showPreviewModal !== null}
        onCancel={() => setShowPreviewModal(null)}
        footer={null}
        destroyOnClose
        className="rounded-2xl overflow-hidden font-sans"
        styles={{ body: { padding: 0 } }}
        width={650}
      >
        {showPreviewModal && (
          <div>
            <img
              src={showPreviewModal.coverImage || showPreviewModal.thumbnailImage || 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=800'}
              alt="cover"
              className="w-full h-48 object-cover"
            />
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <Tag color="blue" className="rounded-lg font-bold border-0 px-2 py-0.5">{showPreviewModal.category}</Tag>
                <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
                  <span>Created: {showPreviewModal.createdDate}</span>
                  {showPreviewModal.lastUpdated && <span>· Updated: {showPreviewModal.lastUpdated}</span>}
                </div>
              </div>
              <h2 className="text-xl font-extrabold text-slate-800 tracking-tight leading-tight">{showPreviewModal.title}</h2>
              <p className="text-slate-500 text-xs font-semibold">{showPreviewModal.shortDescription}</p>
              
              <div className="flex flex-wrap gap-1.5 text-xs font-medium text-slate-500 my-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <span className="w-full sm:w-auto mr-4">Source: <Tag color={showPreviewModal.source === 'Super Admin' ? 'purple' : 'cyan'} className="m-0 border-0 rounded text-[10px] py-0 px-1.5 font-bold">{(showPreviewModal.source || 'SUPER ADMIN').toUpperCase()}</Tag></span>
                <span className="w-full sm:w-auto">Submitted By: <span className="font-bold text-slate-700">{showPreviewModal.submittedBy || 'Super Admin'}</span></span>
                {showPreviewModal.source === 'Vendor' && showPreviewModal.vendorInfo && (
                  <div className="w-full text-[10px] text-slate-400 mt-1">
                    Contact: <span className="font-semibold text-slate-500">{showPreviewModal.vendorInfo.email}</span> · <span className="font-semibold text-slate-500">{showPreviewModal.vendorInfo.phone}</span>
                  </div>
                )}
                <div className="w-full flex flex-wrap gap-2.5 mt-2 border-t border-slate-150 pt-2 text-[10px]">
                  <span>Suitable for: <Tag color="blue" className="m-0 border-0 rounded text-[10px] py-0 px-1.5">{showPreviewModal.vehicleType || 'Both'}</Tag></span>
                  <span>Priority: <Tag color={showPreviewModal.priority === 'High' ? 'red' : showPreviewModal.priority === 'Medium' ? 'warning' : 'success'} className="m-0 border-0 rounded text-[10px] py-0 px-1.5">{showPreviewModal.priority || 'Medium'}</Tag></span>
                  <span>Visibility: <Tag color="purple" className="m-0 border-0 rounded text-[10px] py-0 px-1.5">{showPreviewModal.visibility || 'Public'}</Tag></span>
                </div>
              </div>

              {showPreviewModal.reviewerNotes && (
                <div className="bg-amber-50/50 border border-amber-100 p-3 rounded-xl">
                  <p className="text-[10px] font-bold text-amber-600 uppercase tracking-wide mb-1">Reviewer Feedback Notes</p>
                  <p className="text-xs text-amber-700 mb-0 font-medium">{showPreviewModal.reviewerNotes}</p>
                </div>
              )}

              <Divider className="my-2 border-slate-150" />
              <div className="text-slate-600 text-xs leading-relaxed whitespace-pre-line font-medium">{showPreviewModal.detailedContent}</div>
              
              <div className="flex flex-wrap gap-1 mt-4">
                {(showPreviewModal.tags || []).map((t, i) => (
                  <Tag key={i} className="rounded bg-slate-50 text-slate-500 border border-slate-100 text-[10px] font-semibold">#{t}</Tag>
                ))}
              </div>

              {/* Status Timeline */}
              <div className="border-t border-slate-100 pt-4 mt-4">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Status Timeline & History</h4>
                <Timeline
                  items={(showPreviewModal.statusHistory || [
                    { status: showPreviewModal.status, date: showPreviewModal.createdDate, note: "Article initialized" }
                  ]).map((h, i) => ({
                    color: h.status === 'Published' ? 'green' : h.status === 'Approved' ? 'blue' : h.status === 'Rejected' ? 'red' : 'gray',
                    children: (
                      <div className="text-xs font-sans">
                        <span className="font-bold text-slate-700">{h.status}</span>
                        <span className="text-slate-400 font-semibold ml-2">{h.date}</span>
                        {h.note && <p className="text-slate-500 mb-0 mt-0.5">{h.note}</p>}
                      </div>
                    )
                  }))}
                />
              </div>

              {/* Moderation Actions Footer */}
              <div className="border-t border-slate-100 pt-4 flex gap-2 justify-end">
                <Button onClick={() => setShowPreviewModal(null)} className="rounded-xl">Close</Button>
                
                {showPreviewModal.source === 'Vendor' && (
                  <>
                    {showPreviewModal.status === 'Pending Review' && (
                      <>
                        <Button onClick={() => { setModerationModal({ tip: showPreviewModal, action: 'request_changes' }); }} className="rounded-xl bg-orange-50 text-orange-600 border-orange-250 hover:bg-orange-100">
                          Request Changes
                        </Button>
                        <Button danger onClick={() => { setModerationModal({ tip: showPreviewModal, action: 'reject' }); }} className="rounded-xl bg-red-50 text-red-600 border-red-250 hover:bg-red-100">
                          Reject
                        </Button>
                        <Button type="primary" onClick={() => handleApprove(showPreviewModal)} className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white border-0">
                          Approve
                        </Button>
                      </>
                    )}
                    {showPreviewModal.status === 'Approved' && (
                      <Button type="primary" onClick={() => handlePublish(showPreviewModal)} className="rounded-xl bg-green-600 hover:bg-green-700 text-white border-0">
                        Publish Live
                      </Button>
                    )}
                    {showPreviewModal.status !== 'Archived' && showPreviewModal.status !== 'Pending Review' && (
                      <Button danger onClick={() => handleArchive(showPreviewModal)} className="rounded-xl">
                        Archive
                      </Button>
                    )}
                  </>
                )}

                {showPreviewModal.source === 'Super Admin' && (
                  <>
                    {showPreviewModal.status !== 'Published' && (
                      <Button type="primary" onClick={() => handlePublish(showPreviewModal)} className="rounded-xl bg-green-600 hover:bg-green-700 text-white border-0">
                        Publish Live
                      </Button>
                    )}
                    {showPreviewModal.status !== 'Archived' && (
                      <Button danger onClick={() => handleArchive(showPreviewModal)} className="rounded-xl">
                        Archive
                      </Button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Reviewer Moderation Feedback Modal */}
      <Modal
        title={<span className="font-bold text-slate-800 font-sans">{moderationModal?.action === 'reject' ? 'Reject Submission' : 'Request Changes'}</span>}
        open={moderationModal !== null}
        onCancel={() => {
          setModerationModal(null);
          moderationForm.resetFields();
        }}
        footer={null}
        destroyOnClose
        className="rounded-2xl font-sans"
        width={450}
      >
        <Form
          form={moderationForm}
          layout="vertical"
          onFinish={async (values) => {
            const { notes } = values;
            const tip = moderationModal.tip;
            const action = moderationModal.action;
            const newStatus = action === 'reject' ? 'Rejected' : 'Draft';
            
            const updatedHistory = [
              ...(tip.statusHistory || []),
              {
                status: newStatus,
                date: new Date().toLocaleDateString('en-IN'),
                note: notes
              }
            ];

            const updatedTips = tips.map(t => t.id === tip.id ? {
              ...t,
              status: newStatus,
              reviewerNotes: notes,
              statusHistory: updatedHistory,
              lastUpdated: new Date().toLocaleDateString('en-IN')
            } : t);

            setTips(updatedTips);
            syncToBackend(updatedTips);
            
            message.success(`Status updated to ${newStatus}`);
            setModerationModal(null);
            moderationForm.resetFields();
            if (showPreviewModal && showPreviewModal.id === tip.id) {
              setShowPreviewModal(prev => ({
                ...prev,
                status: newStatus,
                reviewerNotes: notes,
                statusHistory: updatedHistory
              }));
            }
          }}
          className="mt-4"
        >
          <Form.Item
            label={<span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Reviewer Feedback Notes</span>}
            name="notes"
            rules={[{ required: true, message: 'Please enter feedback notes for the vendor!' }]}
          >
            <Input.TextArea rows={4} placeholder="Specify reasons for rejection or requested modifications..." className="rounded-xl" />
          </Form.Item>
          <div className="flex gap-2 justify-end mt-4">
            <Button onClick={() => setModerationModal(null)} className="rounded-xl">Cancel</Button>
            <Button type="primary" danger={moderationModal?.action === 'reject'} htmlType="submit" className="rounded-xl px-5 border-0 bg-blue-600 hover:bg-blue-700 text-white">
              Submit Review
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
