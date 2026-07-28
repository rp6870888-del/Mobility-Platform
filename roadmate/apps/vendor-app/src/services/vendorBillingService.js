











let mockInvoicesStore = [
{
  invoiceNumber: 'INV-2026-071',
  date: '2026-07-22',
  planName: 'Professional Plan (Monthly)',
  baseAmount: 1499,
  gstAmount: 269.82,
  discountAmount: 0,
  totalAmount: 1768.82,
  gstinPlaceholder: '27AABCU9603R1ZM',
  status: 'Paid'
},
{
  invoiceNumber: 'INV-2026-054',
  date: '2026-06-22',
  planName: 'Professional Plan (Monthly)',
  baseAmount: 1499,
  gstAmount: 269.82,
  discountAmount: 0,
  totalAmount: 1768.82,
  gstinPlaceholder: '27AABCU9603R1ZM',
  status: 'Paid'
},
{
  invoiceNumber: 'INV-2026-032',
  date: '2026-05-22',
  planName: 'Starter Plan (Monthly)',
  baseAmount: 499,
  gstAmount: 89.82,
  discountAmount: 0,
  totalAmount: 588.82,
  gstinPlaceholder: '27AABCU9603R1ZM',
  status: 'Paid'
}];


export const fetchBillingInvoices = async (vendorId) => {
  return mockInvoicesStore;
};

export const generateBillingInvoice = async (
planName,
baseAmount,
discountAmount = 0,
gstin) =>
{
  const taxable = Math.max(0, baseAmount - discountAmount);
  const gst = Number((taxable * 0.18).toFixed(2));
  const total = Number((taxable + gst).toFixed(2));

  const inv = {
    invoiceNumber: `INV-2026-${Math.floor(100 + Math.random() * 900)}`,
    date: new Date().toISOString().split('T')[0],
    planName,
    baseAmount,
    gstAmount: gst,
    discountAmount,
    totalAmount: total,
    gstinPlaceholder: gstin || '27AABCU9603R1ZM',
    status: 'Paid'
  };

  mockInvoicesStore.unshift(inv);
  return inv;
};