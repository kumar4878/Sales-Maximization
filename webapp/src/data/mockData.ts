// ─── Types ───────────────────────────────────────────────────────────────────

export interface SKU {
  id: string;
  name: string;
  category: string;
  packSize: string;
  price: number;
  stock: number;
  margin: 'high' | 'medium' | 'low';
  cropTag?: string;
  seasonTag?: string;
  tags?: string[];
  lowStockThreshold?: number;
  expectedRestockDate?: string;
}

export interface Scheme {
  id: string;
  name: string;
  type: 'slab' | 'bundle' | 'booking';
  status: 'active' | 'upcoming' | 'expired';
  validFrom: string;
  validTo: string;
  slabs: { targetAmount: number; reward: string; rewardType: 'gift' | 'discount' | 'cashback' }[];
  eligibleCategories: string[];
  eligibleRegions: string[];
}

export interface Distributor {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  region: string;
  territory: string;
  creditLimit: number;
  creditUtilized: number;
  outstandingAmount: number;
  agingBuckets: { current: number; '30d': number; '60d': number; '90d': number };
  lastOrderDate: string;
  status: 'active' | 'inactive' | 'at-risk';
  monthlySales: { month: string; value: number }[];
  topProducts: string[];
  rangeCompliance: number;
  schemeAchievement: number;
  addedDate: string;
  newCustomersAdded: number;
  marketShareProxy: number; // 0-100 share-of-wallet
  churnRiskScore: number; // 0-100
  healthScore: number; // 0-100 composite
  gamificationPoints: number;
  badges: string[];
}

export interface Order {
  id: string;
  distributorId: string;
  distributorName: string;
  date: string;
  items: { skuId: string; skuName: string; quantity: number; price: number }[];
  total: number;
  status: 'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled';
  smtRecsAccepted: number;
  smtRecsShown: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'alert' | 'task' | 'info' | 'success';
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}

export interface RecommendationEvent {
  id: string;
  orderId: string;
  skuId: string;
  skuName: string;
  type: 'next-best' | 'bundle' | 'missing-range';
  reason: string;
  shown: boolean;
  clicked: boolean;
  accepted: boolean;
  timestamp: string;
}

// ─── Phase 2 Types ───────────────────────────────────────────────────────────

export interface Retailer {
  id: string;
  name: string;
  distributorId: string;
  beatId: string;
  region: string;
  territory: string;
  phone: string;
  lastVisit: string;
  lastOrder: string;
  conversionRate: number;
  visitFrequency: number; // visits per month
  engagementScore: number; // 0-100
  status: 'active' | 'inactive' | 'churned';
}

export interface BeatPlan {
  id: string;
  name: string;
  tmId: string;
  tmName: string;
  territory: string;
  retailerIds: string[];
  visitSchedule: 'daily' | 'alternate' | 'weekly' | 'biweekly';
  priority: 'high' | 'medium' | 'low';
  status: 'active' | 'draft' | 'completed';
  recommendedFrequency: string;
  completionRate: number; // 0-100
}

export interface Escalation {
  id: string;
  distributorId: string;
  distributorName: string;
  reason: string;
  severity: 'critical' | 'high' | 'medium';
  slaDeadline: string;
  status: 'open' | 'in-progress' | 'resolved';
  assignedTo: string;
  createdAt: string;
  resolvedAt?: string;
  notes: { author: string; text: string; timestamp: string }[];
}

export interface ActionPlan {
  id: string;
  distributorId: string;
  distributorName: string;
  type: 'underperformance' | 'credit-risk' | 'range-gap';
  tasks: { id: string; description: string; completed: boolean; dueDate: string }[];
  status: 'active' | 'completed' | 'overdue';
  targetDate: string;
  createdBy: string;
}

export interface CompetitionSignal {
  id: string;
  distributorId: string;
  distributorName: string;
  competitorProduct: string;
  competitorBrand: string;
  reportedBy: string;
  date: string;
  impactLevel: 'high' | 'medium' | 'low';
  category: string;
  notes: string;
}

export interface MonthlyDigest {
  month: string;
  year: number;
  totalSales: number;
  orderCount: number;
  topDistributor: string;
  schemesAchieved: number;
  creditHealthPct: number;
  incentivePayout: number;
  avgBasketValue: number;
  smtConversion: number;
  newDistributors: number;
  rangeComplianceAvg: number;
}

export interface FieldTeamMember {
  id: string;
  name: string;
  role: 'TM' | 'ASM' | 'RSM';
  territory: string;
  region: string;
  distributorIds: string[];
  visitsCompleted: number;
  visitsTarget: number;
  conversionRate: number;
  ordersInfluenced: number;
  schemesAchieved: number;
  revenueGenerated: number;
  rank: number;
  avatar?: string;
}

// ─── Phase 3 Types (Additional Features) ─────────────────────────────────────

export interface OrderTemplate {
  id: string;
  name: string;
  distributorId: string;
  category: 'seasonal' | 'recurring' | 'custom';
  items: { skuId: string; skuName: string; quantity: number; price: number }[];
  createdAt: string;
  lastUsed?: string;
}

export interface ChurnSignal {
  distributorId: string;
  riskScore: number;
  signals: string[];
  suggestedActions: string[];
  lastUpdated: string;
}

export interface HealthScoreCard {
  distributorId: string;
  overallScore: number;
  dimensions: {
    sales: number;
    range: number;
    scheme: number;
    credit: number;
    engagement: number;
    collection: number;
  };
  trend: { month: string; score: number }[];
  peerPercentile: number;
}

export interface SchemeEffectiveness {
  schemeId: string;
  schemeName: string;
  incrementalUplift: number;
  baselineSales: number;
  schemePeriodSales: number;
  schemeCost: number;
  roi: number;
  topResponders: { distributorName: string; uplift: number }[];
  distributorReach: number;
  slabAchievementRate: number;
  sensitivitySegment: 'high' | 'medium' | 'low';
}

export interface RevenuePulseZone {
  zone: string;
  today: number;
  mtd: number;
  target: number;
  status: 'green' | 'amber' | 'red';
}

export interface RevenuePulse {
  today: number;
  yesterday: number;
  mtd: number;
  qtd: number;
  mtdTarget: number;
  qtdTarget: number;
  byZone: RevenuePulseZone[];
  schemeCountdown: { distributorName: string; schemeName: string; gap: number; reward: string }[];
  creditRiskNow: number;
}

export interface GamificationEntry {
  distributorId: string;
  distributorName: string;
  totalPoints: number;
  breakdown: { category: string; points: number }[];
  badges: string[];
  rank: number;
  rankChange: number;
}

// ─── Mock SKU Data ───────────────────────────────────────────────────────────

export const mockSKUs: SKU[] = [
  { id: 'sku-1', name: 'Product H', category: 'Herbicide', packSize: '500ml', price: 1200, stock: 150, margin: 'high', cropTag: 'Rice', seasonTag: 'Kharif', tags: ['top-seller', 'kharif'], lowStockThreshold: 50 },
  { id: 'sku-2', name: 'Product S', category: 'Biostimulant', packSize: '1L', price: 850, stock: 200, margin: 'medium', cropTag: 'Multi', seasonTag: 'All', tags: ['new', 'scheme-eligible'], lowStockThreshold: 60 },
  { id: 'sku-3', name: 'Product A', category: 'Insecticide', packSize: '250g', price: 1500, stock: 80, margin: 'high', cropTag: 'Cotton', seasonTag: 'Kharif', tags: ['premium'], lowStockThreshold: 100 },
  { id: 'sku-4', name: 'Product B', category: 'Insecticide', packSize: '1L', price: 2100, stock: 45, margin: 'high', cropTag: 'Vegetables', seasonTag: 'Rabi', tags: ['push-list'], lowStockThreshold: 50 },
  { id: 'sku-5', name: 'Product I', category: 'Herbicide', packSize: '500g', price: 900, stock: 0, margin: 'medium', cropTag: 'Wheat', seasonTag: 'Rabi', tags: ['scheme-eligible'], lowStockThreshold: 40, expectedRestockDate: '2026-05-05' },
  { id: 'sku-6', name: 'Product M', category: 'Fungicide', packSize: '1L', price: 1800, stock: 120, margin: 'high', cropTag: 'Soybean', seasonTag: 'Kharif', tags: ['frequently-bought'], lowStockThreshold: 50 },
  { id: 'sku-7', name: 'Product C', category: 'Insecticide', packSize: '100g', price: 680, stock: 300, margin: 'medium', cropTag: 'Rice', seasonTag: 'Kharif', tags: ['top-seller', 'scheme-eligible'], lowStockThreshold: 80 },
  { id: 'sku-8', name: 'Product N', category: 'Fungicide', packSize: '500ml', price: 1350, stock: 90, margin: 'high', cropTag: 'Grape', seasonTag: 'Rabi', tags: ['premium', 'frequently-bought'], lowStockThreshold: 100 },
  { id: 'sku-9', name: 'Product D', category: 'Insecticide', packSize: '250g', price: 950, stock: 110, margin: 'medium', cropTag: 'Rice', seasonTag: 'Kharif', tags: ['scheme-eligible'], lowStockThreshold: 50 },
  { id: 'sku-10', name: 'Product J', category: 'Herbicide', packSize: '60g', price: 520, stock: 250, margin: 'low', cropTag: 'Wheat', seasonTag: 'Rabi', tags: ['top-seller'], lowStockThreshold: 80 },
  { id: 'sku-11', name: 'Product E', category: 'Insecticide', packSize: '500ml', price: 1750, stock: 60, margin: 'high', cropTag: 'Cotton', seasonTag: 'Kharif', tags: ['push-list', 'frequently-bought'], lowStockThreshold: 70 },
  { id: 'sku-12', name: 'Product O', category: 'Fungicide', packSize: '250ml', price: 1100, stock: 140, margin: 'medium', cropTag: 'Soybean', seasonTag: 'Kharif', tags: ['new'], lowStockThreshold: 50 },
  { id: 'sku-13', name: 'Product F', category: 'Insecticide', packSize: '100ml', price: 890, stock: 175, margin: 'high', cropTag: 'Chilli', seasonTag: 'All', tags: ['premium', 'scheme-eligible'], lowStockThreshold: 60 },
  { id: 'sku-14', name: 'Product K', category: 'Herbicide', packSize: '1L', price: 760, stock: 320, margin: 'low', cropTag: 'Sugarcane', seasonTag: 'All', tags: ['top-seller'], lowStockThreshold: 100 },
  { id: 'sku-15', name: 'Product P', category: 'Fungicide', packSize: '500ml', price: 480, stock: 400, margin: 'low', cropTag: 'Rice', seasonTag: 'Kharif', tags: ['frequently-bought', 'scheme-eligible'], lowStockThreshold: 80 },
];

export const mockCategories = ['Herbicide', 'Insecticide', 'Fungicide', 'Biostimulant'];

// ─── Mock Schemes ────────────────────────────────────────────────────────────

