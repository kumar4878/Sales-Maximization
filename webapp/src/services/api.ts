import type { SKU, Distributor, Scheme, Order, Notification, RecommendationEvent, Retailer, BeatPlan, Escalation, ActionPlan, CompetitionSignal, MonthlyDigest, FieldTeamMember, OrderTemplate, ChurnSignal, HealthScoreCard, SchemeEffectiveness, RevenuePulse, GamificationEntry, ProspectDistributor, ProductLaunch, WeatherAlert, EarlyPaymentOffer, SellThrough, CategoryMixInsight, DemandForecast, VisitDisposition, RetailerLoyalty, JBPPlan, CreditRuleResult, DigitalAdoptionMetric, InventoryForecastLive } from '../data/mockData';
import { mockSKUs, mockSchemes, mockDistributors, mockOrders, mockNotifications, mockRecEvents, mockRetailers, mockBeatPlans, mockEscalations, mockActionPlans, mockCompetitionSignals, mockMonthlyDigests, mockFieldTeam, mockOrderTemplates, mockChurnSignals, mockHealthScores, mockSchemeEffectiveness, mockRevenuePulse, mockGamification, mockProspects, mockProductLaunches, mockWeatherAlerts, mockEarlyPaymentOffers, mockSellThrough, mockCategoryMix, mockDemandForecasts, mockRetailerLoyalty, mockVisitDispositions, mockJBPPlans, mockCreditRules, mockDigitalAdoption, mockInventoryForecasts } from '../data/mockData';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
  // ─── SKUs ──────────────────────────────────────────────────────────────
  getSKUs: async (category?: string): Promise<SKU[]> => {
    await delay(200);
    if (category) return mockSKUs.filter(s => s.category === category);
    return mockSKUs;
  },

  // ─── Schemes ───────────────────────────────────────────────────────────
  getSchemes: async (): Promise<Scheme[]> => {
    await delay(200);
    return mockSchemes;
  },

  // ─── Distributors ──────────────────────────────────────────────────────
  getDistributors: async (region?: string): Promise<Distributor[]> => {
    await delay(250);
    if (region && region !== 'All') return mockDistributors.filter(d => d.region === region);
    return mockDistributors;
  },

  getDistributorById: async (id: string): Promise<Distributor | undefined> => {
    await delay(150);
    return mockDistributors.find(d => d.id === id);
  },

  getDistributorContext: async (id?: string): Promise<Distributor> => {
    await delay(150);
    return mockDistributors.find(d => d.id === (id || 'dist-001')) || mockDistributors[0];
  },

  // ─── Orders ────────────────────────────────────────────────────────────
  getOrders: async (status?: string): Promise<Order[]> => {
    await delay(250);
    if (status && status !== 'all') return mockOrders.filter(o => o.status === status);
    return mockOrders;
  },

  // ─── Recommendations (distributor-personalized) ─────────────────────
  getRecommendations: async (cartSkuIds: string[], distributorId?: string) => {
    await delay(400);
    const dist = mockDistributors.find(d => d.id === (distributorId || 'dist-001'));
    const distOrders = mockOrders.filter(o => o.distributorId === (distributorId || 'dist-001'));
    const orderedSkuIds = new Set(distOrders.flatMap(o => o.items.map(i => i.skuId)));

    // Missing range: SKUs the distributor has never ordered, prioritized by category gaps
    const distCategories = new Set(
      dist?.topProducts.map(pid => mockSKUs.find(s => s.id === pid)?.category).filter(Boolean) || []
    );
    const missingRange = mockSKUs.filter(s =>
      !cartSkuIds.includes(s.id) &&
      !orderedSkuIds.has(s.id) &&
      s.stock > 0
    ).sort((a, b) => {
      // Prioritize categories the distributor doesn't carry
      const aGap = !distCategories.has(a.category) ? 1 : 0;
      const bGap = !distCategories.has(b.category) ? 1 : 0;
      return bGap - aGap || b.price - a.price;
    }).slice(0, 3);

    // Next best: territory-relevant top sellers + push products the distributor hasn't tried
    const nextBest = mockSKUs.filter(s =>
      !cartSkuIds.includes(s.id) &&
      s.stock > 0 &&
      (s.tags?.some(t => ['top-seller', 'push-list'].includes(t)) ||
       (dist?.topProducts.includes(s.id) && !orderedSkuIds.has(s.id)))
    ).sort((a, b) => {
      // Prioritize items from distributor's territory crop pattern
      const aRelevant = a.seasonTag === 'All' || a.tags?.includes('push-list') ? 1 : 0;
      const bRelevant = b.seasonTag === 'All' || b.tags?.includes('push-list') ? 1 : 0;
      return bRelevant - aRelevant || b.margin.localeCompare(a.margin);
    }).slice(0, 3);

    // Bundle: products frequently bought with items in cart or in distributor's order history
    const cartCategories = new Set(
      cartSkuIds.map(id => mockSKUs.find(s => s.id === id)?.category).filter(Boolean)
    );
    const bundle = mockSKUs.filter(s =>
      !cartSkuIds.includes(s.id) &&
      s.stock > 0 &&
      (s.tags?.includes('frequently-bought') ||
       (cartCategories.size > 0 && !cartCategories.has(s.category) && s.tags?.includes('scheme-eligible')))
    ).slice(0, 2);

    return { nextBest, bundle, missingRange };
  },

  // ─── Applicable Schemes (region-filtered) ─────────────────────────────
  getApplicableSchemes: async (distributorId: string): Promise<Scheme[]> => {
    await delay(200);
    const dist = mockDistributors.find(d => d.id === distributorId);
    if (!dist) return mockSchemes.filter(s => s.status === 'active');
    return mockSchemes.filter(s =>
      s.status === 'active' && s.eligibleRegions.includes(dist.region)
    );
  },

  // ─── OOS Alternatives ────────────────────────────────────────────────
  getOOSAlternatives: async (skuId: string): Promise<SKU[]> => {
    await delay(100);
    const oosSku = mockSKUs.find(s => s.id === skuId);
    if (!oosSku) return [];
    return mockSKUs.filter(s =>
      s.id !== skuId &&
      s.stock > 0 &&
      (s.category === oosSku.category || s.seasonTag === oosSku.seasonTag)
    ).sort((a, b) => {
      // Same category first, then same season
      const aScore = (a.category === oosSku.category ? 2 : 0) + (a.seasonTag === oosSku.seasonTag ? 1 : 0);
      const bScore = (b.category === oosSku.category ? 2 : 0) + (b.seasonTag === oosSku.seasonTag ? 1 : 0);
      return bScore - aScore;
    }).slice(0, 2);
  },

  // ─── Scheme Suggestions ──────────────────────────────────────────────
  getSchemeSuggestions: async (scheme: Scheme, currentEligibleTotal: number, cartSkuIds: string[]): Promise<{ sku: SKU; suggestedQty: number }[]> => {
    await delay(150);
    // Find the next un-achieved slab
    let nextSlab = null;
    for (const slab of scheme.slabs) {
      if (currentEligibleTotal < slab.targetAmount) {
        nextSlab = slab;
        break;
      }
    }
    if (!nextSlab) return [];

    const remaining = nextSlab.targetAmount - currentEligibleTotal;
    // Find eligible SKUs not yet in cart
    const eligibleSkus = mockSKUs.filter(s =>
      !cartSkuIds.includes(s.id) &&
      s.stock > 0 &&
      scheme.eligibleCategories.includes(s.category)
    ).sort((a, b) => b.margin.localeCompare(a.margin) || b.price - a.price);

    const suggestions: { sku: SKU; suggestedQty: number }[] = [];
    let accumulated = 0;
    for (const sku of eligibleSkus) {
      if (accumulated >= remaining) break;
      const qty = Math.min(Math.ceil((remaining - accumulated) / sku.price), sku.stock, 25);
      suggestions.push({ sku, suggestedQty: qty });
      accumulated += sku.price * qty;
    }
    return suggestions;
  },

  // ─── Distributor Order History Context ────────────────────────────────
  getDistributorOrderHistory: async (distributorId: string) => {
    await delay(150);
    const dist = mockDistributors.find(d => d.id === distributorId);
    const orders = mockOrders.filter(o => o.distributorId === distributorId)
      .sort((a, b) => b.date.localeCompare(a.date));
    const lastOrder = orders[0] || null;
    const avgBasket = orders.length > 0
      ? Math.round(orders.reduce((s, o) => s + o.total, 0) / orders.length)
      : 0;
    const orderFrequency = orders.length > 1
      ? `${Math.round(30 / orders.length)} days`
      : 'N/A';

    return {
      lastOrder,
      avgBasket,
      orderFrequency,
      totalOrders: orders.length,
      topProducts: (dist?.topProducts.map(pid => mockSKUs.find(s => s.id === pid)?.name).filter((n): n is string => !!n)) || [],
    };
  },

  // ─── Notifications ─────────────────────────────────────────────────────
  getNotifications: async (): Promise<Notification[]> => {
    await delay(150);
    return mockNotifications;
  },

  // ─── ROI / Analytics ───────────────────────────────────────────────────
  getRecEvents: async (): Promise<RecommendationEvent[]> => {
    await delay(200);
    return mockRecEvents;
  },

  getDashboardMetrics: async () => {
    await delay(300);
    const totalRevenue = mockOrders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);
    const activeDistributors = mockDistributors.filter(d => d.status === 'active').length;
    const atRiskDistributors = mockDistributors.filter(d => d.status === 'at-risk').length;
    const avgBasket = totalRevenue / mockOrders.filter(o => o.status !== 'cancelled').length;
    const recsShown = mockRecEvents.filter(e => e.shown).length;
    const recsAccepted = mockRecEvents.filter(e => e.accepted).length;
    const conversionRate = recsShown > 0 ? Math.round((recsAccepted / recsShown) * 100) : 0;

    const topGainers = [...mockDistributors]
      .filter(d => d.monthlySales.length >= 2)
      .map(d => {
        const sales = d.monthlySales;
        const current = sales[sales.length - 1].value;
        const prev = sales[sales.length - 2].value;
        return { ...d, growth: prev > 0 ? Math.round(((current - prev) / prev) * 100) : 0 };
      })
      .sort((a, b) => b.growth - a.growth);

    const topProducts = mockSKUs.map(sku => {
      const qty = mockOrders.flatMap(o => o.items).filter(i => i.skuId === sku.id)
        .reduce((s, i) => s + i.quantity, 0);
      const rev = mockOrders.flatMap(o => o.items).filter(i => i.skuId === sku.id)
        .reduce((s, i) => s + (i.quantity * i.price), 0);
      return { ...sku, totalQty: qty, totalRevenue: rev };
    }).filter(p => p.totalQty > 0).sort((a, b) => b.totalRevenue - a.totalRevenue);

    return {
      totalRevenue,
      activeDistributors,
      atRiskDistributors,
      totalDistributors: mockDistributors.length,
      newThisMonth: 14, // Synced with currentYearAdditions 'Apr' data
      avgBasket: Math.round(avgBasket),
      recsShown,
      recsAccepted,
      conversionRate,
      topGainers: topGainers.filter(d => d.growth >= 0).slice(0, 5),
      topDecliners: topGainers.slice().reverse().filter(d => d.growth < 0).slice(0, 5),
      topProducts: topProducts.slice(0, 5),
      schemeAchievementRate: Math.round(
        mockDistributors.reduce((s, d) => s + d.schemeAchievement, 0) / mockDistributors.length
      ),
      avgRangeCompliance: Math.round(
        mockDistributors.reduce((s, d) => s + d.rangeCompliance, 0) / mockDistributors.length
      ),
    };
  },

  // ─── Phase 2: Retailers ────────────────────────────────────────────────
  getRetailers: async (distributorId?: string): Promise<Retailer[]> => {
    await delay(200);
    if (distributorId) return mockRetailers.filter(r => r.distributorId === distributorId);
    return mockRetailers;
  },

  // ─── Phase 2: Beat Plans ──────────────────────────────────────────────
  getBeatPlans: async (territory?: string): Promise<BeatPlan[]> => {
    await delay(200);
    if (territory && territory !== 'All') return mockBeatPlans.filter(b => b.territory === territory);
    return mockBeatPlans;
  },

  // ─── Phase 2: Escalations ─────────────────────────────────────────────
  getEscalations: async (status?: string): Promise<Escalation[]> => {
    await delay(200);
    if (status && status !== 'all') return mockEscalations.filter(e => e.status === status);
    return mockEscalations;
  },

  // ─── Phase 2: Action Plans ────────────────────────────────────────────
  getActionPlans: async (distributorId?: string): Promise<ActionPlan[]> => {
    await delay(200);
    if (distributorId) return mockActionPlans.filter(a => a.distributorId === distributorId);
    return mockActionPlans;
  },

  // ─── Phase 2: Competition Signals ─────────────────────────────────────
  getCompetitionSignals: async (): Promise<CompetitionSignal[]> => {
    await delay(200);
    return mockCompetitionSignals;
  },

  // ─── Phase 2: Monthly Digests ─────────────────────────────────────────
  getMonthlyDigests: async (): Promise<MonthlyDigest[]> => {
    await delay(200);
    return mockMonthlyDigests;
  },

  // ─── Phase 2: Field Team ──────────────────────────────────────────────
  getFieldTeam: async (): Promise<FieldTeamMember[]> => {
    await delay(200);
    return mockFieldTeam;
  },

  // ─── Phase 2: Growth Analytics (FR-008, FR-011, FR-012) ───────────────
  getGrowthAnalytics: async () => {
    await delay(300);

    // FR-008: New distributor additions current vs prior year
    const currentYearAdditions = [
      { month: 'Jan', current: 15, prior: 10 },
      { month: 'Feb', current: 20, prior: 12 },
      { month: 'Mar', current: 22, prior: 18 },
      { month: 'Apr', current: 14, prior: 8 },
    ];

    // FR-011: New customer additions by TM
    const newCustomersByTM = mockFieldTeam.map(tm => ({
      id: tm.id,
      name: tm.name,
      territory: tm.territory,
      newCustomers: tm.distributorIds.reduce((sum, dId) => {
        const d = mockDistributors.find(dist => dist.id === dId);
        return sum + (d?.newCustomersAdded || 0);
      }, 0),
      target: 15,
    }));

    // FR-012: Market share proxy
    const marketShareData = mockDistributors.map(d => ({
      name: d.name,
      shareOfWallet: d.marketShareProxy,
      rangeAdoption: d.rangeCompliance,
    }));

    const avgMarketShare = Math.round(
      mockDistributors.reduce((s, d) => s + d.marketShareProxy, 0) / mockDistributors.length
    );

    return {
      currentYearAdditions,
      newCustomersByTM,
      marketShareData,
      avgMarketShare,
    };
  },

  // ─── Phase 3: Order Templates ──────────────────────────────────────────
  getOrderTemplates: async (distributorId?: string): Promise<OrderTemplate[]> => {
    await delay(200);
    if (distributorId) return mockOrderTemplates.filter(t => t.distributorId === distributorId);
    return mockOrderTemplates;
  },

  getRepeatOrderSuggestion: async (distributorId: string) => {
    await delay(200);
    const orders = mockOrders.filter(o => o.distributorId === distributorId)
      .sort((a, b) => b.date.localeCompare(a.date));
    const lastOrder = orders[0] || null;
    if (!lastOrder) return null;
    // Find scheme-eligible SKUs not in last order
    const lastSkuIds = new Set(lastOrder.items.map(i => i.skuId));
    const newSchemeEligible = mockSKUs.filter(s =>
      !lastSkuIds.has(s.id) && s.stock > 0 && s.tags?.includes('scheme-eligible')
    ).slice(0, 3);
    return { lastOrder, deltaSuggestions: newSchemeEligible };
  },

  // ─── Phase 3: Churn Signals ────────────────────────────────────────────
  getChurnSignals: async (): Promise<ChurnSignal[]> => {
    await delay(200);
    return mockChurnSignals;
  },

  // ─── Phase 3: Health Score Cards ───────────────────────────────────────
  getHealthScoreCard: async (distributorId?: string): Promise<HealthScoreCard[]> => {
    await delay(200);
    if (distributorId) return mockHealthScores.filter(h => h.distributorId === distributorId);
    return mockHealthScores;
  },

  // ─── Phase 3: Scheme Effectiveness ─────────────────────────────────────
  getSchemeEffectiveness: async (): Promise<SchemeEffectiveness[]> => {
    await delay(250);
    return mockSchemeEffectiveness;
  },

  // ─── Phase 3: Revenue Pulse ────────────────────────────────────────────
  getRevenuePulse: async (): Promise<RevenuePulse> => {
    await delay(200);
    return mockRevenuePulse;
  },

  // ─── Phase 3: Gamification ─────────────────────────────────────────────
  getGamificationData: async (): Promise<GamificationEntry[]> => {
    await delay(200);
    return mockGamification;
  },

  // ─── Phase 4 ───────────────────────────────────────────────────────────
  getProspects: async (): Promise<ProspectDistributor[]> => {
    await delay(200);
    return mockProspects;
  },
  getProductLaunches: async (): Promise<ProductLaunch[]> => {
    await delay(200);
    return mockProductLaunches;
  },
  getWeatherAlerts: async (): Promise<WeatherAlert[]> => {
    await delay(150);
    return mockWeatherAlerts;
  },
  getEarlyPaymentOffers: async (distributorId?: string): Promise<EarlyPaymentOffer[]> => {
    await delay(150);
    if (distributorId) return mockEarlyPaymentOffers.filter(o => o.distributorId === distributorId);
    return mockEarlyPaymentOffers;
  },
  getSellThrough: async (): Promise<SellThrough[]> => {
    await delay(200);
    return mockSellThrough;
  },
  getCategoryMix: async (): Promise<CategoryMixInsight[]> => {
    await delay(200);
    return mockCategoryMix;
  },
  getDemandForecasts: async (): Promise<DemandForecast[]> => {
    await delay(200);
    return mockDemandForecasts;
  },
  getRetailerLoyalty: async (): Promise<RetailerLoyalty[]> => {
    await delay(200);
    return mockRetailerLoyalty;
  },
  getVisitDispositions: async (): Promise<VisitDisposition[]> => {
    await delay(150);
    return mockVisitDispositions;
  },

  // ─── Phase 5: JBP Plans ────────────────────────────────────────────────
  getJBPPlans: async (status?: string): Promise<JBPPlan[]> => {
    await delay(250);
    if (status && status !== 'all') return mockJBPPlans.filter(p => p.status === status);
    return mockJBPPlans;
  },
  getJBPPlanById: async (id: string): Promise<JBPPlan | undefined> => {
    await delay(150);
    return mockJBPPlans.find(p => p.id === id);
  },

  // ─── Phase 5: Credit Rule Engine ───────────────────────────────────────
  getCreditRuleEngine: async (distributorId?: string): Promise<CreditRuleResult[]> => {
    await delay(200);
    if (distributorId) return mockCreditRules.filter(r => r.distributorId === distributorId);
    return mockCreditRules;
  },

  // ─── Phase 5: Digital Adoption ─────────────────────────────────────────
  getDigitalAdoptionMetrics: async (): Promise<DigitalAdoptionMetric[]> => {
    await delay(200);
    return mockDigitalAdoption;
  },

  // ─── Phase 5: Live Inventory Forecasts ─────────────────────────────────
  getInventoryForecasts: async (): Promise<InventoryForecastLive[]> => {
    await delay(250);
    return mockInventoryForecasts;
  },
};
