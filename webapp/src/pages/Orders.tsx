import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../services/api';
import type { SKU, Scheme, Distributor, Order, OrderTemplate, SellThrough, DemandForecast } from '../data/mockData';
import { mockDistributors, mockCategories } from '../data/mockData';
import {
  Plus, Minus, ShoppingCart, AlertCircle, Info, CheckCircle2, HelpCircle,
  Package, Search, X, ChevronDown, ChevronUp, Zap, TrendingUp,
  Clock, Star, ArrowRight, AlertTriangle, Sparkles, RefreshCw, Trash2, Copy, AlertOctagon, Activity
} from 'lucide-react';
import './Orders.css';

interface CartItem extends SKU {
  cartQuantity: number;
}

interface SchemeProgress {
  scheme: Scheme;
  eligibleTotal: number;
  currentSlabIndex: number;
  nextSlab: Scheme['slabs'][0] | null;
  percentToNext: number;
}

interface DistContext {
  lastOrder: Order | null;
  avgBasket: number;
  orderFrequency: string;
  totalOrders: number;
  topProducts: string[];
}

export function Orders() {
  const [skus, setSkus] = useState<SKU[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [distributor, setDistributor] = useState<Distributor | null>(null);
  const [distContext, setDistContext] = useState<DistContext | null>(null);
  const [sellThroughs, setSellThroughs] = useState<SellThrough[]>([]);
  const [demandForecasts, setDemandForecasts] = useState<DemandForecast[]>([]);
  const [recs, setRecs] = useState<{ nextBest: SKU[]; bundle: SKU[]; missingRange: SKU[] }>({ nextBest: [], bundle: [], missingRange: [] });
  const [oosAlternatives, setOosAlternatives] = useState<Record<string, SKU[]>>({});
  const [schemeSuggestions, setSchemeSuggestions] = useState<Record<string, { sku: SKU; suggestedQty: number }[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDistId, setSelectedDistId] = useState('dist-001');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedWhy, setExpandedWhy] = useState<string | null>(null);
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingDistId, setPendingDistId] = useState<string | null>(null);
  const [addedAnimation, setAddedAnimation] = useState<string | null>(null);
  const [expandedScheme, setExpandedScheme] = useState<string | null>(null);
  const [showDistContext, setShowDistContext] = useState(false);
  const [orderTemplates, setOrderTemplates] = useState<OrderTemplate[]>([]);
  const cartRef = useRef<HTMLDivElement>(null);

  // Load data
  useEffect(() => {
    async function load() {
      const [s, sch, dist, ctx, st, df] = await Promise.all([
        api.getSKUs(),
        api.getApplicableSchemes(selectedDistId),
        api.getDistributorContext(selectedDistId),
        api.getDistributorOrderHistory(selectedDistId),
        api.getSellThrough(),
        api.getDemandForecasts()
      ]);
      setSkus(s);
      setSchemes(sch);
      setDistributor(dist);
      setDistContext(ctx);
      setSellThroughs(st);
      setDemandForecasts(df);
      setIsLoading(false);

      // Load OOS alternatives
      const oosSKUs = s.filter(sk => sk.stock === 0);
      const altMap: Record<string, SKU[]> = {};
      for (const sku of oosSKUs) {
        altMap[sku.id] = await api.getOOSAlternatives(sku.id);
      }
      setOosAlternatives(altMap);

      // Load order templates
      const templates = await api.getOrderTemplates(selectedDistId);
      setOrderTemplates(templates);
    }
    load();
  }, [selectedDistId]);

  // Update recommendations when cart changes
  useEffect(() => {
    async function getRecs() {
      const r = await api.getRecommendations(cart.map(c => c.id), selectedDistId);
      setRecs(r);
    }
    getRecs();
  }, [cart, selectedDistId]);

  // Update scheme suggestions when cart or schemes change
  useEffect(() => {
    async function loadSuggestions() {
      const cartSkuIds = cart.map(c => c.id);
      const suggestions: Record<string, { sku: SKU; suggestedQty: number }[]> = {};
      for (const scheme of schemes) {
        const eligibleTotal = cart
          .filter(item => scheme.eligibleCategories.includes(item.category))
          .reduce((sum, item) => sum + (item.price * item.cartQuantity), 0);
        suggestions[scheme.id] = await api.getSchemeSuggestions(scheme, eligibleTotal, cartSkuIds);
      }
      setSchemeSuggestions(suggestions);
    }
    if (schemes.length > 0) loadSuggestions();
  }, [cart, schemes]);

  const addToCart = useCallback((sku: SKU, qty = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === sku.id);
      if (existing) {
        return prev.map(item => item.id === sku.id ? { ...item, cartQuantity: item.cartQuantity + qty } : item);
      }
      return [...prev, { ...sku, cartQuantity: qty }];
    });
    // Trigger add animation
    setAddedAnimation(sku.id);
    setTimeout(() => setAddedAnimation(null), 800);
  }, []);

  const updateQuantity = useCallback((skuId: string, delta: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.id === skuId) {
          const newQ = Math.max(0, item.cartQuantity + delta);
          return { ...item, cartQuantity: newQ };
        }
        return item;
      }).filter(item => item.cartQuantity > 0);
    });
  }, []);

  const setQuantity = useCallback((skuId: string, qty: number) => {
    if (qty <= 0) {
      setCart(prev => prev.filter(item => item.id !== skuId));
      return;
    }
    setCart(prev => {
      return prev.map(item => item.id === skuId ? { ...item, cartQuantity: qty } : item);
    });
  }, []);

  const removeFromCart = useCallback((skuId: string) => {
    setCart(prev => prev.filter(item => item.id !== skuId));
  }, []);

  const handleSubmitOrder = () => {
    setOrderSubmitted(true);
    setTimeout(() => {
      setOrderSubmitted(false);
      setCart([]);
      setCartDrawerOpen(false);
    }, 3000);
  };

  // Distributor switch with confirmation
  const handleDistributorChange = (newDistId: string) => {
    if (cart.length > 0) {
      setPendingDistId(newDistId);
      setShowConfirmDialog(true);
    } else {
      setSelectedDistId(newDistId);
      setCart([]);
    }
  };

  const confirmDistributorSwitch = () => {
    if (pendingDistId) {
      setSelectedDistId(pendingDistId);
      setCart([]);
      setPendingDistId(null);
    }
    setShowConfirmDialog(false);
  };

  // Add scheme suggestions to cart
  const addSchemeSuggestions = (schemeId: string) => {
    const suggestions = schemeSuggestions[schemeId] || [];
    for (const { sku, suggestedQty } of suggestions) {
      addToCart(sku, suggestedQty);
    }
  };

  // Calculations
  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.cartQuantity), 0);
  const cartItemCount = cart.reduce((s, i) => s + i.cartQuantity, 0);

  // Multi-scheme progress
  const schemeProgressList: SchemeProgress[] = schemes.map(scheme => {
    const eligibleTotal = cart
      .filter(item => scheme.eligibleCategories.includes(item.category))
      .reduce((sum, item) => sum + (item.price * item.cartQuantity), 0);

    let currentSlabIndex = -1;
    let nextSlab = null;
    for (let i = 0; i < scheme.slabs.length; i++) {
      if (eligibleTotal >= scheme.slabs[i].targetAmount) {
        currentSlabIndex = i;
      } else {
        nextSlab = scheme.slabs[i];
        break;
      }
    }

    const prevAmount = currentSlabIndex >= 0 ? scheme.slabs[currentSlabIndex].targetAmount : 0;
    const nextAmount = nextSlab ? nextSlab.targetAmount : eligibleTotal;
    const percentToNext = nextSlab
      ? Math.min(100, ((eligibleTotal - prevAmount) / (nextAmount - prevAmount)) * 100)
      : 100;

    return { scheme, eligibleTotal, currentSlabIndex, nextSlab, percentToNext };
  });

  const creditUtilizedNow = (distributor?.creditUtilized || 0) + cartTotal;
  const creditLimit = distributor?.creditLimit || 1;
  const creditPercent = (creditUtilizedNow / creditLimit) * 100;
  const isCreditWarning = creditPercent > 80;
  const isCreditDanger = creditPercent > 95;
  const creditAvailable = Math.max(0, creditLimit - creditUtilizedNow);

  // Filter SKUs
  const filteredSkus = skus.filter(sku => {
    if (categoryFilter !== 'All' && sku.category !== categoryFilter) return false;
    if (searchTerm && !sku.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const getReasonTag = (sku: SKU) => {
    if (sku.tags?.includes('top-seller')) return { tag: 'Top Seller in Beat', detail: `This product is among the top 3 most ordered SKUs in the ${distributor?.territory || ''} territory over the last 3 months.` };
    if (sku.tags?.includes('frequently-bought')) return { tag: 'Frequently Bought Together', detail: 'Basket analysis shows this product is commonly ordered alongside items already in your cart.' };
    if (sku.tags?.includes('scheme-eligible')) return { tag: 'Scheme Eligible', detail: `Adding this SKU will contribute towards your scheme progress.` };
    if (sku.tags?.includes('push-list')) return { tag: 'Marketing Push', detail: 'This product is on the current marketing focus list for priority distribution.' };
    if (sku.tags?.includes('new')) return { tag: 'New Launch', detail: 'Recently launched product with introductory offers available.' };
    return { tag: 'Recommended', detail: 'Recommended based on your ordering patterns.' };
  };

  const getCardClass = (sku: SKU) => {
    const classes = ['sku-card'];
    if (sku.stock === 0) classes.push('out-of-stock');
    if (sku.tags?.includes('scheme-eligible')) classes.push('card-scheme-eligible');
    if (sku.tags?.includes('push-list')) classes.push('card-push-list');
    if (sku.tags?.includes('top-seller')) classes.push('card-top-seller');
    if (sku.tags?.includes('new')) classes.push('card-new-launch');
    if (addedAnimation === sku.id) classes.push('card-added-anim');
    return classes.join(' ');
  };

  const getMarginBadge = (margin: string) => {
    switch (margin) {
      case 'high': return <span className="margin-badge margin-high" title="High Margin">●</span>;
      case 'medium': return <span className="margin-badge margin-medium" title="Medium Margin">●</span>;
      case 'low': return <span className="margin-badge margin-low" title="Low Margin">●</span>;
      default: return null;
    }
  };

  const getDistStatusBadge = (dist: typeof mockDistributors[0]) => {
    if (dist.status === 'at-risk') return <span className="dist-status-badge dist-at-risk">⚠</span>;
    if (dist.creditUtilized / dist.creditLimit > 0.8) return <span className="dist-status-badge dist-credit-warn">●</span>;
    return <span className="dist-status-badge dist-healthy">●</span>;
  };

  if (isLoading) return <div className="dashboard-loading"><div className="spinner"></div><p>Loading order workspace...</p></div>;

  return (
    <div className="orders-container animate-fade-in">
      {orderSubmitted && (
        <div className="order-success-toast">
          <CheckCircle2 size={20} /> Order submitted successfully! Redirecting...
        </div>
      )}

      {/* Confirmation dialog for distributor switch */}
      {showConfirmDialog && (
        <div className="confirm-overlay">
          <div className="confirm-dialog card">
            <AlertTriangle size={24} className="text-warning" />
            <h3>Switch Distributor?</h3>
            <p>Your cart has <strong>{cartItemCount} items (₹{cartTotal.toLocaleString()})</strong>. Switching distributors will clear your current cart.</p>
            <div className="confirm-actions">
              <button className="btn-secondary" onClick={() => setShowConfirmDialog(false)}>Cancel</button>
              <button className="btn-danger" onClick={confirmDistributorSwitch}>
                <Trash2 size={14} /> Clear & Switch
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="orders-main">
        <div className="orders-header">
          <div>
            <h1>Create Order</h1>
            {/* Enhanced distributor selector */}
            <div className="distributor-select-row">
              <div className="distributor-enhanced-select">
                <select value={selectedDistId} onChange={e => handleDistributorChange(e.target.value)} className="distributor-select">
                  {mockDistributors.map(d => (
                    <option key={d.id} value={d.id}>{d.name} ({d.region})</option>
                  ))}
                </select>
                {distributor && getDistStatusBadge(distributor)}
              </div>
              {/* Distributor context toggle */}
              <button
                className="dist-context-toggle"
                onClick={() => setShowDistContext(!showDistContext)}
                title="View distributor context"
              >
                <Info size={14} /> {showDistContext ? 'Hide' : 'Context'}
              </button>
            </div>
          </div>
          {/* Cart summary with click-to-expand */}
          <div className="cart-summary" onClick={() => cart.length > 0 && setCartDrawerOpen(!cartDrawerOpen)} ref={cartRef}>
            <div className={`cart-icon-wrapper ${addedAnimation ? 'cart-bounce' : ''}`}>
              <ShoppingCart size={20} className="text-primary" />
              {cartItemCount > 0 && <span className="cart-badge">{cartItemCount}</span>}
            </div>
            <div className="cart-total-info">
              <span className="cart-count">{cartItemCount} Items</span>
              <span className="cart-total-val">₹{cartTotal.toLocaleString()}</span>
            </div>
            {cart.length > 0 && (
              <ChevronDown size={16} className={`cart-chevron ${cartDrawerOpen ? 'rotated' : ''}`} />
            )}
            <button className="btn-primary" disabled={cart.length === 0} onClick={(e) => { e.stopPropagation(); handleSubmitOrder(); }}>Submit Order</button>
          </div>
        </div>

        {/* Distributor context panel */}
        {showDistContext && distContext && (
          <div className="dist-context-panel card animate-fade-in">
            <div className="context-grid">
              <div className="context-item">
                <Clock size={14} />
                <div>
                  <span className="context-label">Last Order</span>
                  <span className="context-value">{distContext.lastOrder ? `${distContext.lastOrder.date} — ₹${distContext.lastOrder.total.toLocaleString()}` : 'No orders'}</span>
                </div>
              </div>
              <div className="context-item">
                <ShoppingCart size={14} />
                <div>
                  <span className="context-label">Avg. Basket</span>
                  <span className="context-value">₹{distContext.avgBasket.toLocaleString()}</span>
                </div>
              </div>
              <div className="context-item">
                <RefreshCw size={14} />
                <div>
                  <span className="context-label">Order Frequency</span>
                  <span className="context-value">Every {distContext.orderFrequency}</span>
                </div>
              </div>
              <div className="context-item">
                <Star size={14} />
                <div>
                  <span className="context-label">Top Products</span>
                  <span className="context-value">{distContext.topProducts.slice(0, 3).join(', ') || 'N/A'}</span>
                </div>
              </div>
            </div>
            {distContext.lastOrder && (
              <div className="last-order-items">
                <span className="context-label">Last Order Items:</span>
                <div className="last-order-tags">
                  {distContext.lastOrder.items.map(item => (
                    <span key={item.skuId} className="last-order-tag">{item.skuName} ×{item.quantity}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Cart drawer */}
        {cartDrawerOpen && cart.length > 0 && (
          <div className="cart-drawer card animate-fade-in">
            <div className="cart-drawer-header">
              <h3><ShoppingCart size={16} /> Order Summary</h3>
              <button className="btn-icon" onClick={() => setCartDrawerOpen(false)}><X size={18} /></button>
            </div>
            <div className="cart-drawer-items">
              {cart.map(item => (
                <div key={item.id} className="cart-drawer-item">
                  <div className="cart-item-info">
                    <div className="cart-item-name-row">
                      <span className="cart-item-name">{item.name}</span>
                      {getMarginBadge(item.margin)}
                    </div>
                    <span className="cart-item-meta">{item.category} | ₹{item.price.toLocaleString()} × {item.cartQuantity}</span>
                  </div>
                  <div className="cart-item-controls">
                    <div className="qty-control">
                      <button onClick={(e) => { e.stopPropagation(); updateQuantity(item.id, -1); }}><Minus size={14} /></button>
                      <input
                        type="number"
                        className="qty-input"
                        value={item.cartQuantity}
                        onChange={(e) => { e.stopPropagation(); setQuantity(item.id, parseInt(e.target.value) || 0); }}
                        min={0}
                        onClick={(e) => e.stopPropagation()}
                      />
                      <button onClick={(e) => { e.stopPropagation(); updateQuantity(item.id, 1); }}><Plus size={14} /></button>
                    </div>
                    <span className="cart-item-total">₹{(item.price * item.cartQuantity).toLocaleString()}</span>
                    <button className="btn-icon btn-remove" onClick={(e) => { e.stopPropagation(); removeFromCart(item.id); }} title="Remove"><X size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
            <div className="cart-drawer-footer">
              <div className="cart-footer-row">
                <span>Total ({cartItemCount} items)</span>
                <strong>₹{cartTotal.toLocaleString()}</strong>
              </div>
              {/* Pre-submission scheme nudges */}
              {schemeProgressList.filter(sp => sp.nextSlab && (sp.nextSlab.targetAmount - sp.eligibleTotal) < 15000).map(sp => (
                <div key={sp.scheme.id} className="cart-scheme-nudge">
                  <Sparkles size={14} />
                  <span>Add <strong>₹{(sp.nextSlab!.targetAmount - sp.eligibleTotal).toLocaleString()}</strong> of {sp.scheme.eligibleCategories.join('/')} to win <strong>{sp.nextSlab!.reward}</strong>!</span>
                </div>
              ))}
              {isCreditDanger && (
                <div className="alert alert-danger" style={{ margin: '0.5rem 0 0' }}>
                  ⚠️ This order exceeds the credit limit. Consider splitting the order.
                </div>
              )}
            </div>
          </div>
        )}

        <div className="catalog-grid card">
          {/* Quick Start Templates */}
          {orderTemplates.length > 0 && (
            <div className="order-templates-strip">
              <div className="templates-label"><Copy size={14} /> Quick Start:</div>
              {orderTemplates.map(tpl => (
                <button key={tpl.id} className="template-btn" onClick={() => {
                  tpl.items.forEach(item => {
                    const sku = skus.find(s => s.id === item.skuId);
                    if (sku && sku.stock > 0) addToCart(sku, item.quantity);
                  });
                }} title={`${tpl.items.length} items — ₹${tpl.items.reduce((s, i) => s + i.price * i.quantity, 0).toLocaleString()}`}>
                  {tpl.category === 'seasonal' && '🌱'}
                  {tpl.category === 'recurring' && '🔄'}
                  {tpl.category === 'custom' && '📋'}
                  {tpl.name}
                </button>
              ))}
              {distContext?.lastOrder && (
                <button className="template-btn template-reorder" onClick={() => {
                  distContext.lastOrder!.items.forEach(item => {
                    const sku = skus.find(s => s.id === item.skuId);
                    if (sku && sku.stock > 0) addToCart(sku, item.quantity);
                  });
                }}>
                  <RefreshCw size={12} /> Reorder Last
                </button>
              )}
            </div>
          )}
          <div className="catalog-header">
            <h3>Product Catalog</h3>
            <div className="catalog-filters">
              <div className="catalog-search">
                <Search size={16} />
                <input type="text" placeholder="Search SKUs..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                {searchTerm && <button className="clear-search" onClick={() => setSearchTerm('')}><X size={14} /></button>}
              </div>
              <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="filter-select-sm">
                <option value="All">All Categories</option>
                {mockCategories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="sku-list">
            {filteredSkus.map(sku => (
              <div key={sku.id} className={getCardClass(sku)}>
                <div className="sku-info">
                  <div className="sku-name-row">
                    <h4>{sku.name}</h4>
                    {getMarginBadge(sku.margin)}
                    {sku.stock === 0 && <span className="oos-badge">Out of Stock</span>}
                  </div>
                  <p className="sku-meta">{sku.category} | {sku.packSize}</p>
                  {sku.cropTag && <p className="sku-crop-tag">{sku.cropTag} • {sku.seasonTag}</p>}
                  <p className="sku-price">₹{sku.price.toLocaleString()}</p>
                  {sku.stock > 0 && sku.lowStockThreshold && sku.stock <= sku.lowStockThreshold && (
                    <span className="low-stock-tag"><AlertOctagon size={11} /> Low Stock — Order Now</span>
                  )}
                  {sku.stock === 0 && sku.expectedRestockDate && (
                    <span className="restock-date-tag">Restock: {sku.expectedRestockDate}</span>
                  )}
                  {(() => {
                    const st = sellThroughs.find(s => s.distributorId === selectedDistId);
                    const isSlowMoving = st?.slowMovingSKUs.find(slow => slow.skuName === sku.name);
                    const df = demandForecasts.find(d => d.skuId === sku.id);
                    return (
                      <>
                        {isSlowMoving && (
                          <div className="sku-sellthrough" title={`Slow Moving: ${isSlowMoving.daysOnShelf} days on shelf`}>
                            <Activity size={12} className="text-danger" /> 
                            <span>Slow Mover</span>
                            <span className="st-inv-badge inv-low">{isSlowMoving.daysOnShelf}d</span>
                          </div>
                        )}
                        {!isSlowMoving && st && st.velocityRatio > 80 && (
                          <div className="sku-sellthrough" title={`High Velocity: ${st.velocityRatio}% sell-through`}>
                            <Activity size={12} className="text-success" /> 
                            <span>High Velocity</span>
                            <span className="st-inv-badge inv-opt">{st.coverageWeeks}w cov</span>
                          </div>
                        )}
                        {df && df.forecastDemand > df.currentStock && (
                          <div className="sku-demand-badge">
                            <TrendingUp size={12} className="text-warning" /> High Demand ({df.confidence}% conf.)
                            {df.stockoutRisk === 'high' && <span className="urgent-badge">Stock Up Now</span>}
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
                <div className="sku-tags-row">
                  {sku.tags?.slice(0, 2).map(tag => (
                    <span key={tag} className={`sku-tag ${tag === 'scheme-eligible' ? 'tag-scheme' : ''} ${tag === 'push-list' ? 'tag-push' : ''} ${tag === 'top-seller' ? 'tag-top' : ''} ${tag === 'new' ? 'tag-new' : ''}`}>
                      {tag === 'top-seller' && <TrendingUp size={10} />}
                      {tag === 'push-list' && <Zap size={10} />}
                      {tag === 'scheme-eligible' && <Star size={10} />}
                      {tag === 'new' && <Sparkles size={10} />}
                      {tag.replace('-', ' ')}
                    </span>
                  ))}
                </div>
                <div className="sku-actions">
                  {cart.find(c => c.id === sku.id) ? (
                    <div className="qty-control">
                      <button onClick={() => updateQuantity(sku.id, -1)}><Minus size={16} /></button>
                      <input
                        type="number"
                        className="qty-input"
                        value={cart.find(c => c.id === sku.id)?.cartQuantity || 0}
                        onChange={(e) => setQuantity(sku.id, parseInt(e.target.value) || 0)}
                        min={0}
                      />
                      <button onClick={() => updateQuantity(sku.id, 1)}><Plus size={16} /></button>
                    </div>
                  ) : (
                    <button
                      className={`${sku.tags?.some(t => ['push-list', 'scheme-eligible'].includes(t)) ? 'btn-primary btn-add-strategic' : 'btn-secondary'}`}
                      onClick={() => addToCart(sku)}
                      disabled={sku.stock === 0}
                    >
                      {sku.stock === 0 ? 'N/A' : (
                        <>
                          {sku.tags?.includes('push-list') && <Zap size={12} />}
                          {sku.tags?.includes('scheme-eligible') && <Star size={12} />}
                          Add
                        </>
                      )}
                    </button>
                  )}
                </div>
                {/* OOS Alternatives */}
                {sku.stock === 0 && oosAlternatives[sku.id]?.length > 0 && (
                  <div className="oos-alternatives">
                    <span className="oos-alt-label"><ArrowRight size={12} /> Try instead:</span>
                    {oosAlternatives[sku.id].map(alt => (
                      <div key={alt.id} className="oos-alt-item">
                        <span>{alt.name} <em>₹{alt.price}</em></span>
                        <button className="btn-mini" onClick={() => addToCart(alt)}>Add</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {filteredSkus.length === 0 && (
              <div className="no-results">No products found matching your filters.</div>
            )}
          </div>
        </div>
      </div>

      {/* SMT Panel - Right Side */}
      <aside className="smt-panel card">
        <div className="smt-header">
          <h2>Smart Order Assist</h2>
          <span className="ai-badge">AI Powered</span>
        </div>

        {/* Multi-Scheme Maximizer */}
        {schemeProgressList.length > 0 && (
          <div className="smt-section scheme-maximizer-section">
            <div className="section-title sticky-section-title">
              <CheckCircle2 size={18} className="text-success" />
              <h4>Scheme Maximizer</h4>
              <span className="scheme-count-badge">{schemeProgressList.length}</span>
            </div>
            {schemeProgressList.map(sp => (
              <div key={sp.scheme.id} className={`scheme-box ${sp.currentSlabIndex >= 0 ? 'scheme-active' : ''}`}>
                <div className="scheme-box-header" onClick={() => setExpandedScheme(expandedScheme === sp.scheme.id ? null : sp.scheme.id)}>
                  <p className="scheme-name">{sp.scheme.name}</p>
                  <div className="scheme-cats">
                    {sp.scheme.eligibleCategories.map(c => <span key={c} className="scheme-cat-tag">{c}</span>)}
                  </div>
                  {expandedScheme === sp.scheme.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </div>

                {/* Animated progress bar */}
                <div className="scheme-progress-bar-container">
                  <div className="scheme-progress-bar" style={{ width: `${sp.percentToNext}%` }}>
                    <div className="scheme-progress-glow"></div>
                  </div>
                  {/* Slab markers */}
                  {sp.scheme.slabs.map((slab, i) => {
                    const pct = sp.scheme.slabs.length > 1
                      ? (i / (sp.scheme.slabs.length - 1)) * 100
                      : 50;
                    return (
                      <div
                        key={i}
                        className={`slab-marker ${i <= sp.currentSlabIndex ? 'achieved' : ''}`}
                        style={{ left: `${pct}%` }}
                        title={`₹${(slab.targetAmount / 1000)}K — ${slab.reward}`}
                      >
                        <div className="slab-marker-dot"></div>
                      </div>
                    );
                  })}
                </div>

                {(expandedScheme === sp.scheme.id || schemeProgressList.length <= 2) && (
                  <div className="scheme-details animate-fade-in">
                    <div className="slab-steps">
                      {sp.scheme.slabs.map((slab, i) => (
                        <div key={i} className={`slab-step ${i <= sp.currentSlabIndex ? 'achieved' : ''} ${sp.nextSlab === slab ? 'next' : ''}`}>
                          <div className="slab-dot"></div>
                          <span className="slab-amount">₹{(slab.targetAmount / 1000)}K</span>
                          <span className="slab-reward-label">{slab.reward}</span>
                        </div>
                      ))}
                    </div>
                    {sp.nextSlab ? (
                      <div className="scheme-hint-row">
                        <p className="scheme-hint">
                          Add <strong>₹{(sp.nextSlab.targetAmount - sp.eligibleTotal).toLocaleString()}</strong> of eligible SKUs to win <strong>{sp.nextSlab.reward}</strong>
                        </p>
                        {schemeSuggestions[sp.scheme.id]?.length > 0 && (
                          <button className="btn-scheme-suggest" onClick={() => addSchemeSuggestions(sp.scheme.id)}>
                            <Sparkles size={12} /> Auto-fill
                          </button>
                        )}
                      </div>
                    ) : (
                      <p className="scheme-hint text-success">🎉 Max slab achieved!</p>
                    )}
                    {/* Scheme suggestion details */}
                    {expandedScheme === sp.scheme.id && schemeSuggestions[sp.scheme.id]?.length > 0 && sp.nextSlab && (
                      <div className="scheme-suggestions">
                        <span className="suggestions-label">Suggested adds:</span>
                        {schemeSuggestions[sp.scheme.id].map(({ sku, suggestedQty }) => (
                          <div key={sku.id} className="suggestion-item">
                            <span>{sku.name} ×{suggestedQty}</span>
                            <span className="suggestion-value">₹{(sku.price * suggestedQty).toLocaleString()}</span>
                            <button className="btn-mini" onClick={() => addToCart(sku, suggestedQty)}>Add</button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Credit Guardrail */}
        <div className="smt-section credit-meter">
          <div className="section-title">
            <AlertCircle size={18} className={isCreditDanger ? "text-danger" : isCreditWarning ? "text-warning" : "text-primary"} />
            <h4>Credit-Safe Growth</h4>
          </div>
          <div className="credit-box">
            <div className="progress-bar-container bg-muted">
              <div className={`progress-bar ${isCreditDanger ? 'bg-danger' : isCreditWarning ? 'bg-warning' : 'bg-primary'}`} style={{ width: `${Math.min(100, creditPercent)}%` }}></div>
              {/* Threshold markers */}
              <div className="credit-threshold" style={{ left: '80%' }} title="Warning threshold (80%)">
                <div className="threshold-line threshold-warning"></div>
              </div>
              <div className="credit-threshold" style={{ left: '95%' }} title="Critical threshold (95%)">
                <div className="threshold-line threshold-danger"></div>
              </div>
            </div>
            <div className="credit-labels">
              <span>Utilized: ₹{creditUtilizedNow.toLocaleString()}</span>
              <span>Available: ₹{creditAvailable.toLocaleString()}</span>
            </div>
            <div className="credit-labels">
              <span>Limit: ₹{distributor?.creditLimit.toLocaleString()}</span>
              <span className="credit-pct" style={{ color: isCreditDanger ? 'var(--color-danger)' : isCreditWarning ? 'var(--color-warning-dark)' : 'var(--color-text-muted)' }}>
                {Math.round(creditPercent)}%
              </span>
            </div>
            {isCreditDanger && (
              <div className="alert alert-danger">
                ⚠️ Credit limit exceeded! Consider splitting or booking order.
              </div>
            )}
            {isCreditWarning && !isCreditDanger && (
              <div className="alert alert-warning">
                ⚡ Approaching credit limit. ₹{creditAvailable.toLocaleString()} remaining.
              </div>
            )}
          </div>
        </div>

        {/* Recommendations with "Why this?" */}
        <div className="smt-section recommendations">
          <div className="section-title">
            <Info size={18} className="text-primary" />
            <h4>Recommendations</h4>
          </div>

          {recs.nextBest.length > 0 && (
            <div className="rec-group">
              <h5 className="text-muted">Next Best SKUs</h5>
              {recs.nextBest.map(sku => {
                const reason = getReasonTag(sku);
                return (
                  <div key={sku.id} className="rec-card">
                    <div className="rec-info">
                      <div className="rec-name-row">
                        <span className="rec-name">{sku.name}</span>
                        {getMarginBadge(sku.margin)}
                      </div>
                      <span className="rec-price">₹{sku.price}</span>
                      <span className="reason-tag">{reason.tag}</span>
                    </div>
                    <div className="rec-actions-col">
                      <button className="btn-icon" onClick={() => addToCart(sku)} title="Add to Cart"><Plus size={16} /></button>
                      <button className="why-btn" onClick={() => setExpandedWhy(expandedWhy === sku.id ? null : sku.id)}>
                        <HelpCircle size={13} /> Why?
                      </button>
                    </div>
                    {expandedWhy === sku.id && (
                      <div className="why-explanation animate-fade-in">
                        <p>{reason.detail}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {recs.bundle.length > 0 && (
            <div className="rec-group">
              <h5 className="text-muted">Frequently Bought Together</h5>
              {recs.bundle.map(sku => {
                const reason = getReasonTag(sku);
                return (
                  <div key={sku.id} className="rec-card bundle-card">
                    <div className="rec-info">
                      <div className="rec-name-row">
                        <span className="rec-name">{sku.name}</span>
                        {getMarginBadge(sku.margin)}
                      </div>
                      <span className="rec-price">₹{sku.price}</span>
                      <span className="reason-tag bg-warning-light text-warning-dark">{reason.tag}</span>
                    </div>
                    <div className="rec-actions-col">
                      <button className="btn-icon text-primary" onClick={() => addToCart(sku)} title="Add to Cart"><ShoppingCart size={16} /></button>
                      <button className="why-btn" onClick={() => setExpandedWhy(expandedWhy === sku.id ? null : sku.id)}>
                        <HelpCircle size={13} /> Why?
                      </button>
                    </div>
                    {expandedWhy === sku.id && (
                      <div className="why-explanation animate-fade-in"><p>{reason.detail}</p></div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {recs.missingRange.length > 0 && (
            <div className="rec-group">
              <h5 className="text-muted"><Package size={13} /> Missing Range (Must-Stock)</h5>
              {recs.missingRange.map(sku => (
                <div key={sku.id} className="rec-card missing-card">
                  <div className="rec-info">
                    <div className="rec-name-row">
                      <span className="rec-name">{sku.name}</span>
                      {getMarginBadge(sku.margin)}
                    </div>
                    <span className="rec-price">₹{sku.price}</span>
                    <span className="reason-tag bg-danger-light text-danger-dark">Missing Must-Stock</span>
                  </div>
                  <button className="btn-icon" onClick={() => addToCart(sku)} title="Add"><Plus size={16} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