export const mockSchemes: Scheme[] = [
  {
    id: 'sch-1',
    name: 'Kharif Dhamaka 2026',
    type: 'slab',
    status: 'active',
    validFrom: '2026-04-01',
    validTo: '2026-09-30',
    slabs: [
      { targetAmount: 50000, reward: 'Silver Coin (10g)', rewardType: 'gift' },
      { targetAmount: 100000, reward: 'Gold Coin (5g)', rewardType: 'gift' },
      { targetAmount: 250000, reward: 'Smart TV 43"', rewardType: 'gift' },
    ],
    eligibleCategories: ['Herbicide', 'Biostimulant'],
    eligibleRegions: ['North-West', 'Central', 'East'],
  },
  {
    id: 'sch-2',
    name: 'Insecticide Power Play',
    type: 'slab',
    status: 'active',
    validFrom: '2026-04-01',
    validTo: '2026-08-31',
    slabs: [
      { targetAmount: 30000, reward: '5% Extra Discount', rewardType: 'discount' },
      { targetAmount: 80000, reward: '8% Extra Discount', rewardType: 'discount' },
      { targetAmount: 150000, reward: '12% Cashback', rewardType: 'cashback' },
    ],
    eligibleCategories: ['Insecticide'],
    eligibleRegions: ['North-West', 'South', 'Central'],
  },
  {
    id: 'sch-3',
    name: 'Rabi Early Bird Booking',
    type: 'booking',
    status: 'upcoming',
    validFrom: '2026-08-01',
    validTo: '2026-10-31',
    slabs: [
      { targetAmount: 40000, reward: '3% Booking Discount', rewardType: 'discount' },
      { targetAmount: 100000, reward: '6% Booking Discount + Gift', rewardType: 'discount' },
    ],
    eligibleCategories: ['Herbicide', 'Fungicide'],
    eligibleRegions: ['North-West', 'Central'],
  },
  {
    id: 'sch-4',
    name: 'Fungicide Combo Pack',
    type: 'bundle',
    status: 'active',
    validFrom: '2026-03-01',
    validTo: '2026-07-31',
    slabs: [
      { targetAmount: 20000, reward: 'Free Sprayer Nozzle', rewardType: 'gift' },
      { targetAmount: 60000, reward: 'Battery Sprayer', rewardType: 'gift' },
    ],
    eligibleCategories: ['Fungicide'],
    eligibleRegions: ['South', 'East', 'Central'],
  },
];

// ─── Mock Distributors ───────────────────────────────────────────────────────

export const mockDistributors: Distributor[] = [
  {
    id: 'dist-001', name: 'Kisan Agro Traders', contactPerson: 'Ramesh Patel', phone: '+91 98765 43210',
    region: 'North-West', territory: 'Ahmedabad-1',
    creditLimit: 500000, creditUtilized: 385000, outstandingAmount: 120000,
    agingBuckets: { current: 80000, '30d': 25000, '60d': 10000, '90d': 5000 },
    lastOrderDate: '2026-04-08', status: 'active',
    monthlySales: [
      { month: 'Nov', value: 45000 }, { month: 'Dec', value: 52000 }, { month: 'Jan', value: 48000 },
      { month: 'Feb', value: 61000 }, { month: 'Mar', value: 72000 }, { month: 'Apr', value: 38000 },
    ],
    topProducts: ['sku-1', 'sku-3', 'sku-6'],
    rangeCompliance: 72, schemeAchievement: 65,
    addedDate: '2025-02-15', newCustomersAdded: 12, marketShareProxy: 68,
    churnRiskScore: 22, healthScore: 74, gamificationPoints: 2850, badges: ['Scheme Achiever', 'Season Opener'],
  },
  {
    id: 'dist-002', name: 'Shiva Agri Solutions', contactPerson: 'Suresh Kumar', phone: '+91 91234 56789',
    region: 'Central', territory: 'Indore-2',
    creditLimit: 300000, creditUtilized: 120000, outstandingAmount: 45000,
    agingBuckets: { current: 35000, '30d': 8000, '60d': 2000, '90d': 0 },
    lastOrderDate: '2026-04-10', status: 'active',
    monthlySales: [
      { month: 'Nov', value: 32000 }, { month: 'Dec', value: 28000 }, { month: 'Jan', value: 35000 },
      { month: 'Feb', value: 40000 }, { month: 'Mar', value: 55000 }, { month: 'Apr', value: 42000 },
    ],
    topProducts: ['sku-2', 'sku-7', 'sku-10'],
    rangeCompliance: 88, schemeAchievement: 45,
    addedDate: '2025-06-10', newCustomersAdded: 8, marketShareProxy: 55,
    churnRiskScore: 15, healthScore: 81, gamificationPoints: 3420, badges: ['Range Champion', 'Credit Star'],
  },
  {
    id: 'dist-003', name: 'Balaji Seeds & Chemicals', contactPerson: 'Dinesh Joshi', phone: '+91 87654 32109',
    region: 'South', territory: 'Hyderabad-1',
    creditLimit: 400000, creditUtilized: 340000, outstandingAmount: 180000,
    agingBuckets: { current: 60000, '30d': 50000, '60d': 40000, '90d': 30000 },
    lastOrderDate: '2026-03-25', status: 'at-risk',
    monthlySales: [
      { month: 'Nov', value: 65000 }, { month: 'Dec', value: 58000 }, { month: 'Jan', value: 42000 },
      { month: 'Feb', value: 38000 }, { month: 'Mar', value: 30000 }, { month: 'Apr', value: 22000 },
    ],
    topProducts: ['sku-1', 'sku-4'],
    rangeCompliance: 45, schemeAchievement: 20,
    addedDate: '2024-11-01', newCustomersAdded: 3, marketShareProxy: 32,
    churnRiskScore: 82, healthScore: 31, gamificationPoints: 680, badges: [],
  },
  {
    id: 'dist-004', name: 'Ramlal & Sons Agencies', contactPerson: 'Vijay Ramlal', phone: '+91 76543 21098',
    region: 'East', territory: 'Kolkata-3',
    creditLimit: 250000, creditUtilized: 30000, outstandingAmount: 10000,
    agingBuckets: { current: 10000, '30d': 0, '60d': 0, '90d': 0 },
    lastOrderDate: '2026-04-11', status: 'active',
    monthlySales: [
      { month: 'Nov', value: 18000 }, { month: 'Dec', value: 22000 }, { month: 'Jan', value: 25000 },
      { month: 'Feb', value: 28000 }, { month: 'Mar', value: 35000 }, { month: 'Apr', value: 40000 },
    ],
    topProducts: ['sku-7', 'sku-9', 'sku-15'],
    rangeCompliance: 92, schemeAchievement: 80,
    addedDate: '2026-01-20', newCustomersAdded: 15, marketShareProxy: 78,
    churnRiskScore: 8, healthScore: 91, gamificationPoints: 4200, badges: ['Range Champion', 'Scheme Achiever', 'Credit Star', 'Season Opener'],
  },
  {
    id: 'dist-005', name: 'Greenleaf Pesticides', contactPerson: 'Anil Sharma', phone: '+91 65432 10987',
    region: 'North-West', territory: 'Jaipur-1',
    creditLimit: 600000, creditUtilized: 480000, outstandingAmount: 250000,
    agingBuckets: { current: 100000, '30d': 70000, '60d': 50000, '90d': 30000 },
    lastOrderDate: '2026-04-05', status: 'at-risk',
    monthlySales: [
      { month: 'Nov', value: 80000 }, { month: 'Dec', value: 75000 }, { month: 'Jan', value: 68000 },
      { month: 'Feb', value: 60000 }, { month: 'Mar', value: 55000 }, { month: 'Apr', value: 48000 },
    ],
    topProducts: ['sku-1', 'sku-3', 'sku-11'],
    rangeCompliance: 60, schemeAchievement: 55,
    addedDate: '2024-08-05', newCustomersAdded: 5, marketShareProxy: 42,
    churnRiskScore: 71, healthScore: 38, gamificationPoints: 1100, badges: ['Season Opener'],
  },
  {
    id: 'dist-006', name: 'Krishi Seva Kendra', contactPerson: 'Prakash Yadav', phone: '+91 54321 09876',
    region: 'Central', territory: 'Nagpur-2',
    creditLimit: 350000, creditUtilized: 180000, outstandingAmount: 65000,
    agingBuckets: { current: 45000, '30d': 15000, '60d': 5000, '90d': 0 },
    lastOrderDate: '2026-04-09', status: 'active',
    monthlySales: [
      { month: 'Nov', value: 40000 }, { month: 'Dec', value: 38000 }, { month: 'Jan', value: 42000 },
      { month: 'Feb', value: 50000 }, { month: 'Mar', value: 58000 }, { month: 'Apr', value: 52000 },
    ],
    topProducts: ['sku-6', 'sku-8', 'sku-12'],
    rangeCompliance: 78, schemeAchievement: 70,
    addedDate: '2025-09-12', newCustomersAdded: 10, marketShareProxy: 61,
    churnRiskScore: 18, healthScore: 76, gamificationPoints: 2960, badges: ['Scheme Achiever'],
  },
  {
    id: 'dist-007', name: 'Narmada Agro Centre', contactPerson: 'Govind Singh', phone: '+91 43210 98765',
    region: 'Central', territory: 'Bhopal-1',
    creditLimit: 200000, creditUtilized: 95000, outstandingAmount: 30000,
    agingBuckets: { current: 20000, '30d': 8000, '60d': 2000, '90d': 0 },
    lastOrderDate: '2026-04-07', status: 'active',
    monthlySales: [
      { month: 'Nov', value: 25000 }, { month: 'Dec', value: 30000 }, { month: 'Jan', value: 28000 },
      { month: 'Feb', value: 32000 }, { month: 'Mar', value: 38000 }, { month: 'Apr', value: 35000 },
    ],
    topProducts: ['sku-10', 'sku-14', 'sku-5'],
    rangeCompliance: 85, schemeAchievement: 60,
    addedDate: '2025-04-20', newCustomersAdded: 7, marketShareProxy: 58,
    churnRiskScore: 25, healthScore: 72, gamificationPoints: 2100, badges: ['Range Champion'],
  },
  {
    id: 'dist-008', name: 'Maha Agro Distributors', contactPerson: 'Rajesh Patil', phone: '+91 32109 87654',
    region: 'South', territory: 'Pune-1',
    creditLimit: 450000, creditUtilized: 210000, outstandingAmount: 80000,
    agingBuckets: { current: 50000, '30d': 20000, '60d': 10000, '90d': 0 },
    lastOrderDate: '2026-04-10', status: 'active',
    monthlySales: [
      { month: 'Nov', value: 55000 }, { month: 'Dec', value: 60000 }, { month: 'Jan', value: 58000 },
      { month: 'Feb', value: 65000 }, { month: 'Mar', value: 70000 }, { month: 'Apr', value: 68000 },
    ],
    topProducts: ['sku-8', 'sku-6', 'sku-13'],
    rangeCompliance: 82, schemeAchievement: 75,
    addedDate: '2025-01-10', newCustomersAdded: 11, marketShareProxy: 71,
    churnRiskScore: 12, healthScore: 84, gamificationPoints: 3650, badges: ['Scheme Achiever', 'Credit Star'],
  },
];

// ─── Mock Orders History ─────────────────────────────────────────────────────

