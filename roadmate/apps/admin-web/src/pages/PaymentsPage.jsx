import { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Card,
  Input,
  Select,
  Tag,
  Modal,
  Row,
  Col,
  Spin,
  Empty,
  message,
  Tooltip,
  Divider,
} from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  PrinterOutlined,
  DollarOutlined,
  FilePdfOutlined,
  AuditOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import apiClient from '../services/apiClient';

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");

  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('/admin/payments', {
        params: {
          status: statusFilter,
          paymentMethod: methodFilter,
          search: searchText
        }
      });
      if (response.data && response.data.success) {
        setPayments(response.data.data || []);
      }
    } catch (err) {
      console.warn("Payments API offline, loading mock billing logs:", err.message);
      setPayments([
        { transactionId: "TXN-736294", vendorId: "V001", businessName: "Kumar Auto Works", ownerName: "Rajesh Kumar", address: "MIDC Phase 2, Jalgaon, MH", amount: 2499, paymentMethod: "UPI / NetBanking", status: "Success", createdAt: new Date().toISOString(), invoiceNumber: "INV-2026-001" },
        { transactionId: "TXN-836184", vendorId: "V003", businessName: "Shine Car Wash", ownerName: "Priya Sharma", address: "MG Road Near Toll Plaza, Jalgaon, MH", amount: 999, paymentMethod: "Credit Card", status: "Success", createdAt: new Date().toISOString(), invoiceNumber: "INV-2026-002" }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [searchText, statusFilter, methodFilter]);

  const handlePrintInvoice = () => {
    const printContent = document.getElementById("invoice-print-area")?.innerHTML;
    const originalContent = document.body.innerHTML;

    if (printContent) {
      document.body.innerHTML = printContent;
      window.print();
      document.body.innerHTML = originalContent;
      window.location.reload(); // Reload to restore react states bindings
    }
  };

  const columns = [
    {
      title: 'Transaction ID',
      dataIndex: 'transactionId',
      key: 'txn',
      className: 'font-mono text-xs font-semibold text-slate-700'
    },
    {
      title: 'Invoice Ref',
      dataIndex: 'invoiceNumber',
      key: 'invoiceNum',
      className: 'font-mono text-xs text-[#0F3D91] font-bold'
    },
    {
      title: 'Workshop Business',
      key: 'vendor',
      render: (_, record) => (
        <div>
          <p className="font-bold text-slate-800 text-xs mb-0.5 font-sans">{record.businessName}</p>
          <p className="text-[10px] text-slate-400 mb-0 font-sans">{record.ownerName} · {record.vendorId}</p>
        </div>
      )
    },
    {
      title: 'Paid Amount',
      dataIndex: 'amount',
      key: 'amount',
      className: 'font-mono text-xs font-bold text-slate-800',
      render: (amount) => <span>₹{amount.toLocaleString()}</span>
    },
    {
      title: 'Method',
      dataIndex: 'paymentMethod',
      key: 'method',
      render: (m) => <Tag className="rounded-md text-[9px] font-bold bg-slate-100 text-slate-600 border-0 px-2 py-0">{m.toUpperCase()}</Tag>
    },
    {
      title: 'Transaction Date',
      dataIndex: 'createdAt',
      key: 'date',
      render: (date) => <span className="text-slate-500 text-xs font-medium">{new Date(date).toLocaleString()}</span>
    },
    {
      title: 'Billing Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const statuses = {
          'Success': 'success',
          'Pending': 'warning',
          'Failed': 'error'
        };
        return <Tag color={statuses[status] || 'default'} className="rounded-lg text-[9px] font-bold border-0 px-2 py-0.5">{status.toUpperCase()}</Tag>;
      }
    },
    {
      title: 'Invoice',
      key: 'invoice',
      render: (_, record) => (
        <Button
          type="primary"
          size="small"
          icon={<FilePdfOutlined />}
          onClick={() => setSelectedInvoice(record)}
          className="rounded-lg text-[10px] font-semibold bg-slate-100 border-slate-100 hover:bg-slate-200 hover:border-slate-200 text-slate-700 flex items-center shadow-none border-0"
        >
          View Invoice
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
            💵 Payments & Billing Ledger
          </h1>
          <p className="text-slate-400 text-sm mb-0 font-medium font-sans">Monitor subscription renewal transaction ledgers and print invoice receipts</p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            type="default" 
            icon={<ReloadOutlined />} 
            onClick={fetchPayments}
            className="rounded-xl flex items-center font-semibold border-slate-200 text-slate-600 shadow-sm h-10"
          >
            Refresh Ledger
          </Button>
        </div>
      </div>

      {/* Filter toolbar */}
      <Card variant="borderless" className="rounded-2xl shadow-sm border border-slate-100" styles={{ body: { padding: '16px' } }}>
        <Row gutter={[12, 12]} className="items-center">
          <Col xs={24} sm={8}>
            <Input
              prefix={<SearchOutlined className="text-slate-400 mr-1" />}
              placeholder="Search transaction ID, invoice, vendor..."
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              allowClear
              className="rounded-xl border-slate-200"
            />
          </Col>
          <Col xs={12} sm={8}>
            <Select value={statusFilter} onChange={setStatusFilter} className="w-full rounded-xl">
              <Select.Option value="all">All Payment Statuses</Select.Option>
              <Select.Option value="Success">Success Transactions</Select.Option>
              <Select.Option value="Pending">Pending Transactions</Select.Option>
              <Select.Option value="Failed">Failed Transactions</Select.Option>
            </Select>
          </Col>
          <Col xs={12} sm={8}>
            <Select value={methodFilter} onChange={setMethodFilter} className="w-full rounded-xl">
              <Select.Option value="all">All Methods</Select.Option>
              <Select.Option value="UPI / NetBanking">UPI / NetBanking</Select.Option>
              <Select.Option value="Credit Card">Credit Cards</Select.Option>
            </Select>
          </Col>
        </Row>
      </Card>

      {/* Payments history table */}
      <Card variant="borderless" className="rounded-2xl shadow-sm overflow-hidden" styles={{ body: { padding: 0 } }}>
        {loading ? (
          <div className="py-20 text-center"><Spin /></div>
        ) : payments.length === 0 ? (
          <Empty description="No payments found matching criteria" className="py-12" />
        ) : (
          <Table
            columns={columns}
            dataSource={payments}
            rowKey="transactionId"
            className="font-sans text-xs"
            pagination={{ pageSize: 8, showSizeChanger: false, className: "pr-6 pb-4" }}
          />
        )}
      </Card>

      {/* Invoice preview modal */}
      <Modal
        title={<span className="font-bold text-slate-800 font-sans">Payment Invoice Details</span>}
        open={selectedInvoice !== null}
        onCancel={() => setSelectedInvoice(null)}
        footer={[
          <Button key="print" type="primary" icon={<PrinterOutlined />} onClick={handlePrintInvoice} className="bg-[#0F3D91] hover:bg-[#0c3278] border-0 rounded-xl font-bold">
            Print Invoice
          </Button>,
          <Button key="close" onClick={() => setSelectedInvoice(null)} className="rounded-xl font-bold">
            Close Preview
          </Button>
        ]}
        width={550}
        className="rounded-2xl font-sans"
      >
        {selectedInvoice && (
          <div id="invoice-print-area" className="py-4 space-y-4 font-sans text-xs text-slate-600 leading-relaxed">
            {/* Header info */}
            <div className="flex justify-between items-start gap-4">
              <div>
                <h2 className="text-[#0F3D91] text-base font-black tracking-tight mb-0.5 font-sans">ROADMATE MOBILITY</h2>
                <p className="text-[10px] text-slate-400 mb-0 font-medium">Breakdown Roadside Assistance & Garage Management Platform</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-xs text-slate-800 font-bold block">{selectedInvoice.invoiceNumber}</span>
                <span className="text-[9px] text-slate-400 font-medium block">Date: {new Date(selectedInvoice.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            <Divider className="my-2 border-slate-100" />

            {/* Bill from / to */}
            <Row gutter={24}>
              <Col span={12}>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Billed From</span>
                <span className="font-bold text-slate-700 block">RoadMate Mobility Pvt Ltd</span>
                <span className="text-slate-400 block text-[10px]">MIDC IT Park, Mumbai, MH</span>
                <span className="text-slate-400 block text-[10px]">GSTIN: 27AAACR9264B1Z2</span>
              </Col>
              <Col span={12}>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Billed To</span>
                <span className="font-bold text-slate-700 block">{selectedInvoice.businessName}</span>
                <span className="text-slate-400 block text-[10px]">{selectedInvoice.ownerName}</span>
                <span className="text-slate-400 block text-[10px] line-clamp-2">{selectedInvoice.address}</span>
              </Col>
            </Row>

            <Divider className="my-2 border-slate-100" />

            {/* Line items table */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div className="flex justify-between items-center font-bold text-slate-700 mb-2 border-b border-slate-200 pb-2">
                <span>Description</span>
                <span>Amount (INR)</span>
              </div>
              <div className="flex justify-between items-center py-1 text-slate-600 font-medium">
                <span>Workshop Subscription Plan (1 Month Membership Fee)</span>
                <span className="font-mono font-bold text-slate-800">₹{(selectedInvoice.amount / 1.18).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center py-1 text-slate-400 text-[10px] font-medium">
                <span>CGST (9%)</span>
                <span className="font-mono">₹{(selectedInvoice.amount * 0.09).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center py-1 text-slate-400 text-[10px] font-medium border-b border-slate-100 pb-2">
                <span>SGST (9%)</span>
                <span className="font-mono">₹{(selectedInvoice.amount * 0.09).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center font-bold text-slate-800 pt-2 text-sm">
                <span>Total Amount Paid</span>
                <span className="font-mono text-[#16A34A]">₹{selectedInvoice.amount.toLocaleString()}</span>
              </div>
            </div>

            {/* Ledger status */}
            <Row gutter={16} className="pt-2">
              <Col span={12}>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Transaction Ref</span>
                <span className="font-mono font-semibold text-slate-700 block">{selectedInvoice.transactionId}</span>
              </Col>
              <Col span={12}>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Payment Method</span>
                <span className="font-semibold text-slate-700 block">{selectedInvoice.paymentMethod}</span>
              </Col>
            </Row>

            <div className="text-center text-[10px] text-slate-400 pt-4 font-semibold font-sans">
              Thank you for partnering with RoadMate Mobility networks. This is a computer-generated invoice receipt.
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
