


























const mockReferralData = {
  referralCode: 'SPEED-PARTNER-77',
  referralCount: 18,
  rewardPoints: 3600,
  referralHistory: [
  { id: 'ref-1', customerName: 'Rahul Sharma', joinedDate: 'Yesterday', rewardEarned: '₹200 Credit' },
  { id: 'ref-2', customerName: 'Sameer Patil', joinedDate: '3 days ago', rewardEarned: '₹200 Credit' },
  { id: 'ref-3', customerName: 'Priya Kulkarni', joinedDate: '1 week ago', rewardEarned: '₹200 Credit' }]

};

const mockMarketingMetricsData = {
  offerViews: 2480,
  offerClicks: 620,
  couponUsage: 160,
  bannerClicks: 1460,
  conversionRate: 14.8,
  topCampaign: 'Monsoon Car Wash Special',
  bestPerformingOffer: '25% Off Foam Wash',
  mostClickedBanner: 'Monsoon Breakdown Protection',
  highestBookedService: 'Engine Overhaul & Tuneup',
  mostSharedService: 'Ceramic Body Coating'
};

export const fetchReferralDetails = async () => {
  return mockReferralData;
};

export const getMarketingMetrics = async () => {
  return mockMarketingMetricsData;
};