export const mockOrders: Order[] = [
  {
    id: 'ORD-2026-0041', distributorId: 'dist-001', distributorName: 'Kisan Agro Traders',
    date: '2026-04-11', total: 48600, status: 'pending', smtRecsAccepted: 2, smtRecsShown: 5,
    items: [
      { skuId: 'sku-1', skuName: 'Product H', quantity: 20, price: 1200 },
      { skuId: 'sku-3', skuName: 'Product A', quantity: 10, price: 1500 },
      { skuId: 'sku-6', skuName: 'Product M', quantity: 3, price: 1800 },
    ],
  },
  {
    id: 'ORD-2026-0040', distributorId: 'dist-004', distributorName: 'Ramlal & Sons Agencies',
    date: '2026-04-11', total: 32400, status: 'confirmed', smtRecsAccepted: 3, smtRecsShown: 4,
    items: [
      { skuId: 'sku-7', skuName: 'Product C', quantity: 30, price: 680 },
      { skuId: 'sku-15', skuName: 'Product P', quantity: 15, price: 480 },
      { skuId: 'sku-9', skuName: 'Product D', quantity: 5, price: 950 },
    ],
  },
  {
    id: 'ORD-2026-0039', distributorId: 'dist-002', distributorName: 'Shiva Agri Solutions',
    date: '2026-04-10', total: 25500, status: 'dispatched', smtRecsAccepted: 1, smtRecsShown: 3,
    items: [
      { skuId: 'sku-2', skuName: 'Product S', quantity: 10, price: 850 },
      { skuId: 'sku-10', skuName: 'Product J', quantity: 25, price: 520 },
      { skuId: 'sku-14', skuName: 'Product K', quantity: 5, price: 760 },
    ],
  },
  {
    id: 'ORD-2026-0038', distributorId: 'dist-006', distributorName: 'Krishi Seva Kendra',
    date: '2026-04-09', total: 41200, status: 'delivered', smtRecsAccepted: 2, smtRecsShown: 4,
    items: [
      { skuId: 'sku-6', skuName: 'Product M', quantity: 8, price: 1800 },
      { skuId: 'sku-12', skuName: 'Product O', quantity: 12, price: 1100 },
      { skuId: 'sku-8', skuName: 'Product N', quantity: 4, price: 1350 },
    ],
  },
  {
    id: 'ORD-2026-0037', distributorId: 'dist-008', distributorName: 'Maha Agro Distributors',
    date: '2026-04-09', total: 55800, status: 'delivered', smtRecsAccepted: 4, smtRecsShown: 5,
    items: [
      { skuId: 'sku-8', skuName: 'Product N', quantity: 20, price: 1350 },
      { skuId: 'sku-13', skuName: 'Product F', quantity: 10, price: 890 },
      { skuId: 'sku-6', skuName: 'Product M', quantity: 10, price: 1800 },
    ],
  },
  {
    id: 'ORD-2026-0036', distributorId: 'dist-003', distributorName: 'Balaji Seeds & Chemicals',
    date: '2026-04-08', total: 18000, status: 'cancelled', smtRecsAccepted: 0, smtRecsShown: 4,
    items: [
      { skuId: 'sku-4', skuName: 'Product B', quantity: 5, price: 2100 },
      { skuId: 'sku-1', skuName: 'Product H', quantity: 5, price: 1200 },
    ],
  },
  {
    id: 'ORD-2026-0035', distributorId: 'dist-005', distributorName: 'Greenleaf Pesticides',
    date: '2026-04-07', total: 67500, status: 'delivered', smtRecsAccepted: 3, smtRecsShown: 6,
    items: [
      { skuId: 'sku-1', skuName: 'Product H', quantity: 25, price: 1200 },
      { skuId: 'sku-11', skuName: 'Product E', quantity: 10, price: 1750 },
      { skuId: 'sku-3', skuName: 'Product A', quantity: 10, price: 1500 },
    ],
  },
  {
    id: 'ORD-2026-0034', distributorId: 'dist-007', distributorName: 'Narmada Agro Centre',
    date: '2026-04-07', total: 22400, status: 'delivered', smtRecsAccepted: 2, smtRecsShown: 3,
    items: [
      { skuId: 'sku-10', skuName: 'Product J', quantity: 20, price: 520 },
      { skuId: 'sku-14', skuName: 'Product K', quantity: 10, price: 760 },
      { skuId: 'sku-5', skuName: 'Product I', quantity: 5, price: 900 },
    ],
  },
];

// ─── Mock Notifications ──────────────────────────────────────────────────────

export const mockNotifications: Notification[] = [
  { id: 'n1', title: 'Credit Limit Alert', message: 'Greenleaf Pesticides has reached 80% credit utilization. Review and take action.', type: 'alert', timestamp: '2026-04-11T14:30:00', read: false, actionUrl: '/distributors' },
  { id: 'n2', title: 'Scheme Expiry Reminder', message: 'Fungicide Combo Pack scheme expires in 15 days. Push eligible distributors.', type: 'task', timestamp: '2026-04-11T10:00:00', read: false },
  { id: 'n3', title: 'New Order Received', message: 'Kisan Agro Traders placed order ORD-2026-0041 worth ₹48,600.', type: 'info', timestamp: '2026-04-11T09:15:00', read: false, actionUrl: '/orders' },
  { id: 'n4', title: 'Collection Overdue', message: 'Balaji Seeds & Chemicals has ₹30,000 in 90+ day aging bucket.', type: 'alert', timestamp: '2026-04-10T16:00:00', read: true, actionUrl: '/distributors' },
  { id: 'n5', title: 'Scheme Achievement', message: 'Ramlal & Sons Agencies has crossed Silver slab in Kharif Dhamaka 2026!', type: 'success', timestamp: '2026-04-10T11:30:00', read: true },
  { id: 'n6', title: 'Range Gap Detected', message: '5 distributors in Central region have < 50% range compliance. Assign push action.', type: 'task', timestamp: '2026-04-09T08:00:00', read: true },
  { id: 'n7', title: 'Weekly Digest Ready', message: 'Your weekly performance summary for Week 14 is ready. Total sales: ₹4.2L.', type: 'info', timestamp: '2026-04-07T08:00:00', read: true },
  { id: 'n8', title: 'Monthly Summary Available', message: 'Your March 2026 performance & incentive summary is ready. View detailed report.', type: 'info', timestamp: '2026-04-05T08:00:00', read: true, actionUrl: '/reports' },
  { id: 'n9', title: 'Escalation SLA Breach', message: 'Escalation for Balaji Seeds & Chemicals has breached SLA. Immediate action required.', type: 'alert', timestamp: '2026-04-04T10:00:00', read: true, actionUrl: '/escalations' },
];

// ─── Mock Recommendation Events (for ROI tracking) ──────────────────────────

export const mockRecEvents: RecommendationEvent[] = [
  { id: 'rev-1', orderId: 'ORD-2026-0041', skuId: 'sku-6', skuName: 'Product M', type: 'next-best', reason: 'Top seller in beat', shown: true, clicked: true, accepted: true, timestamp: '2026-04-11T09:10:00' },
  { id: 'rev-2', orderId: 'ORD-2026-0041', skuId: 'sku-7', skuName: 'Product C', type: 'bundle', reason: 'Frequently bought with Product H', shown: true, clicked: true, accepted: true, timestamp: '2026-04-11T09:10:00' },
  { id: 'rev-3', orderId: 'ORD-2026-0041', skuId: 'sku-2', skuName: 'Product S', type: 'missing-range', reason: 'Missing must-stock SKU', shown: true, clicked: false, accepted: false, timestamp: '2026-04-11T09:10:00' },
  { id: 'rev-4', orderId: 'ORD-2026-0040', skuId: 'sku-15', skuName: 'Product P', type: 'next-best', reason: 'Seasonal demand – Kharif', shown: true, clicked: true, accepted: true, timestamp: '2026-04-11T08:45:00' },
  { id: 'rev-5', orderId: 'ORD-2026-0040', skuId: 'sku-9', skuName: 'Product D', type: 'bundle', reason: 'Frequently bought together', shown: true, clicked: true, accepted: true, timestamp: '2026-04-11T08:45:00' },
  { id: 'rev-6', orderId: 'ORD-2026-0039', skuId: 'sku-14', skuName: 'Product K', type: 'next-best', reason: 'Top seller in territory', shown: true, clicked: true, accepted: true, timestamp: '2026-04-10T14:20:00' },
  { id: 'rev-7', orderId: 'ORD-2026-0038', skuId: 'sku-8', skuName: 'Product N', type: 'bundle', reason: 'Scheme eligible – Fungicide Combo', shown: true, clicked: true, accepted: true, timestamp: '2026-04-09T10:05:00' },
  { id: 'rev-8', orderId: 'ORD-2026-0037', skuId: 'sku-13', skuName: 'Product F', type: 'next-best', reason: 'High margin push item', shown: true, clicked: true, accepted: true, timestamp: '2026-04-09T09:30:00' },
];

// ─── Phase 2: Mock Retailers ─────────────────────────────────────────────────

export const mockRetailers: Retailer[] = [
  { id: 'ret-001', name: 'Patel Seed Store', distributorId: 'dist-001', beatId: 'beat-1', region: 'North-West', territory: 'Ahmedabad-1', phone: '+91 99001 10011', lastVisit: '2026-04-10', lastOrder: '2026-04-08', conversionRate: 72, visitFrequency: 8, engagementScore: 85, status: 'active' },
  { id: 'ret-002', name: 'Shree Krishna Agro', distributorId: 'dist-001', beatId: 'beat-1', region: 'North-West', territory: 'Ahmedabad-1', phone: '+91 99002 20022', lastVisit: '2026-04-09', lastOrder: '2026-04-05', conversionRate: 65, visitFrequency: 6, engagementScore: 72, status: 'active' },
  { id: 'ret-003', name: 'Jai Kisan Pesticides', distributorId: 'dist-002', beatId: 'beat-2', region: 'Central', territory: 'Indore-2', phone: '+91 99003 30033', lastVisit: '2026-04-11', lastOrder: '2026-04-10', conversionRate: 80, visitFrequency: 10, engagementScore: 91, status: 'active' },
  { id: 'ret-004', name: 'Bharat Agri Mart', distributorId: 'dist-002', beatId: 'beat-2', region: 'Central', territory: 'Indore-2', phone: '+91 99004 40044', lastVisit: '2026-03-28', lastOrder: '2026-03-20', conversionRate: 40, visitFrequency: 3, engagementScore: 38, status: 'inactive' },
  { id: 'ret-005', name: 'Deccan Crop Care', distributorId: 'dist-003', beatId: 'beat-3', region: 'South', territory: 'Hyderabad-1', phone: '+91 99005 50055', lastVisit: '2026-04-02', lastOrder: '2026-03-25', conversionRate: 55, visitFrequency: 4, engagementScore: 48, status: 'active' },
  { id: 'ret-006', name: 'Sagar Seeds & Fertilizers', distributorId: 'dist-004', beatId: 'beat-4', region: 'East', territory: 'Kolkata-3', phone: '+91 99006 60066', lastVisit: '2026-04-11', lastOrder: '2026-04-11', conversionRate: 88, visitFrequency: 12, engagementScore: 95, status: 'active' },
  { id: 'ret-007', name: 'Rajasthan Krishi Bhandar', distributorId: 'dist-005', beatId: 'beat-5', region: 'North-West', territory: 'Jaipur-1', phone: '+91 99007 70077', lastVisit: '2026-03-15', lastOrder: '2026-02-28', conversionRate: 30, visitFrequency: 2, engagementScore: 22, status: 'churned' },
  { id: 'ret-008', name: 'Vidarbha Farm Supply', distributorId: 'dist-006', beatId: 'beat-6', region: 'Central', territory: 'Nagpur-2', phone: '+91 99008 80088', lastVisit: '2026-04-08', lastOrder: '2026-04-06', conversionRate: 70, visitFrequency: 7, engagementScore: 76, status: 'active' },
  { id: 'ret-009', name: 'MP Agri Solutions', distributorId: 'dist-007', beatId: 'beat-6', region: 'Central', territory: 'Bhopal-1', phone: '+91 99009 90099', lastVisit: '2026-04-07', lastOrder: '2026-04-04', conversionRate: 62, visitFrequency: 5, engagementScore: 64, status: 'active' },
  { id: 'ret-010', name: 'Pune Crop Center', distributorId: 'dist-008', beatId: 'beat-7', region: 'South', territory: 'Pune-1', phone: '+91 99010 10110', lastVisit: '2026-04-10', lastOrder: '2026-04-09', conversionRate: 75, visitFrequency: 9, engagementScore: 82, status: 'active' },
];

// ─── Phase 2: Mock Beat Plans ────────────────────────────────────────────────

