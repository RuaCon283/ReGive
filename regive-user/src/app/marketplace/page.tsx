'use client';
import { useTranslations } from "next-intl";
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { Select, Button, Alert } from 'antd';
import {
  ShoppingBag, RefreshCw, Heart, Repeat, ShieldCheck, TrendingUp,
  Sparkles, Leaf, Package, Backpack, Shirt, BookOpen, Laptop,
  Blocks, Home, Layers, Eye,
} from 'lucide-react';
import { marketplaceService } from '@/services/marketplaceService';
import { Product } from '@/types';
import { ProductCard } from '@/components/shared/ProductCard';
import { CardSkeleton } from '@/components/shared/LoadingSkeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { SearchInput } from '@/components/shared/SearchInput';
import { useLocalizedFormat } from "@/i18n/useLocalizedFormat";


export default function MarketplacePage() {
  const translate = useTranslations("ui");
  const CATEGORY_MAP: Record<string, { label: string; icon: React.ReactNode }> = {
    all: { label: translate("all_297"), icon: <Layers className="w-4 h-4" /> },
    bags: { label: translate("bags_298"), icon: <Backpack className="w-4 h-4" /> },
    clothing: { label: translate("clothing_299"), icon: <Shirt className="w-4 h-4" /> },
    books: { label: translate("books_300"), icon: <BookOpen className="w-4 h-4" /> },
    electronics: { label: translate("electronics_301"), icon: <Laptop className="w-4 h-4" /> },
    toys: { label: translate("toys_302"), icon: <Blocks className="w-4 h-4" /> },
    home: { label: translate("householdGoods_303"), icon: <Home className="w-4 h-4" /> },
    other: { label: translate("other_76"), icon: <Package className="w-4 h-4" /> },
  };

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [conditionFilter, setConditionFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('newest');

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params: any = {};
      if (categoryFilter !== 'all') params.category = categoryFilter;
      if (conditionFilter !== 'all') params.condition = conditionFilter;
      const data = await marketplaceService.listMarketplace(params);
      setProducts(data);
    } catch (err: any) {
      setError(err.message || translate("unableToLoadProducts_304"));
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, conditionFilter, translate]);

  useEffect(() => {
    fetchProducts();
  }, [categoryFilter, conditionFilter, fetchProducts]);

  // Extract categories dynamically
  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        const matchesSearch =
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description?.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'priceAsc') return a.price - b.price;
        if (sortBy === 'priceDesc') return b.price - a.price;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [products, searchQuery, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* ── Hero Banner ── */}
      <div className="bg-gradient-to-r from-p-s50 via-sec-s50 to-i-s50 rounded-3xl p-8 sm:p-10 shadow-md relative overflow-hidden border-2 border-p-s200/30">
        <div aria-hidden="true" className="absolute -top-12 right-[8%] w-48 h-48 rounded-full bg-[radial-gradient(circle,rgba(24,201,255,0.10)_0%,transparent_70%)] pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-p-s100 text-p-s700 text-xs font-bold border border-p-s200">
              <Repeat className="w-3.5 h-3.5" /><span>{translate("circularCharityMarketplace_305")}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-n-s900 tracking-tight">{translate("regiveFundraisingItems_306")}</h1>
            <p className="text-n-s500 text-sm leading-relaxed">

              {translate("everyItemHasBeen_307")} <strong className="text-n-s700">{translate("qualityInspected_308")}</strong>. <strong className="text-p-s600">{translate('revenueShare')}</strong>  {translate("goesDirectlyToCharityCampaignFunds_309")}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            {[
              { icon: <ShieldCheck className="w-5 h-5 text-p-s600" />, t: translate("inspection_310"), s: translate("aiStaff_311"), b: 'border-p-s200/50' },
              { icon: <Heart className="w-5 h-5 text-sec-s600" />, t: '100% Doanh thu', s: translate("charityFunds_312"), b: 'border-sec-s200/50' },
              { icon: <Leaf className="w-5 h-5 text-s-s600" />, t: translate("reuse_313"), s: translate("reduceWaste_314"), b: 'border-s-s200/50' },
            ].map((x, i) => (
              <div key={i} className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border ${x.b} shadow-sm`}>
                {x.icon}
                <div><p className="text-xs font-bold text-n-s800">{x.t}</p><p className="text-[10px] text-n-s400">{x.s}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Impact Stats Strip ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: <ShoppingBag className="w-4 h-4 text-p-s600" />, value: `${products.length}`, label: translate("itemsForSale_315"), bg: 'bg-p-s50' },
          { icon: <TrendingUp className="w-4 h-4 text-sec-s600" />, value: `${products.filter(p => p.stockQuantity <= 2 && p.stockQuantity > 0).length}`, label: translate("lowStock_316"), bg: 'bg-sec-s50' },
          { icon: <Sparkles className="w-4 h-4 text-w-s600" />, value: `${products.filter(p => p.latestAiAssessment?.suggestion).length}`, label: translate("aiAssessed_317"), bg: 'bg-w-s50' },
          { icon: <Repeat className="w-4 h-4 text-s-s600" />, value: `${categories.length}`, label: translate("category_318"), bg: 'bg-s-s50' },
        ].map((s, i) => (
          <div key={i} className={`${s.bg} rounded-2xl p-4 border border-white shadow-sm flex items-center gap-3`}>
            <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shadow-sm border border-gray-100 shrink-0">{s.icon}</div>
            <div><p className="text-lg font-black text-n-s800 leading-tight">{s.value}</p><p className="text-[11px] text-n-s400 font-medium">{s.label}</p></div>
          </div>
        ))}
      </div>

      {/* ── Category Pills ── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {Object.entries(CATEGORY_MAP).map(([key, { label, icon }]) => {
          const isActive = categoryFilter === key;
          return (
            <button
              key={key}
              onClick={() => setCategoryFilter(key)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-bold whitespace-nowrap border-2 transition-all cursor-pointer ${
                isActive
                  ? 'bg-p-s600 border-p-s600 text-white shadow-md shadow-p-s600/20'
                  : 'bg-white border-gray-200 text-n-s600 hover:border-p-s300 hover:text-p-s600 hover:bg-p-s50'
              }`}
            >
              {icon}<span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* ── Search + Sort Bar ── */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div className="flex-1">
          <SearchInput placeholder={translate("searchItemsByNameOrDescription_319")} value={searchQuery} onChange={setSearchQuery} />
        </div>
        <div className="flex flex-wrap sm:flex-nowrap gap-3 items-center">
          <Select value={conditionFilter} onChange={setConditionFilter} size="large" className="min-w-[160px]"
            options={[
              { label: translate("anyCondition_320"), value: 'all' },
              { label: translate("brandNew_321"), value: 'new' },
              { label: translate("likeNew_322"), value: 'like_new' },
              { label: translate("goodCondition_323"), value: 'good' },
              { label: translate("fairCondition_324"), value: 'fair' },
            ]}
          />
          <Select value={sortBy} onChange={setSortBy} size="large" className="min-w-[160px]"
            options={[
              { label: translate("newest_41"), value: 'newest' },
              { label: translate("priceLowHigh_325"), value: 'priceAsc' },
              { label: translate("priceHighLow_326"), value: 'priceDesc' },
            ]}
          />
          <Button icon={<RefreshCw className="w-4 h-4" />} onClick={fetchProducts} size="large" className="rounded-xl" title={translate("refresh_327")} />
        </div>
      </div>

      {/* ── Result count ── */}
      {!loading && filteredProducts.length > 0 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-n-s500">

            {translate("showing_328")} <strong className="text-n-s800">{filteredProducts.length}</strong>  {translate("items_329")}
            {categoryFilter !== 'all' && <span> {translate('outOf')} <strong className="text-p-s600">{CATEGORY_MAP[categoryFilter]?.label || categoryFilter}</strong></span>}
          </p>
        </div>
      )}

      {/* Error alert */}
      {error && <Alert message={translate("error_59")} description={error} type="error" showIcon />}

      {/* Product Grid */}
      {loading ? (
        <CardSkeleton count={8} />
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          title={translate("noMatchingProducts_330")}
          description={translate("noProductsCurrentlyMatchYourFilters_331")}
          actionText={translate("resetFilters_50")}
          onAction={() => {
            setSearchQuery('');
            setCategoryFilter('all');
            setConditionFilter('all');
            setSortBy('newest');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