export const mockBeatPlans: BeatPlan[] = [
  { id: 'beat-1', name: 'Ahmedabad Urban', tmId: 'tm-001', tmName: 'Ravi Mehta', territory: 'Ahmedabad-1', retailerIds: ['ret-001', 'ret-002'], visitSchedule: 'alternate', priority: 'high', status: 'active', recommendedFrequency: '3x per week', completionRate: 82 },
  { id: 'beat-2', name: 'Indore Rural Belt', tmId: 'tm-002', tmName: 'Amit Verma', territory: 'Indore-2', retailerIds: ['ret-003', 'ret-004'], visitSchedule: 'weekly', priority: 'medium', status: 'active', recommendedFrequency: '2x per week', completionRate: 65 },
  { id: 'beat-3', name: 'Hyderabad South', tmId: 'tm-003', tmName: 'Priya Reddy', territory: 'Hyderabad-1', retailerIds: ['ret-005'], visitSchedule: 'weekly', priority: 'high', status: 'active', recommendedFrequency: '3x per week', completionRate: 45 },
  { id: 'beat-4', name: 'Kolkata East', tmId: 'tm-001', tmName: 'Ravi Mehta', territory: 'Kolkata-3', retailerIds: ['ret-006'], visitSchedule: 'daily', priority: 'high', status: 'active', recommendedFrequency: 'Daily', completionRate: 92 },
  { id: 'beat-5', name: 'Jaipur Suburban', tmId: 'tm-004', tmName: 'Sanjay Gupta', territory: 'Jaipur-1', retailerIds: ['ret-007'], visitSchedule: 'biweekly', priority: 'low', status: 'draft', recommendedFrequency: '2x per week', completionRate: 30 },
  { id: 'beat-6', name: 'Nagpur-Bhopal Corridor', tmId: 'tm-002', tmName: 'Amit Verma', territory: 'Nagpur-2', retailerIds: ['ret-008', 'ret-009'], visitSchedule: 'alternate', priority: 'medium', status: 'active', recommendedFrequency: '3x per week', completionRate: 71 },
  { id: 'beat-7', name: 'Pune Metro', tmId: 'tm-003', tmName: 'Priya Reddy', territory: 'Pune-1', retailerIds: ['ret-010'], visitSchedule: 'alternate', priority: 'medium', status: 'active', recommendedFrequency: '3x per week', completionRate: 78 },
];

// ─── Phase 2: Mock Escalations ───────────────────────────────────────────────

export const mockEscalations: Escalation[] = [
  {
    id: 'esc-001', distributorId: 'dist-003', distributorName: 'Balaji Seeds & Chemicals',
    reason: 'Persistent declining sales trend for 4 consecutive months', severity: 'critical',
    slaDeadline: '2026-04-15', status: 'open', assignedTo: 'Priya Reddy', createdAt: '2026-04-01',
    notes: [
      { author: 'System', text: 'Auto-generated: Sales declined from ₹65K to ₹22K over 6 months', timestamp: '2026-04-01T08:00:00' },
      { author: 'Priya Reddy', text: 'Visited distributor. Competitor offering aggressive discounts on Insecticides.', timestamp: '2026-04-05T14:30:00' },
    ],
  },
  {
    id: 'esc-002', distributorId: 'dist-005', distributorName: 'Greenleaf Pesticides',
    reason: 'Credit utilization at 80% with ₹30K in 90+ day bucket', severity: 'high',
    slaDeadline: '2026-04-18', status: 'in-progress', assignedTo: 'Sanjay Gupta', createdAt: '2026-04-03',
    notes: [
      { author: 'System', text: 'Auto-generated: Credit health deteriorating. Outstanding ₹2.5L.', timestamp: '2026-04-03T08:00:00' },
      { author: 'Sanjay Gupta', text: 'Negotiated partial payment plan. ₹50K expected by Apr 12.', timestamp: '2026-04-08T11:00:00' },
      { author: 'Sanjay Gupta', text: 'Payment of ₹50K received. Monitoring remaining collections.', timestamp: '2026-04-12T09:00:00' },
    ],
  },
  {
    id: 'esc-003', distributorId: 'dist-003', distributorName: 'Balaji Seeds & Chemicals',
    reason: 'Range compliance dropped below 50% — only 45% SKU coverage', severity: 'medium',
    slaDeadline: '2026-04-20', status: 'open', assignedTo: 'Priya Reddy', createdAt: '2026-04-06',
    notes: [
      { author: 'System', text: 'Auto-generated: Must-stock SKU coverage at 45%, well below 75% target.', timestamp: '2026-04-06T08:00:00' },
    ],
  },
  {
    id: 'esc-004', distributorId: 'dist-007', distributorName: 'Narmada Agro Centre',
    reason: 'No order placed for herbicide category in 30 days despite Rabi season', severity: 'medium',
    slaDeadline: '2026-04-10', status: 'resolved', assignedTo: 'Amit Verma', createdAt: '2026-03-28',
    resolvedAt: '2026-04-07',
    notes: [
      { author: 'System', text: 'Auto-generated: Category gap detected — Herbicide orders missing.', timestamp: '2026-03-28T08:00:00' },
      { author: 'Amit Verma', text: 'Distributor was waiting for new batch pricing. Shared revised price list.', timestamp: '2026-04-02T10:00:00' },
      { author: 'Amit Verma', text: 'Order ORD-2026-0034 placed with Product J and Product K. Resolved.', timestamp: '2026-04-07T15:00:00' },
    ],
  },
];

// ─── Phase 2: Mock Action Plans ──────────────────────────────────────────────

export const mockActionPlans: ActionPlan[] = [
  {
    id: 'ap-001', distributorId: 'dist-003', distributorName: 'Balaji Seeds & Chemicals',
    type: 'underperformance', status: 'active', targetDate: '2026-04-30', createdBy: 'Priya Reddy',
    tasks: [
      { id: 'apt-1', description: 'Schedule face-to-face meeting with distributor owner', completed: true, dueDate: '2026-04-08' },
      { id: 'apt-2', description: 'Identify top 3 competitor products gaining share', completed: true, dueDate: '2026-04-10' },
      { id: 'apt-3', description: 'Propose counter-offer with scheme + credit extension', completed: false, dueDate: '2026-04-15' },
      { id: 'apt-4', description: 'Launch 2 retailer demo sessions in Hyderabad market', completed: false, dueDate: '2026-04-22' },
      { id: 'apt-5', description: 'Review monthly sales uplift against baseline', completed: false, dueDate: '2026-04-30' },
    ],
  },
  {
    id: 'ap-002', distributorId: 'dist-005', distributorName: 'Greenleaf Pesticides',
    type: 'credit-risk', status: 'active', targetDate: '2026-04-25', createdBy: 'Sanjay Gupta',
    tasks: [
      { id: 'apt-6', description: 'Collect ₹1L outstanding from 60+ day bucket', completed: true, dueDate: '2026-04-12' },
      { id: 'apt-7', description: 'Restructure credit terms — shift to 50% advance', completed: false, dueDate: '2026-04-18' },
      { id: 'apt-8', description: 'Monitor weekly collections for 3 consecutive weeks', completed: false, dueDate: '2026-04-25' },
    ],
  },
  {
    id: 'ap-003', distributorId: 'dist-003', distributorName: 'Balaji Seeds & Chemicals',
    type: 'range-gap', status: 'active', targetDate: '2026-04-28', createdBy: 'Priya Reddy',
    tasks: [
      { id: 'apt-9', description: 'Share must-stock SKU list with distributor', completed: true, dueDate: '2026-04-08' },
      { id: 'apt-10', description: 'Offer introductory discount on 5 missing SKUs', completed: false, dueDate: '2026-04-15' },
      { id: 'apt-11', description: 'Verify first orders for missing range placed', completed: false, dueDate: '2026-04-22' },
      { id: 'apt-12', description: 'Measure range compliance uplift to 65%+', completed: false, dueDate: '2026-04-28' },
    ],
  },
  {
    id: 'ap-004', distributorId: 'dist-004', distributorName: 'Ramlal & Sons Agencies',
    type: 'underperformance', status: 'completed', targetDate: '2026-04-05', createdBy: 'Ravi Mehta',
    tasks: [
      { id: 'apt-13', description: 'Increase visit frequency from weekly to alternate days', completed: true, dueDate: '2026-03-25' },
      { id: 'apt-14', description: 'Introduce 3 new premium SKUs through demo', completed: true, dueDate: '2026-04-01' },
      { id: 'apt-15', description: 'Track growth to 25%+ MoM', completed: true, dueDate: '2026-04-05' },
    ],
  },
];

// ─── Phase 2: Mock Competition Signals ───────────────────────────────────────

export const mockCompetitionSignals: CompetitionSignal[] = [
  { id: 'cs-001', distributorId: 'dist-003', distributorName: 'Balaji Seeds & Chemicals', competitorProduct: 'Product G1', competitorBrand: 'Company A', reportedBy: 'Priya Reddy', date: '2026-04-05', impactLevel: 'high', category: 'Insecticide', notes: 'Aggressive pricing at 20% discount. Multiple retailers switching.' },
  { id: 'cs-002', distributorId: 'dist-005', distributorName: 'Greenleaf Pesticides', competitorProduct: 'Product Q', competitorBrand: 'Company B', reportedBy: 'Sanjay Gupta', date: '2026-04-03', impactLevel: 'medium', category: 'Fungicide', notes: 'Free sprayer bundled with 10L purchase. Attractive offer in Jaipur market.' },
  { id: 'cs-003', distributorId: 'dist-001', distributorName: 'Kisan Agro Traders', competitorProduct: 'Product L', competitorBrand: 'Company C', reportedBy: 'Ravi Mehta', date: '2026-04-08', impactLevel: 'low', category: 'Herbicide', notes: 'Competitor sampling in Ahmedabad. No significant impact observed yet.' },
  { id: 'cs-004', distributorId: 'dist-003', distributorName: 'Balaji Seeds & Chemicals', competitorProduct: 'Product G2', competitorBrand: 'Company D', reportedBy: 'Priya Reddy', date: '2026-04-10', impactLevel: 'high', category: 'Insecticide', notes: 'Direct retailer scheme bypassing distributor. Churn risk is high.' },
  { id: 'cs-005', distributorId: 'dist-006', distributorName: 'Krishi Seva Kendra', competitorProduct: 'Product R', competitorBrand: 'Company B', reportedBy: 'Amit Verma', date: '2026-04-07', impactLevel: 'medium', category: 'Fungicide', notes: 'Retailer reports Product R gaining traction in soybean areas.' },
  { id: 'cs-006', distributorId: 'dist-008', distributorName: 'Maha Agro Distributors', competitorProduct: 'Thiamethoxam 25%', competitorBrand: 'Generic', reportedBy: 'Priya Reddy', date: '2026-04-09', impactLevel: 'low', category: 'Insecticide', notes: 'Low-cost generic gaining share in price-sensitive segment. Limited threat to premium.' },
];

// ─── Phase 2: Mock Monthly Digests ───────────────────────────────────────────

export const mockMonthlyDigests: MonthlyDigest[] = [
  { month: 'March', year: 2026, totalSales: 420000, orderCount: 45, topDistributor: 'Kisan Agro Traders', schemesAchieved: 12, creditHealthPct: 78, incentivePayout: 35000, avgBasketValue: 9333, smtConversion: 68, newDistributors: 2, rangeComplianceAvg: 75 },
  { month: 'February', year: 2026, totalSales: 385000, orderCount: 38, topDistributor: 'Maha Agro Distributors', schemesAchieved: 8, creditHealthPct: 82, incentivePayout: 28000, avgBasketValue: 10132, smtConversion: 62, newDistributors: 1, rangeComplianceAvg: 72 },
  { month: 'January', year: 2026, totalSales: 340000, orderCount: 32, topDistributor: 'Greenleaf Pesticides', schemesAchieved: 6, creditHealthPct: 85, incentivePayout: 22000, avgBasketValue: 10625, smtConversion: 58, newDistributors: 0, rangeComplianceAvg: 70 },
  { month: 'December', year: 2025, totalSales: 310000, orderCount: 28, topDistributor: 'Shiva Agri Solutions', schemesAchieved: 5, creditHealthPct: 88, incentivePayout: 18000, avgBasketValue: 11071, smtConversion: 55, newDistributors: 1, rangeComplianceAvg: 68 },
];

// ─── Phase 2: Mock Field Team Members ────────────────────────────────────────

export const mockFieldTeam: FieldTeamMember[] = [
  { id: 'tm-001', name: 'Ravi Mehta', role: 'TM', territory: 'Ahmedabad-1', region: 'North-West', distributorIds: ['dist-001', 'dist-004'], visitsCompleted: 48, visitsTarget: 52, conversionRate: 78, ordersInfluenced: 18, schemesAchieved: 4, revenueGenerated: 185000, rank: 1 },
  { id: 'tm-002', name: 'Amit Verma', role: 'TM', territory: 'Indore-2', region: 'Central', distributorIds: ['dist-002', 'dist-006', 'dist-007'], visitsCompleted: 42, visitsTarget: 52, conversionRate: 72, ordersInfluenced: 14, schemesAchieved: 3, revenueGenerated: 152000, rank: 2 },
  { id: 'tm-003', name: 'Priya Reddy', role: 'ASM', territory: 'Hyderabad-1', region: 'South', distributorIds: ['dist-003', 'dist-008'], visitsCompleted: 38, visitsTarget: 48, conversionRate: 65, ordersInfluenced: 12, schemesAchieved: 2, revenueGenerated: 128000, rank: 3 },
  { id: 'tm-004', name: 'Sanjay Gupta', role: 'TM', territory: 'Jaipur-1', region: 'North-West', distributorIds: ['dist-005'], visitsCompleted: 35, visitsTarget: 52, conversionRate: 58, ordersInfluenced: 8, schemesAchieved: 1, revenueGenerated: 95000, rank: 4 },
];

// Legacy single distributor export for backward compat
export const mockDistributor = mockDistributors[0];

// ─── Phase 3: Mock Order Templates ───────────────────────────────────────────

export const mockOrderTemplates: OrderTemplate[] = [
  {
    id: 'tpl-001', name: 'Kharif Starter Pack', distributorId: 'dist-001', category: 'seasonal',
    items: [
      { skuId: 'sku-1', skuName: 'Product H', quantity: 20, price: 1200 },
      { skuId: 'sku-3', skuName: 'Product A', quantity: 10, price: 1500 },
      { skuId: 'sku-7', skuName: 'Product C', quantity: 15, price: 680 },
      { skuId: 'sku-6', skuName: 'Product M', quantity: 5, price: 1800 },
    ],
    createdAt: '2026-03-15', lastUsed: '2026-04-08',
  },
  {
    id: 'tpl-002', name: 'Month-End Top-Up', distributorId: 'dist-001', category: 'recurring',
    items: [
      { skuId: 'sku-1', skuName: 'Product H', quantity: 10, price: 1200 },
      { skuId: 'sku-15', skuName: 'Product P', quantity: 20, price: 480 },
      { skuId: 'sku-14', skuName: 'Product K', quantity: 15, price: 760 },
    ],
    createdAt: '2026-02-28', lastUsed: '2026-03-30',
  },
  {
    id: 'tpl-003', name: 'Fungicide Season Bundle', distributorId: 'dist-006', category: 'seasonal',
    items: [
      { skuId: 'sku-6', skuName: 'Product M', quantity: 8, price: 1800 },
      { skuId: 'sku-8', skuName: 'Product N', quantity: 10, price: 1350 },
      { skuId: 'sku-12', skuName: 'Product O', quantity: 12, price: 1100 },
    ],
    createdAt: '2026-03-01',
  },
];

// ─── Phase 3: Mock Churn Signals ─────────────────────────────────────────────

export const mockChurnSignals: ChurnSignal[] = [
  { distributorId: 'dist-001', riskScore: 22, signals: ['Slight MoM decline in April', 'Credit utilization above 70%'], suggestedActions: ['Schedule TM visit', 'Share upcoming scheme details'], lastUpdated: '2026-04-12' },
  { distributorId: 'dist-002', riskScore: 15, signals: ['Healthy growth trajectory'], suggestedActions: ['Maintain engagement cadence'], lastUpdated: '2026-04-12' },
  { distributorId: 'dist-003', riskScore: 82, signals: ['4-month consecutive decline', 'Range compliance at 45%', '90+ day aging at ₹30K', 'Competitor switching detected'], suggestedActions: ['Immediate RSM intervention', 'Offer personalized retention scheme', 'Propose credit restructuring', 'Schedule competitor counter-action'], lastUpdated: '2026-04-12' },
  { distributorId: 'dist-004', riskScore: 8, signals: ['Strong upward growth'], suggestedActions: ['Consider credit limit increase', 'Upsell premium range'], lastUpdated: '2026-04-12' },
  { distributorId: 'dist-005', riskScore: 71, signals: ['3-month decline trend', 'Credit at 80%', 'High 90d aging ₹30K', 'Scheme achievement stagnating'], suggestedActions: ['Priority TM visit', 'Negotiate collection plan', 'Offer early payment discount'], lastUpdated: '2026-04-12' },
  { distributorId: 'dist-006', riskScore: 18, signals: ['Stable performance'], suggestedActions: ['Push for range expansion'], lastUpdated: '2026-04-12' },
  { distributorId: 'dist-007', riskScore: 25, signals: ['Below-average basket size', 'Limited product mix'], suggestedActions: ['Introduce premium SKUs', 'Share category benchmarks'], lastUpdated: '2026-04-12' },
  { distributorId: 'dist-008', riskScore: 12, signals: ['Consistent growth', 'Strong scheme participation'], suggestedActions: ['Maintain engagement', 'Consider territory expansion'], lastUpdated: '2026-04-12' },
];

// ─── Phase 3: Mock Health Score Cards ────────────────────────────────────────

export const mockHealthScores: HealthScoreCard[] = [
  { distributorId: 'dist-001', overallScore: 74, dimensions: { sales: 72, range: 72, scheme: 65, credit: 68, engagement: 80, collection: 85 }, trend: [{ month: 'Jan', score: 70 }, { month: 'Feb', score: 73 }, { month: 'Mar', score: 76 }, { month: 'Apr', score: 74 }], peerPercentile: 62 },
  { distributorId: 'dist-002', overallScore: 81, dimensions: { sales: 78, range: 88, scheme: 45, credit: 90, engagement: 85, collection: 92 }, trend: [{ month: 'Jan', score: 75 }, { month: 'Feb', score: 78 }, { month: 'Mar', score: 80 }, { month: 'Apr', score: 81 }], peerPercentile: 75 },
  { distributorId: 'dist-003', overallScore: 31, dimensions: { sales: 25, range: 45, scheme: 20, credit: 22, engagement: 30, collection: 40 }, trend: [{ month: 'Jan', score: 52 }, { month: 'Feb', score: 45 }, { month: 'Mar', score: 38 }, { month: 'Apr', score: 31 }], peerPercentile: 8 },
  { distributorId: 'dist-004', overallScore: 91, dimensions: { sales: 88, range: 92, scheme: 80, credit: 95, engagement: 92, collection: 98 }, trend: [{ month: 'Jan', score: 82 }, { month: 'Feb', score: 85 }, { month: 'Mar', score: 88 }, { month: 'Apr', score: 91 }], peerPercentile: 95 },
  { distributorId: 'dist-005', overallScore: 38, dimensions: { sales: 42, range: 60, scheme: 55, credit: 15, engagement: 35, collection: 20 }, trend: [{ month: 'Jan', score: 55 }, { month: 'Feb', score: 48 }, { month: 'Mar', score: 42 }, { month: 'Apr', score: 38 }], peerPercentile: 12 },
  { distributorId: 'dist-006', overallScore: 76, dimensions: { sales: 75, range: 78, scheme: 70, credit: 72, engagement: 80, collection: 82 }, trend: [{ month: 'Jan', score: 70 }, { month: 'Feb', score: 72 }, { month: 'Mar', score: 75 }, { month: 'Apr', score: 76 }], peerPercentile: 65 },
  { distributorId: 'dist-007', overallScore: 72, dimensions: { sales: 65, range: 85, scheme: 60, credit: 78, engagement: 70, collection: 75 }, trend: [{ month: 'Jan', score: 68 }, { month: 'Feb', score: 70 }, { month: 'Mar', score: 71 }, { month: 'Apr', score: 72 }], peerPercentile: 55 },
  { distributorId: 'dist-008', overallScore: 84, dimensions: { sales: 82, range: 82, scheme: 75, credit: 85, engagement: 88, collection: 90 }, trend: [{ month: 'Jan', score: 78 }, { month: 'Feb', score: 80 }, { month: 'Mar', score: 82 }, { month: 'Apr', score: 84 }], peerPercentile: 82 },
];

// ─── Phase 3: Mock Scheme Effectiveness ──────────────────────────────────────

export const mockSchemeEffectiveness: SchemeEffectiveness[] = [
  { schemeId: 'sch-1', schemeName: 'Kharif Dhamaka 2026', incrementalUplift: 28, baselineSales: 180000, schemePeriodSales: 230400, schemeCost: 18500, roi: 272, topResponders: [{ distributorName: 'Ramlal & Sons', uplift: 42 }, { distributorName: 'Kisan Agro', uplift: 35 }, { distributorName: 'Shiva Agri', uplift: 22 }], distributorReach: 6, slabAchievementRate: 62, sensitivitySegment: 'high' },
  { schemeId: 'sch-2', schemeName: 'Insecticide Power Play', incrementalUplift: 18, baselineSales: 120000, schemePeriodSales: 141600, schemeCost: 12000, roi: 180, topResponders: [{ distributorName: 'Maha Agro', uplift: 30 }, { distributorName: 'Krishi Seva', uplift: 20 }], distributorReach: 5, slabAchievementRate: 45, sensitivitySegment: 'medium' },
  { schemeId: 'sch-4', schemeName: 'Fungicide Combo Pack', incrementalUplift: 35, baselineSales: 95000, schemePeriodSales: 128250, schemeCost: 8500, roi: 391, topResponders: [{ distributorName: 'Krishi Seva', uplift: 48 }, { distributorName: 'Maha Agro', uplift: 38 }, { distributorName: 'Narmada Agro', uplift: 25 }], distributorReach: 4, slabAchievementRate: 58, sensitivitySegment: 'high' },
];

// ─── Phase 3: Mock Revenue Pulse ─────────────────────────────────────────────

export const mockRevenuePulse: RevenuePulse = {
  today: 148500,
  yesterday: 132000,
  mtd: 1842000,
  qtd: 5420000,
  mtdTarget: 2500000,
  qtdTarget: 7500000,
  byZone: [
    { zone: 'North-West', today: 52000, mtd: 680000, target: 850000, status: 'amber' },
    { zone: 'Central', today: 48000, mtd: 620000, target: 700000, status: 'green' },
    { zone: 'South', today: 28500, mtd: 312000, target: 550000, status: 'red' },
    { zone: 'East', today: 20000, mtd: 230000, target: 400000, status: 'amber' },
  ],
  schemeCountdown: [
    { distributorName: 'Kisan Agro Traders', schemeName: 'Kharif Dhamaka', gap: 12000, reward: 'Silver Coin (10g)' },
    { distributorName: 'Krishi Seva Kendra', schemeName: 'Fungicide Combo', gap: 5500, reward: 'Free Sprayer Nozzle' },
    { distributorName: 'Narmada Agro Centre', schemeName: 'Kharif Dhamaka', gap: 18000, reward: 'Silver Coin (10g)' },
  ],
  creditRiskNow: 2,
};

// ─── Phase 3: Mock Gamification Data ─────────────────────────────────────────

export const mockGamification: GamificationEntry[] = [
  { distributorId: 'dist-004', distributorName: 'Ramlal & Sons Agencies', totalPoints: 4200, breakdown: [{ category: 'Order Value', points: 1500 }, { category: 'Range Compliance', points: 920 }, { category: 'Scheme Achievement', points: 800 }, { category: 'Early Payments', points: 580 }, { category: 'App Activity', points: 400 }], badges: ['Range Champion', 'Scheme Achiever', 'Credit Star', 'Season Opener'], rank: 1, rankChange: 1 },
  { distributorId: 'dist-008', distributorName: 'Maha Agro Distributors', totalPoints: 3650, breakdown: [{ category: 'Order Value', points: 1350 }, { category: 'Range Compliance', points: 820 }, { category: 'Scheme Achievement', points: 750 }, { category: 'Early Payments', points: 430 }, { category: 'App Activity', points: 300 }], badges: ['Scheme Achiever', 'Credit Star'], rank: 2, rankChange: 0 },
  { distributorId: 'dist-002', distributorName: 'Shiva Agri Solutions', totalPoints: 3420, breakdown: [{ category: 'Order Value', points: 1100 }, { category: 'Range Compliance', points: 880 }, { category: 'Scheme Achievement', points: 450 }, { category: 'Early Payments', points: 620 }, { category: 'App Activity', points: 370 }], badges: ['Range Champion', 'Credit Star'], rank: 3, rankChange: 2 },
  { distributorId: 'dist-006', distributorName: 'Krishi Seva Kendra', totalPoints: 2960, breakdown: [{ category: 'Order Value', points: 1050 }, { category: 'Range Compliance', points: 780 }, { category: 'Scheme Achievement', points: 700 }, { category: 'Early Payments', points: 250 }, { category: 'App Activity', points: 180 }], badges: ['Scheme Achiever'], rank: 4, rankChange: -1 },
  { distributorId: 'dist-001', distributorName: 'Kisan Agro Traders', totalPoints: 2850, breakdown: [{ category: 'Order Value', points: 980 }, { category: 'Range Compliance', points: 720 }, { category: 'Scheme Achievement', points: 650 }, { category: 'Early Payments', points: 300 }, { category: 'App Activity', points: 200 }], badges: ['Scheme Achiever', 'Season Opener'], rank: 5, rankChange: -2 },
  { distributorId: 'dist-007', distributorName: 'Narmada Agro Centre', totalPoints: 2100, breakdown: [{ category: 'Order Value', points: 700 }, { category: 'Range Compliance', points: 850 }, { category: 'Scheme Achievement', points: 300 }, { category: 'Early Payments', points: 150 }, { category: 'App Activity', points: 100 }], badges: ['Range Champion'], rank: 6, rankChange: 0 },
  { distributorId: 'dist-005', distributorName: 'Greenleaf Pesticides', totalPoints: 1100, breakdown: [{ category: 'Order Value', points: 480 }, { category: 'Range Compliance', points: 300 }, { category: 'Scheme Achievement', points: 220 }, { category: 'Early Payments', points: 60 }, { category: 'App Activity', points: 40 }], badges: ['Season Opener'], rank: 7, rankChange: 0 },
  { distributorId: 'dist-003', distributorName: 'Balaji Seeds & Chemicals', totalPoints: 680, breakdown: [{ category: 'Order Value', points: 250 }, { category: 'Range Compliance', points: 180 }, { category: 'Scheme Achievement', points: 100 }, { category: 'Early Payments', points: 90 }, { category: 'App Activity', points: 60 }], badges: [], rank: 8, rankChange: -1 },
];

// ─── Phase 4 Types ─────────────────────────────────────────────────────────

export interface ProspectDistributor {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  territory: string;
  region: string;
  stage: 'identified' | 'meeting-done' | 'credit-check' | 'onboarded';
  estimatedTurnover: number;
  addedDate: string;
  lastActivity: string;
  notes: string;
  assignedTo: string;
  daysInStage: number;
}

export interface ProductLaunch {
  id: string;
  skuId: string;
  skuName: string;
  category: string;
  launchDate: string;
  targetPenetration: number;
  day7Penetration: number;
  day30Penetration: number;
  day90Penetration?: number;
  firstOrderDistributors: string[];
  repeatOrderRate: number;
  regionSpread: { region: string; distributors: number; penetration: number }[];
  notYetStocked: string[];
  status: 'launching' | 'ramp-up' | 'established';
}

export interface WeatherAlert {
  id: string;
  district: string;
  region: string;
  alertType: 'drought' | 'excess-rain' | 'frost' | 'pest-pressure';
  severity: 'high' | 'medium' | 'low';
  message: string;
  triggeredScheme?: string;
  recommendedSKUs: string[];
  campaignStatus: 'activated' | 'proposed' | 'pending';
  affectedDistributors: number;
  date: string;
}

export interface EarlyPaymentOffer {
  distributorId: string;
  distributorName: string;
  outstanding: number;
  bucket: '15d' | '30d' | '60d' | '90d+';
  discountPct: number;
  additionalCredit: number;
  offerExpiry: string;
  savingsAmount: number;
}

export interface SellThrough {
  distributorId: string;
  distributorName: string;
  primaryStock: number;
  estimatedSecondary: number;
  velocityRatio: number; // secondary/primary %
  slowMovingSKUs: { skuName: string; daysOnShelf: number; qty: number }[];
  coverageWeeks: number;
}

export interface CategoryMixInsight {
  distributorId: string;
  distributorName: string;
  territory: string;
  actualMix: { category: string; pct: number }[];
  benchmarkMix: { category: string; pct: number }[];
  overIndexed: string[];
  underIndexed: string[];
  complianceScore: number;
  suggestedSKUs: { category: string; skuName: string }[];
}

export interface DemandForecast {
  skuId: string;
  skuName: string;
  category: string;
  forecastPeakWeek: string;
  currentStock: number;
  forecastDemand: number;
  stockoutRisk: 'high' | 'medium' | 'low';
  confidence: number;
  cropStage: string;
  regions: string[];
}

export interface VisitDisposition {
  beatId: string;
  distributorId: string;
  visitDate: string;
  outcome: 'order-placed' | 'follow-up' | 'not-interested' | 'pending';
  orderValue?: number;
  followUpDate?: string;
  notes: string;
  tmName: string;
}

export interface RetailerLoyalty {
  retailerId: string;
  retailerName: string;
  tier: 'Silver' | 'Gold' | 'Platinum';
  points: number;
  nextTierPoints: number;
  nextTier: 'Gold' | 'Platinum' | 'Max';
  benefits: string[];
  redeemableValue: number;
  earnedThisMonth: number;
}

// ─── Phase 4: Mock Prospect Distributors ─────────────────────────────────────

export const mockProspects: ProspectDistributor[] = [
  { id: 'pros-001', name: 'Agri Future Traders', contactPerson: 'Mohan Verma', phone: '9876543210', territory: 'Pune-2', region: 'South', stage: 'meeting-done', estimatedTurnover: 1500000, addedDate: '2026-03-15', lastActivity: '2026-04-10', notes: 'Strong interest in fungicide range. Has existing Company A relationship.', assignedTo: 'Priya Reddy', daysInStage: 12 },
  { id: 'pros-002', name: 'Cropcare Distributors', contactPerson: 'Suresh Nair', phone: '9765432109', territory: 'Nashik-3', region: 'South', stage: 'credit-check', estimatedTurnover: 2200000, addedDate: '2026-02-20', lastActivity: '2026-04-18', notes: 'Credit bureau check initiated. Good CIBIL score reported.', assignedTo: 'Ravi Mehta', daysInStage: 5 },
  { id: 'pros-003', name: 'Kisaan Agro Supplies', contactPerson: 'Anil Sharma', phone: '9654321098', territory: 'Bhopal-1', region: 'Central', stage: 'identified', estimatedTurnover: 800000, addedDate: '2026-04-14', lastActivity: '2026-04-14', notes: 'Cold outreach via trade fair. Needs follow-up call.', assignedTo: 'Amit Verma', daysInStage: 12 },
  { id: 'pros-004', name: 'Sunrise Agro Hub', contactPerson: 'Kavita Patel', phone: '9543210987', territory: 'Surat-2', region: 'North-West', stage: 'onboarded', estimatedTurnover: 1800000, addedDate: '2026-01-10', lastActivity: '2026-04-20', notes: 'Onboarded 90 days ago. First order ₹85K placed.', assignedTo: 'Ravi Mehta', daysInStage: 2 },
  { id: 'pros-005', name: 'Fertile Fields Pvt Ltd', contactPerson: 'Ramesh Desai', phone: '9432109876', territory: 'Kolkata-4', region: 'East', stage: 'meeting-done', estimatedTurnover: 3000000, addedDate: '2026-03-28', lastActivity: '2026-04-22', notes: 'Large distributor. Decision maker met. Awaiting internal approval.', assignedTo: 'Sanjay Gupta', daysInStage: 8 },
];

// ─── Phase 4: Mock Product Launches ──────────────────────────────────────────

export const mockProductLaunches: ProductLaunch[] = [
  {
    id: 'launch-001', skuId: 'sku-12', skuName: 'Product O', category: 'Fungicide',
    launchDate: '2026-03-01', targetPenetration: 80,
    day7Penetration: 25, day30Penetration: 52, day90Penetration: 68,
    firstOrderDistributors: ['Ramlal & Sons', 'Shiva Agri', 'Krishi Seva', 'Maha Agro'],
    repeatOrderRate: 62,
    regionSpread: [
      { region: 'North-West', distributors: 2, penetration: 75 },
      { region: 'Central', distributors: 1, penetration: 50 },
      { region: 'South', distributors: 1, penetration: 65 },
      { region: 'East', distributors: 0, penetration: 0 },
    ],
    notYetStocked: ['Kisan Agro Traders', 'Greenleaf Pesticides', 'Balaji Seeds', 'Narmada Agro'],
    status: 'ramp-up',
  },
  {
    id: 'launch-002', skuId: 'sku-2', skuName: 'Product S', category: 'Biostimulant',
    launchDate: '2026-02-01', targetPenetration: 60,
    day7Penetration: 38, day30Penetration: 60, day90Penetration: 78,
    firstOrderDistributors: ['Ramlal & Sons', 'Maha Agro', 'Kisan Agro', 'Narmada Agro', 'Krishi Seva'],
    repeatOrderRate: 75,
    regionSpread: [
      { region: 'North-West', distributors: 2, penetration: 85 },
      { region: 'Central', distributors: 1, penetration: 70 },
      { region: 'South', distributors: 1, penetration: 60 },
      { region: 'East', distributors: 1, penetration: 65 },
    ],
    notYetStocked: ['Greenleaf Pesticides', 'Balaji Seeds'],
    status: 'established',
  },
];

// ─── Phase 4: Mock Weather Alerts ────────────────────────────────────────────

export const mockWeatherAlerts: WeatherAlert[] = [
  { id: 'wa-001', district: 'Vidarbha', region: 'Central', alertType: 'pest-pressure', severity: 'high', message: 'Pink bollworm pressure detected. Cotton crops at high risk in current stage.', triggeredScheme: 'Insecticide Power Play', recommendedSKUs: ['Product E', 'Product B', 'Product F'], campaignStatus: 'activated', affectedDistributors: 3, date: '2026-04-22' },
  { id: 'wa-002', district: 'Marathwada', region: 'South', alertType: 'drought', severity: 'medium', message: 'Below-normal rainfall predicted for next 2 weeks. Drought stress likely in Rabi.', triggeredScheme: 'Kharif Dhamaka 2026', recommendedSKUs: ['Product S', 'Product M'], campaignStatus: 'proposed', affectedDistributors: 2, date: '2026-04-21' },
  { id: 'wa-003', district: 'Jaipur Rural', region: 'North-West', alertType: 'excess-rain', severity: 'low', message: 'Unseasonal rainfall expected. Fungal disease risk elevated for wheat.', recommendedSKUs: ['Product M', 'Product N', 'Product O'], campaignStatus: 'pending', affectedDistributors: 2, date: '2026-04-23' },
];

// ─── Phase 4: Mock Early Payment Offers ──────────────────────────────────────

export const mockEarlyPaymentOffers: EarlyPaymentOffer[] = [
  { distributorId: 'dist-001', distributorName: 'Kisan Agro Traders', outstanding: 38000, bucket: '30d', discountPct: 0.25, additionalCredit: 25000, offerExpiry: '2026-05-05', savingsAmount: 950 },
  { distributorId: 'dist-003', distributorName: 'Balaji Seeds & Chemicals', outstanding: 85000, bucket: '90d+', discountPct: 0.5, additionalCredit: 0, offerExpiry: '2026-04-30', savingsAmount: 4250 },
  { distributorId: 'dist-005', distributorName: 'Greenleaf Pesticides', outstanding: 52000, bucket: '60d', discountPct: 0.35, additionalCredit: 10000, offerExpiry: '2026-05-08', savingsAmount: 1820 },
];

// ─── Phase 4: Mock Sell-Through ───────────────────────────────────────────────

export const mockSellThrough: SellThrough[] = [
  { distributorId: 'dist-001', distributorName: 'Kisan Agro Traders', primaryStock: 580000, estimatedSecondary: 420000, velocityRatio: 72, slowMovingSKUs: [{ skuName: 'Product D', daysOnShelf: 42, qty: 30 }, { skuName: 'Product K', daysOnShelf: 35, qty: 50 }], coverageWeeks: 3.2 },
  { distributorId: 'dist-003', distributorName: 'Balaji Seeds & Chemicals', primaryStock: 210000, estimatedSecondary: 95000, velocityRatio: 45, slowMovingSKUs: [{ skuName: 'Product N', daysOnShelf: 65, qty: 25 }, { skuName: 'Product S', daysOnShelf: 58, qty: 40 }, { skuName: 'Product B', daysOnShelf: 48, qty: 20 }], coverageWeeks: 7.1 },
  { distributorId: 'dist-004', distributorName: 'Ramlal & Sons Agencies', primaryStock: 750000, estimatedSecondary: 680000, velocityRatio: 91, slowMovingSKUs: [], coverageWeeks: 1.8 },
];

// ─── Phase 4: Mock Category Mix ───────────────────────────────────────────────

export const mockCategoryMix: CategoryMixInsight[] = [
  { distributorId: 'dist-001', distributorName: 'Kisan Agro Traders', territory: 'Ahmedabad-1', actualMix: [{ category: 'Herbicide', pct: 55 }, { category: 'Insecticide', pct: 28 }, { category: 'Fungicide', pct: 10 }, { category: 'Biostimulant', pct: 7 }], benchmarkMix: [{ category: 'Herbicide', pct: 35 }, { category: 'Insecticide', pct: 30 }, { category: 'Fungicide', pct: 25 }, { category: 'Biostimulant', pct: 10 }], overIndexed: ['Herbicide'], underIndexed: ['Fungicide'], complianceScore: 62, suggestedSKUs: [{ category: 'Fungicide', skuName: 'Product M' }, { category: 'Fungicide', skuName: 'Product O' }] },
  { distributorId: 'dist-002', distributorName: 'Shiva Agri Solutions', territory: 'Indore-2', actualMix: [{ category: 'Herbicide', pct: 30 }, { category: 'Insecticide', pct: 35 }, { category: 'Fungicide', pct: 28 }, { category: 'Biostimulant', pct: 7 }], benchmarkMix: [{ category: 'Herbicide', pct: 35 }, { category: 'Insecticide', pct: 30 }, { category: 'Fungicide', pct: 25 }, { category: 'Biostimulant', pct: 10 }], overIndexed: ['Insecticide'], underIndexed: ['Biostimulant'], complianceScore: 88, suggestedSKUs: [{ category: 'Biostimulant', skuName: 'Product S' }] },
  { distributorId: 'dist-003', distributorName: 'Balaji Seeds & Chemicals', territory: 'Hyderabad-1', actualMix: [{ category: 'Herbicide', pct: 15 }, { category: 'Insecticide', pct: 65 }, { category: 'Fungicide', pct: 15 }, { category: 'Biostimulant', pct: 5 }], benchmarkMix: [{ category: 'Herbicide', pct: 35 }, { category: 'Insecticide', pct: 30 }, { category: 'Fungicide', pct: 25 }, { category: 'Biostimulant', pct: 10 }], overIndexed: ['Insecticide'], underIndexed: ['Herbicide', 'Fungicide', 'Biostimulant'], complianceScore: 35, suggestedSKUs: [{ category: 'Herbicide', skuName: 'Product H' }, { category: 'Herbicide', skuName: 'Product J' }, { category: 'Fungicide', skuName: 'Product M' }] },
];

// ─── Phase 4: Mock Demand Forecasts ──────────────────────────────────────────

export const mockDemandForecasts: DemandForecast[] = [
  { skuId: 'sku-1', skuName: 'Product H', category: 'Herbicide', forecastPeakWeek: '2026-05-15', currentStock: 150, forecastDemand: 280, stockoutRisk: 'high', confidence: 87, cropStage: 'Kharif transplanting', regions: ['Central', 'East'] },
  { skuId: 'sku-3', skuName: 'Product A', category: 'Insecticide', forecastPeakWeek: '2026-05-22', currentStock: 80, forecastDemand: 120, stockoutRisk: 'medium', confidence: 78, cropStage: 'Cotton boll formation', regions: ['North-West', 'South'] },
  { skuId: 'sku-6', skuName: 'Product M', category: 'Fungicide', forecastPeakWeek: '2026-06-01', currentStock: 120, forecastDemand: 95, stockoutRisk: 'low', confidence: 72, cropStage: 'Soybean vegetative', regions: ['Central'] },
  { skuId: 'sku-11', skuName: 'Product E', category: 'Insecticide', forecastPeakWeek: '2026-05-10', currentStock: 60, forecastDemand: 150, stockoutRisk: 'high', confidence: 91, cropStage: 'Cotton pest pressure', regions: ['Central', 'North-West'] },
];

// ─── Phase 4: Mock Retailer Loyalty ──────────────────────────────────────────

export const mockRetailerLoyalty: RetailerLoyalty[] = [
  { retailerId: 'ret-001', retailerName: 'Green Valley Store', tier: 'Gold', points: 2450, nextTierPoints: 5000, nextTier: 'Platinum', benefits: ['Priority stock allocation', '2 extra credit days', '5% display discount'], redeemableValue: 245, earnedThisMonth: 380 },
  { retailerId: 'ret-002', retailerName: 'Kisaan Kendra', tier: 'Silver', points: 850, nextTierPoints: 2000, nextTier: 'Gold', benefits: ['Standard stock access', 'Scheme eligibility'], redeemableValue: 85, earnedThisMonth: 120 },
  { retailerId: 'ret-003', retailerName: 'Agri Plus Mart', tier: 'Platinum', points: 6800, nextTierPoints: 10000, nextTier: 'Max', benefits: ['First-pick stock', '5 extra credit days', '10% display discount', 'Co-branded materials', 'Field visit priority'], redeemableValue: 680, earnedThisMonth: 520 },
  { retailerId: 'ret-004', retailerName: 'Subhash Agro Store', tier: 'Silver', points: 1200, nextTierPoints: 2000, nextTier: 'Gold', benefits: ['Standard stock access', 'Scheme eligibility'], redeemableValue: 120, earnedThisMonth: 95 },
  { retailerId: 'ret-005', retailerName: 'Farmers Friend', tier: 'Gold', points: 3200, nextTierPoints: 5000, nextTier: 'Platinum', benefits: ['Priority stock allocation', '2 extra credit days', '5% display discount'], redeemableValue: 320, earnedThisMonth: 410 },
];

// ─── Phase 4: Mock Visit Dispositions ────────────────────────────────────────

export const mockVisitDispositions: VisitDisposition[] = [
  { beatId: 'beat-001', distributorId: 'dist-001', visitDate: '2026-04-22', outcome: 'order-placed', orderValue: 48600, notes: 'Placed Kharif starter pack. Close to scheme slab.', tmName: 'Ravi Mehta' },
  { beatId: 'beat-001', distributorId: 'dist-002', visitDate: '2026-04-22', outcome: 'follow-up', followUpDate: '2026-04-29', notes: 'Distributor interested in fungicide bundle. Will confirm next week.', tmName: 'Ravi Mehta' },
  { beatId: 'beat-002', distributorId: 'dist-003', visitDate: '2026-04-21', outcome: 'not-interested', notes: 'Balaji pushing competitor insecticide. Needs urgent intervention.', tmName: 'Amit Verma' },
  { beatId: 'beat-003', distributorId: 'dist-005', visitDate: '2026-04-20', outcome: 'follow-up', followUpDate: '2026-04-27', notes: 'Credit concern raised. RSM approval needed for extension.', tmName: 'Priya Reddy' },
];

// ─── Phase 5 Types: Gap Analysis Features ────────────────────────────────────

export interface JBPInitiative {
  id: string;
  title: string;
  category: 'volume' | 'range' | 'coverage' | 'payment';
  target: number;
  current: number;
  unit: string;
  status: 'on-track' | 'at-risk' | 'behind';
  dueDate: string;
}

export interface JBPPlan {
  id: string;
  distributorId: string;
  distributorName: string;
  region: string;
  territory: string;
  status: 'active' | 'completed' | 'draft';
  startDate: string;
  endDate: string;
  quarterlyTarget: number;
  quarterlyAchieved: number;
  initiatives: JBPInitiative[];
  lastReviewDate: string;
  nextReviewDate: string;
  ownerName: string;
  notes: string;
}

export interface CreditAdjustment {
  date: string;
  oldLimit: number;
  newLimit: number;
  reason: string;
  type: 'auto' | 'manual';
}

export interface CreditRuleResult {
  distributorId: string;
  distributorName: string;
  currentLimit: number;
  recommendedLimit: number;
  paymentVelocityScore: number;
  avgDSO: number;
  industryBenchmarkDSO: number;
  onTimePaymentPct: number;
  adjustmentHistory: CreditAdjustment[];
  riskGrade: 'A' | 'B' | 'C' | 'D';
  lastEvaluated: string;
}

export interface DigitalAdoptionMetric {
  distributorId: string;
  distributorName: string;
  region: string;
  digitalOrders: number;
  manualOrders: number;
  digitalPct: number;
  appLoginsThisMonth: number;
  featuresUsed: string[];
  adoptionTrend: number[];
  lastLoginDate: string;
  onboardedDate: string;
}

export interface InventoryForecastLive {
  skuId: string;
  skuName: string;
  category: string;
  currentStock: number;
  forecastDemand7d: number;
  forecastDemand30d: number;
  stockoutRiskLevel: 'critical' | 'high' | 'medium' | 'low';
  confidence: number;
  dataSources: string[];
  weatherImpact: 'positive' | 'neutral' | 'negative';
  cropCycleStage: string;
  workingCapitalImpact: number;
  restockRecommendation: number;
  lastUpdated: string;
}

// ─── Phase 5: Mock JBP Plans ─────────────────────────────────────────────────

export const mockJBPPlans: JBPPlan[] = [
  {
    id: 'jbp-001', distributorId: 'dist-004', distributorName: 'Ramlal & Sons Agencies', region: 'North-West', territory: 'Ahmedabad-1',
    status: 'active', startDate: '2026-01-01', endDate: '2026-06-30',
    quarterlyTarget: 850000, quarterlyAchieved: 720000,
    initiatives: [
      { id: 'ini-001', title: 'Increase Fungicide Volume by 25%', category: 'volume', target: 125, current: 98, unit: 'units', status: 'on-track', dueDate: '2026-06-30' },
      { id: 'ini-002', title: 'Add 3 New Retailer Outlets', category: 'coverage', target: 3, current: 2, unit: 'outlets', status: 'on-track', dueDate: '2026-05-31' },
      { id: 'ini-003', title: 'Achieve 90% Range Compliance', category: 'range', target: 90, current: 82, unit: '%', status: 'at-risk', dueDate: '2026-06-30' },
      { id: 'ini-004', title: 'Reduce DSO to 25 Days', category: 'payment', target: 25, current: 32, unit: 'days', status: 'at-risk', dueDate: '2026-06-30' },
    ],
    lastReviewDate: '2026-04-01', nextReviewDate: '2026-05-01', ownerName: 'Ravi Mehta',
    notes: 'Strong partner. Focus on fungicide range expansion and payment discipline.',
  },
  {
    id: 'jbp-002', distributorId: 'dist-008', distributorName: 'Maha Agro Distributors', region: 'Central', territory: 'Nagpur-2',
    status: 'active', startDate: '2026-01-01', endDate: '2026-06-30',
    quarterlyTarget: 650000, quarterlyAchieved: 580000,
    initiatives: [
      { id: 'ini-005', title: 'Launch Product S in 5 New Retailers', category: 'coverage', target: 5, current: 4, unit: 'retailers', status: 'on-track', dueDate: '2026-05-15' },
      { id: 'ini-006', title: 'Hit ₹7L Quarterly Target', category: 'volume', target: 700000, current: 580000, unit: '₹', status: 'at-risk', dueDate: '2026-06-30' },
      { id: 'ini-007', title: 'Maintain 95% On-Time Payments', category: 'payment', target: 95, current: 92, unit: '%', status: 'on-track', dueDate: '2026-06-30' },
    ],
    lastReviewDate: '2026-04-05', nextReviewDate: '2026-05-05', ownerName: 'Amit Verma',
    notes: 'Consistent performer. Push Product S penetration before monsoon.',
  },
  {
    id: 'jbp-003', distributorId: 'dist-002', distributorName: 'Shiva Agri Solutions', region: 'Central', territory: 'Indore-2',
    status: 'active', startDate: '2026-01-01', endDate: '2026-06-30',
    quarterlyTarget: 550000, quarterlyAchieved: 510000,
    initiatives: [
      { id: 'ini-008', title: 'Expand Biostimulant Category to 10%', category: 'range', target: 10, current: 7, unit: '%', status: 'at-risk', dueDate: '2026-06-30' },
      { id: 'ini-009', title: 'Achieve Scheme Platinum Slab', category: 'volume', target: 80000, current: 65000, unit: '₹', status: 'on-track', dueDate: '2026-05-31' },
    ],
    lastReviewDate: '2026-03-28', nextReviewDate: '2026-04-28', ownerName: 'Priya Reddy',
    notes: 'Review overdue. Schedule call this week.',
  },
  {
    id: 'jbp-004', distributorId: 'dist-006', distributorName: 'Krishi Seva Kendra', region: 'South', territory: 'Pune-1',
    status: 'completed', startDate: '2025-07-01', endDate: '2025-12-31',
    quarterlyTarget: 500000, quarterlyAchieved: 525000,
    initiatives: [
      { id: 'ini-010', title: 'Reach ₹5L Quarterly Sales', category: 'volume', target: 500000, current: 525000, unit: '₹', status: 'on-track', dueDate: '2025-12-31' },
      { id: 'ini-011', title: 'Onboard 4 Rural Retailers', category: 'coverage', target: 4, current: 4, unit: 'retailers', status: 'on-track', dueDate: '2025-12-31' },
    ],
    lastReviewDate: '2026-01-05', nextReviewDate: '-', ownerName: 'Sanjay Gupta',
    notes: 'Successfully completed. Exceeded target by 5%. Renewed for H1 2026.',
  },
];

// ─── Phase 5: Mock Credit Rule Engine ────────────────────────────────────────

export const mockCreditRules: CreditRuleResult[] = [
  {
    distributorId: 'dist-001', distributorName: 'Kisan Agro Traders', currentLimit: 200000, recommendedLimit: 180000,
    paymentVelocityScore: 62, avgDSO: 38, industryBenchmarkDSO: 28, onTimePaymentPct: 72,
    adjustmentHistory: [
      { date: '2026-04-01', oldLimit: 220000, newLimit: 200000, reason: 'DSO exceeded 35 days for 2 consecutive months', type: 'auto' },
      { date: '2026-01-15', oldLimit: 180000, newLimit: 220000, reason: 'Strong Kharif season performance', type: 'manual' },
    ],
    riskGrade: 'C', lastEvaluated: '2026-04-25',
  },
  {
    distributorId: 'dist-004', distributorName: 'Ramlal & Sons Agencies', currentLimit: 500000, recommendedLimit: 575000,
    paymentVelocityScore: 91, avgDSO: 18, industryBenchmarkDSO: 28, onTimePaymentPct: 96,
    adjustmentHistory: [
      { date: '2026-03-01', oldLimit: 450000, newLimit: 500000, reason: 'Consistent early payments for 3 months', type: 'auto' },
      { date: '2025-12-01', oldLimit: 400000, newLimit: 450000, reason: 'Q3 target exceeded by 15%', type: 'auto' },
    ],
    riskGrade: 'A', lastEvaluated: '2026-04-25',
  },
  {
    distributorId: 'dist-003', distributorName: 'Balaji Seeds & Chemicals', currentLimit: 150000, recommendedLimit: 120000,
    paymentVelocityScore: 35, avgDSO: 52, industryBenchmarkDSO: 28, onTimePaymentPct: 45,
    adjustmentHistory: [
      { date: '2026-04-10', oldLimit: 180000, newLimit: 150000, reason: '90d+ aging bucket exceeded ₹50K', type: 'auto' },
      { date: '2026-02-20', oldLimit: 200000, newLimit: 180000, reason: 'Payment default on 2 invoices', type: 'manual' },
    ],
    riskGrade: 'D', lastEvaluated: '2026-04-25',
  },
  {
    distributorId: 'dist-002', distributorName: 'Shiva Agri Solutions', currentLimit: 300000, recommendedLimit: 320000,
    paymentVelocityScore: 78, avgDSO: 24, industryBenchmarkDSO: 28, onTimePaymentPct: 88,
    adjustmentHistory: [
      { date: '2026-03-15', oldLimit: 280000, newLimit: 300000, reason: 'Improved DSO from 30 to 24 days', type: 'auto' },
    ],
    riskGrade: 'B', lastEvaluated: '2026-04-25',
  },
  {
    distributorId: 'dist-008', distributorName: 'Maha Agro Distributors', currentLimit: 400000, recommendedLimit: 430000,
    paymentVelocityScore: 85, avgDSO: 21, industryBenchmarkDSO: 28, onTimePaymentPct: 93,
    adjustmentHistory: [
      { date: '2026-02-01', oldLimit: 350000, newLimit: 400000, reason: 'JBP top performer — credit upgrade', type: 'manual' },
    ],
    riskGrade: 'A', lastEvaluated: '2026-04-25',
  },
];

// ─── Phase 5: Mock Digital Adoption Metrics ──────────────────────────────────

export const mockDigitalAdoption: DigitalAdoptionMetric[] = [
  { distributorId: 'dist-004', distributorName: 'Ramlal & Sons Agencies', region: 'North-West', digitalOrders: 42, manualOrders: 3, digitalPct: 93, appLoginsThisMonth: 28, featuresUsed: ['ordering', 'inventory', 'claims', 'reports'], adoptionTrend: [65, 72, 78, 85, 90, 93], lastLoginDate: '2026-04-27', onboardedDate: '2025-06-15' },
  { distributorId: 'dist-008', distributorName: 'Maha Agro Distributors', region: 'Central', digitalOrders: 38, manualOrders: 7, digitalPct: 84, appLoginsThisMonth: 22, featuresUsed: ['ordering', 'claims', 'reports'], adoptionTrend: [50, 58, 65, 72, 80, 84], lastLoginDate: '2026-04-26', onboardedDate: '2025-08-01' },
  { distributorId: 'dist-002', distributorName: 'Shiva Agri Solutions', region: 'Central', digitalOrders: 30, manualOrders: 10, digitalPct: 75, appLoginsThisMonth: 18, featuresUsed: ['ordering', 'inventory'], adoptionTrend: [40, 48, 55, 62, 70, 75], lastLoginDate: '2026-04-25', onboardedDate: '2025-09-10' },
  { distributorId: 'dist-006', distributorName: 'Krishi Seva Kendra', region: 'South', digitalOrders: 25, manualOrders: 15, digitalPct: 63, appLoginsThisMonth: 14, featuresUsed: ['ordering', 'claims'], adoptionTrend: [30, 38, 45, 52, 58, 63], lastLoginDate: '2026-04-24', onboardedDate: '2025-10-01' },
  { distributorId: 'dist-001', distributorName: 'Kisan Agro Traders', region: 'North-West', digitalOrders: 18, manualOrders: 22, digitalPct: 45, appLoginsThisMonth: 8, featuresUsed: ['ordering'], adoptionTrend: [15, 22, 28, 35, 40, 45], lastLoginDate: '2026-04-20', onboardedDate: '2025-07-20' },
  { distributorId: 'dist-007', distributorName: 'Narmada Agro Centre', region: 'North-West', digitalOrders: 12, manualOrders: 28, digitalPct: 30, appLoginsThisMonth: 5, featuresUsed: ['ordering'], adoptionTrend: [8, 12, 18, 22, 26, 30], lastLoginDate: '2026-04-18', onboardedDate: '2025-11-01' },
  { distributorId: 'dist-005', distributorName: 'Greenleaf Pesticides', region: 'East', digitalOrders: 5, manualOrders: 30, digitalPct: 14, appLoginsThisMonth: 2, featuresUsed: [], adoptionTrend: [5, 8, 10, 10, 12, 14], lastLoginDate: '2026-04-10', onboardedDate: '2025-12-15' },
  { distributorId: 'dist-003', distributorName: 'Balaji Seeds & Chemicals', region: 'South', digitalOrders: 3, manualOrders: 25, digitalPct: 11, appLoginsThisMonth: 1, featuresUsed: [], adoptionTrend: [2, 3, 5, 6, 8, 11], lastLoginDate: '2026-04-05', onboardedDate: '2026-01-10' },
];

// ─── Phase 5: Mock Live Inventory Forecasts ──────────────────────────────────

export const mockInventoryForecasts: InventoryForecastLive[] = [
  { skuId: 'sku-1', skuName: 'Product H', category: 'Herbicide', currentStock: 150, forecastDemand7d: 85, forecastDemand30d: 280, stockoutRiskLevel: 'critical', confidence: 92, dataSources: ['Weather API', 'Crop Calendar', 'Historical Sales'], weatherImpact: 'positive', cropCycleStage: 'Kharif Transplanting', workingCapitalImpact: -182000, restockRecommendation: 200, lastUpdated: '2026-04-28T06:00:00Z' },
  { skuId: 'sku-11', skuName: 'Product E', category: 'Insecticide', currentStock: 60, forecastDemand7d: 45, forecastDemand30d: 150, stockoutRiskLevel: 'critical', confidence: 91, dataSources: ['Weather API', 'Pest Pressure Model', 'Historical Sales'], weatherImpact: 'negative', cropCycleStage: 'Cotton Pest Pressure', workingCapitalImpact: -135000, restockRecommendation: 120, lastUpdated: '2026-04-28T06:00:00Z' },
  { skuId: 'sku-3', skuName: 'Product A', category: 'Insecticide', currentStock: 80, forecastDemand7d: 30, forecastDemand30d: 120, stockoutRiskLevel: 'high', confidence: 78, dataSources: ['Crop Calendar', 'Historical Sales'], weatherImpact: 'neutral', cropCycleStage: 'Cotton Boll Formation', workingCapitalImpact: -68000, restockRecommendation: 60, lastUpdated: '2026-04-28T06:00:00Z' },
  { skuId: 'sku-2', skuName: 'Product S', category: 'Biostimulant', currentStock: 200, forecastDemand7d: 35, forecastDemand30d: 110, stockoutRiskLevel: 'medium', confidence: 74, dataSources: ['Crop Calendar', 'Historical Sales'], weatherImpact: 'positive', cropCycleStage: 'Soybean Vegetative', workingCapitalImpact: -22000, restockRecommendation: 30, lastUpdated: '2026-04-28T06:00:00Z' },
  { skuId: 'sku-6', skuName: 'Product M', category: 'Fungicide', currentStock: 120, forecastDemand7d: 18, forecastDemand30d: 65, stockoutRiskLevel: 'low', confidence: 68, dataSources: ['Historical Sales'], weatherImpact: 'neutral', cropCycleStage: 'Soybean Vegetative', workingCapitalImpact: 45000, restockRecommendation: 0, lastUpdated: '2026-04-28T06:00:00Z' },
  { skuId: 'sku-4', skuName: 'Product N', category: 'Fungicide', currentStock: 95, forecastDemand7d: 12, forecastDemand30d: 48, stockoutRiskLevel: 'low', confidence: 65, dataSources: ['Historical Sales'], weatherImpact: 'positive', cropCycleStage: 'Pre-Monsoon Prep', workingCapitalImpact: 58000, restockRecommendation: 0, lastUpdated: '2026-04-28T06:00:00Z' },
];
