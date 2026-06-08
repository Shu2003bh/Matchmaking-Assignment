'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore, useSyncAuth } from '../../hooks/useStore.js';
import { 
  Users, Heart, Send, CheckCircle, Calendar, Search, Sparkles, SlidersHorizontal,
  ChevronDown, X, LogOut, ArrowUpDown, MessageSquare, Info, Sun, Moon
} from 'lucide-react';

const CITIES = ['Bangalore', 'Mumbai', 'Delhi NCR', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata', 'Gurgaon', 'Noida', 'Ahmedabad'];
const RELIGIONS = ['Hindu', 'Muslim', 'Sikh', 'Christian', 'Jain', 'Buddhist', 'Parsi', 'No Religion'];
const STATUS_TAGS = ['New Lead', 'Onboarding', 'Profile Verified', 'Match Review', 'Match Sent', 'Meeting Scheduled', 'Active', 'Paused'];

export default function DashboardPage() {
  const router = useRouter();
  const syncAuth = useSyncAuth();
  const logout = useAppStore((state) => state.logout);
  const isAuthenticated = useAppStore((state) => state.isAuthenticated);
  const isMounted = useAppStore((state) => state.isMounted);
  const user = useAppStore((state) => state.user);
  const darkMode = useAppStore((state) => state.darkMode);
  const toggleDarkMode = useAppStore((state) => state.toggleDarkMode);

  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [nlpSearchTerm, setNlpSearchTerm] = useState('');
  const [nlpApplied, setNlpApplied] = useState(false);
  const [activeNlpFilters, setActiveNlpFilters] = useState(null);
  
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedReligion, setSelectedReligion] = useState('');
  const [selectedRelocate, setSelectedRelocate] = useState('');
  const [selectedChildren, setSelectedChildren] = useState('');
  
  const [ageMin, setAgeMin] = useState('');
  const [ageMax, setAgeMax] = useState('');
  const [incomeMin, setIncomeMin] = useState('');
  const [incomeMax, setIncomeMax] = useState('');
  const [selectedSort, setSelectedSort] = useState('nameAsc');
  const [selectedKpiFilter, setSelectedKpiFilter] = useState('');
  
  // Data States
  const [customers, setCustomers] = useState([]);
  const [kpis, setKpis] = useState({
    total: 0,
    activeMatches: 0,
    introductionsSent: 0,
    pendingReviews: 0,
    meetingsScheduled: 0
  });
  const [loading, setLoading] = useState(true);
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);

  useEffect(() => {
    syncAuth();
  }, [syncAuth]);

  // Auth Guard
  useEffect(() => {
    if (isMounted && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isMounted, isAuthenticated, router]);

  // Fetch Customers & Compute KPIs
  const fetchCustomers = async (useNlp = false) => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (searchTerm) query.append('search', searchTerm);
      if (selectedStatus) query.append('status', selectedStatus);
      if (selectedCity) query.append('city', selectedCity);
      if (selectedReligion) query.append('religion', selectedReligion);
      if (selectedRelocate) query.append('relocate', selectedRelocate);
      if (selectedChildren) query.append('children', selectedChildren);
      if (ageMin) query.append('ageMin', ageMin);
      if (ageMax) query.append('ageMax', ageMax);
      if (incomeMin) query.append('incomeMin', incomeMin);
      if (incomeMax) query.append('incomeMax', incomeMax);
      if (selectedSort) query.append('sort', selectedSort);

      if (useNlp && nlpSearchTerm) {
        query.append('nlpSearch', nlpSearchTerm);
      }

      const response = await fetch(`/api/customers?${query.toString()}`);
      const data = await response.json();

      if (response.ok && data.success) {
        setCustomers(data.customers);
        
        if (useNlp && data.nlpApplied) {
          setNlpApplied(true);
          setActiveNlpFilters(data.nlpFilters);
          
          const f = data.nlpFilters;
          if (f.city) setSelectedCity(f.city);
          if (f.religion) setSelectedReligion(f.religion);
          if (f.ageMin) setAgeMin(String(f.ageMin));
          if (f.ageMax) setAgeMax(String(f.ageMax));
          if (f.incomeMin) setIncomeMin(String(f.incomeMin));
          if (f.incomeMax) setIncomeMax(String(f.incomeMax));
          if (f.relocate) setSelectedRelocate(f.relocate);
          if (f.children) setSelectedChildren(f.children);
        }
      }
    } catch (error) {
      console.error('Error loading directory:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isMounted && isAuthenticated) {
      fetchCustomers();
    }
  }, [isMounted, isAuthenticated, selectedStatus, selectedCity, selectedReligion, selectedRelocate, selectedChildren, ageMin, ageMax, incomeMin, incomeMax, selectedSort]);

  useEffect(() => {
    const fetchKpis = async () => {
      try {
        const response = await fetch('/api/customers');
        const data = await response.json();
        if (response.ok && data.success) {
          const list = data.customers;
          
          const total = list.length;
          const pendingReviews = list.filter(c => c.status === 'Match Review').length;
          const meetingsScheduled = list.filter(c => c.status === 'Meeting Scheduled').length;
          const activeMatches = list.filter(c => c.status === 'Active').length;
          
          let introductionsSent = list.filter(c => ['Match Sent', 'Meeting Scheduled', 'Active'].includes(c.status)).length;

          setKpis({
            total,
            activeMatches,
            introductionsSent,
            pendingReviews,
            meetingsScheduled
          });
        }
      } catch (err) {
        console.error(err);
      }
    };
    if (isMounted && isAuthenticated) {
      fetchKpis();
    }
  }, [isMounted, isAuthenticated]);

  const handleNlpSearch = (e) => {
    e.preventDefault();
    if (!nlpSearchTerm.trim()) return;
    fetchCustomers(true);
  };

  const clearNlpFilters = () => {
    setNlpSearchTerm('');
    setNlpApplied(false);
    setActiveNlpFilters(null);
    
    setSelectedCity('');
    setSelectedReligion('');
    setAgeMin('');
    setAgeMax('');
    setIncomeMin('');
    setIncomeMax('');
    setSelectedRelocate('');
    setSelectedChildren('');
    
    setSearchTerm('');
    fetchCustomers();
  };

  const handleKpiClick = (kpi) => {
    if (selectedKpiFilter === kpi) {
      setSelectedKpiFilter('');
      setSelectedStatus('');
      return;
    }
    setSelectedKpiFilter(kpi);
    if (kpi === 'total') {
      setSelectedStatus('');
    } else if (kpi === 'activeMatches') {
      setSelectedStatus('Active');
    } else if (kpi === 'pendingReviews') {
      setSelectedStatus('Match Review');
    } else if (kpi === 'meetingsScheduled') {
      setSelectedStatus('Meeting Scheduled');
    } else if (kpi === 'introductionsSent') {
      setSelectedStatus('');
    }
  };

  useEffect(() => {
    if (selectedStatus === 'Active') {
      setSelectedKpiFilter('activeMatches');
    } else if (selectedStatus === 'Match Review') {
      setSelectedKpiFilter('pendingReviews');
    } else if (selectedStatus === 'Meeting Scheduled') {
      setSelectedKpiFilter('meetingsScheduled');
    } else if (selectedStatus === '') {
      if (selectedKpiFilter !== 'introductionsSent' && selectedKpiFilter !== 'total') {
        setSelectedKpiFilter('');
      }
    } else {
      setSelectedKpiFilter('');
    }
  }, [selectedStatus]);

  const resetAllFilters = () => {
    setSearchTerm('');
    setSelectedStatus('');
    setSelectedCity('');
    setSelectedReligion('');
    setSelectedRelocate('');
    setSelectedChildren('');
    setAgeMin('');
    setAgeMax('');
    setIncomeMin('');
    setIncomeMax('');
    setSelectedKpiFilter('');
    clearNlpFilters();
  };

  const getStatusBadgeStyles = (status) => {
    switch (status) {
      case 'New Lead':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Onboarding':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Profile Verified':
        return 'bg-teal-50 text-teal-700 border-teal-200';
      case 'Match Review':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Match Sent':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Meeting Scheduled':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Active':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Paused':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  const displayedCustomers = selectedKpiFilter === 'introductionsSent'
    ? customers.filter(c => ['Match Sent', 'Meeting Scheduled', 'Active'].includes(c.status))
    : customers;

  if (!isMounted || !isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-8 py-5 flex items-center justify-between transition-colors duration-200">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-rose-500 to-amber-500 shadow-md shadow-rose-500/10">
            <Heart className="h-5.5 w-5.5 text-white fill-white/10" />
          </div>
          <span className="text-xl lg:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Aura<span className="text-rose-500">Match</span>
          </span>
          <span className="text-xs font-semibold text-slate-400 bg-slate-100 dark:bg-slate-850 px-2 py-0.5 rounded uppercase tracking-wider ml-2.5">
            Operations
          </span>
        </div>

        <div className="flex items-center gap-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-450 flex items-center justify-center font-bold text-sm">
              MA
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{user?.username || 'Matchmaker Admin'}</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">Relationship Manager</p>
            </div>
          </div>
          
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-450 border border-slate-200/60 dark:border-slate-700/60 transition duration-200 cursor-pointer"
            title="Toggle theme mode"
          >
            {darkMode ? <Sun className="h-5 w-5 text-amber-500" /> : <Moon className="h-5 w-5" />}
          </button>

          <button
            onClick={() => {
              logout();
              router.replace('/login');
            }}
            className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-450 hover:text-rose-600 dark:hover:text-rose-400 bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/30 px-3.5 py-2 rounded-lg border border-slate-200/60 dark:border-slate-700/60 transition duration-205 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 lg:p-8 space-y-8 max-w-7xl w-full mx-auto">
        <section className="grid grid-cols-2 md:grid-cols-5 gap-6">
          {/* Total Clients Card */}
          <div 
            onClick={() => handleKpiClick('total')}
            className={`cursor-pointer p-6 lg:p-7 rounded-2xl border shadow-sm flex flex-col justify-between transition-all duration-200 hover:shadow-md hover:-translate-y-1 active:scale-[0.98] ${
              selectedKpiFilter === 'total' 
                ? 'border-slate-800 dark:border-slate-200 bg-slate-50/80 dark:bg-slate-800/40 ring-2 ring-slate-800/10 dark:ring-slate-200/10' 
                : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-slate-350 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-450">
              <span className="text-xs lg:text-sm font-semibold uppercase tracking-wider">Total Clients</span>
              <Users className="h-5.5 w-5.5 text-slate-400 dark:text-slate-500" />
            </div>
            <div className="mt-4">
              <span className="text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">{kpis.total}</span>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 font-medium">Assigned leads</p>
            </div>
          </div>

          {/* Active Matches Card */}
          <div 
            onClick={() => handleKpiClick('activeMatches')}
            className={`cursor-pointer p-6 lg:p-7 rounded-2xl border shadow-sm flex flex-col justify-between transition-all duration-200 hover:shadow-md hover:-translate-y-1 active:scale-[0.98] ${
              selectedKpiFilter === 'activeMatches' 
                ? 'border-emerald-500 bg-emerald-50/15 ring-2 ring-emerald-500/10' 
                : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-emerald-250 dark:hover:border-emerald-800/40'
            }`}
          >
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-450">
              <span className="text-xs lg:text-sm font-semibold uppercase tracking-wider">Active Matches</span>
              <Heart className="h-5.5 w-5.5 text-emerald-500 fill-emerald-500/10" />
            </div>
            <div className="mt-4">
              <span className="text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">{kpis.activeMatches}</span>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 font-medium">Currently matched</p>
            </div>
          </div>

          {/* Intros Sent Card */}
          <div 
            onClick={() => handleKpiClick('introductionsSent')}
            className={`cursor-pointer p-6 lg:p-7 rounded-2xl border shadow-sm flex flex-col justify-between transition-all duration-200 hover:shadow-md hover:-translate-y-1 active:scale-[0.98] ${
              selectedKpiFilter === 'introductionsSent' 
                ? 'border-purple-500 bg-purple-50/15 ring-2 ring-purple-500/10' 
                : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-purple-250 dark:hover:border-purple-800/40'
            }`}
          >
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-450">
              <span className="text-xs lg:text-sm font-semibold uppercase tracking-wider">Intros Sent</span>
              <Send className="h-5.5 w-5.5 text-purple-500" />
            </div>
            <div className="mt-4">
              <span className="text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">{kpis.introductionsSent}</span>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 font-medium">Facilitated introductions</p>
            </div>
          </div>

          {/* Pending Reviews Card */}
          <div 
            onClick={() => handleKpiClick('pendingReviews')}
            className={`cursor-pointer p-6 lg:p-7 rounded-2xl border shadow-sm flex flex-col justify-between transition-all duration-200 hover:shadow-md hover:-translate-y-1 active:scale-[0.98] ${
              selectedKpiFilter === 'pendingReviews' 
                ? 'border-amber-500 bg-amber-50/15 ring-2 ring-amber-500/10' 
                : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-amber-250 dark:hover:border-amber-800/40'
            }`}
          >
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-450">
              <span className="text-xs lg:text-sm font-semibold uppercase tracking-wider">Pending Reviews</span>
              <Info className="h-5.5 w-5.5 text-amber-500" />
            </div>
            <div className="mt-4">
              <span className="text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">{kpis.pendingReviews}</span>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 font-medium">Awaiting matchmaking</p>
            </div>
          </div>

          {/* Meetings Set Card */}
          <div 
            onClick={() => handleKpiClick('meetingsScheduled')}
            className={`cursor-pointer p-6 lg:p-7 rounded-2xl border shadow-sm flex flex-col justify-between transition-all duration-200 hover:shadow-md hover:-translate-y-1 active:scale-[0.98] col-span-2 md:col-span-1 ${
              selectedKpiFilter === 'meetingsScheduled' 
                ? 'border-rose-500 bg-rose-50/15 ring-2 ring-rose-500/10' 
                : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-rose-250 dark:hover:border-rose-800/40'
            }`}
          >
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-450">
              <span className="text-xs lg:text-sm font-semibold uppercase tracking-wider">Meetings Set</span>
              <Calendar className="h-5.5 w-5.5 text-rose-500" />
            </div>
            <div className="mt-4">
              <span className="text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">{kpis.meetingsScheduled}</span>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 font-medium">Interactions scheduled</p>
            </div>
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden p-6 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-4 h-5 w-5 text-slate-450 dark:text-slate-500" />
              <input
                type="text"
                placeholder="Search by client name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-10 py-3.5 text-sm bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 text-slate-805 dark:text-slate-100 focus:border-rose-500 dark:focus:border-rose-500 focus:bg-white dark:focus:bg-slate-900 rounded-2xl focus:outline-none focus:ring-1 focus:ring-rose-500 transition duration-200"
              />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')} 
                  className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-350"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <form onSubmit={handleNlpSearch} className="flex-1 flex gap-3">
              <div className="relative flex-1">
                <Sparkles className="absolute left-4 top-4 h-5 w-5 text-rose-500 animate-pulse" />
                <input
                  type="text"
                  placeholder="AI Search (e.g., 'Find someone family-oriented in Pune working in tech')"
                  value={nlpSearchTerm}
                  onChange={(e) => setNlpSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-10 py-3.5 text-sm bg-rose-50/20 dark:bg-rose-950/10 border border-rose-200/50 dark:border-rose-900/30 text-slate-805 dark:text-slate-150 focus:border-rose-500 dark:focus:border-rose-500 focus:bg-white dark:focus:bg-slate-900 rounded-2xl focus:outline-none focus:ring-1 focus:ring-rose-500 placeholder-slate-400 dark:placeholder-slate-600 transition duration-200"
                />
                {nlpSearchTerm && (
                  <button 
                    type="button"
                    onClick={clearNlpFilters} 
                    className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-350"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white font-semibold text-sm px-6 py-3.5 rounded-2xl transition shadow-sm hover:shadow active:scale-[0.98] flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-white" />
                <span>Parse AI Query</span>
              </button>
            </form>
          </div>

          {nlpApplied && (
            <div className="flex items-center justify-between gap-3 bg-rose-50/50 border border-rose-100 dark:bg-rose-950/20 dark:border-rose-900/40 rounded-xl px-5 py-3.5 shadow-xs text-sm text-rose-800 dark:text-rose-200 animate-fadeIn">
              <div className="flex-1 flex flex-wrap items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 shrink-0 text-rose-500" />
                <span className="font-semibold text-rose-900 dark:text-rose-200">AI Query Filter Active:</span>
                {activeNlpFilters && Object.entries(activeNlpFilters).map(([k, v]) => (
                  <span key={k} className="bg-white/90 border border-rose-200/60 dark:bg-rose-950/60 dark:border-rose-900/50 px-2.5 py-0.5 rounded-lg text-xs font-medium text-rose-750 dark:text-rose-300 shadow-xs">
                    {k}: <span className="font-bold">{String(v)}</span>
                  </span>
                ))}
              </div>
              <button 
                onClick={clearNlpFilters}
                className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-rose-600 hover:text-rose-700 dark:text-rose-450 dark:hover:text-rose-350 transition cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                <span>Clear AI</span>
              </button>
            </div>
          )}

          {selectedKpiFilter && (
            <div className="flex items-center justify-between gap-3 bg-slate-50 border border-slate-200/85 dark:bg-slate-900/40 dark:border-slate-800 rounded-xl px-5 py-3.5 shadow-sm text-sm text-slate-700 dark:text-slate-200 animate-fadeIn">
              <div className="flex-1 flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-800 dark:text-slate-200">Active Category:</span>
                <span className="bg-slate-200/80 text-slate-850 border border-slate-300/60 dark:bg-white/10 dark:text-white dark:border-white/10 px-2.5 py-0.5 rounded-lg text-xs font-bold tracking-wider uppercase">
                  {selectedKpiFilter === 'total' && 'All Clients'}
                  {selectedKpiFilter === 'activeMatches' && 'Active Matches'}
                  {selectedKpiFilter === 'introductionsSent' && 'Introductions Sent'}
                  {selectedKpiFilter === 'pendingReviews' && 'Pending Reviews'}
                  {selectedKpiFilter === 'meetingsScheduled' && 'Meetings Scheduled'}
                </span>
                {selectedKpiFilter === 'introductionsSent' && (
                  <span className="text-slate-500 dark:text-slate-400 text-xs font-medium ml-1">
                    (Status: Match Sent, Meeting Scheduled, Active)
                  </span>
                )}
              </div>
              <button 
                onClick={() => { setSelectedKpiFilter(''); setSelectedStatus(''); }}
                className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-rose-600 hover:text-rose-700 dark:text-rose-450 dark:hover:text-rose-350 transition cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                <span>Clear Filter</span>
              </button>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4.5">
            <div className="flex items-center gap-3.5">
              <button
                onClick={() => setIsFilterPanelOpen(!isFilterPanelOpen)}
                className={`flex items-center gap-2 text-sm font-bold px-5 py-2.5 rounded-xl border transition cursor-pointer ${
                  isFilterPanelOpen 
                    ? 'bg-slate-900 border-slate-900 text-white dark:bg-slate-100 dark:border-slate-100 dark:text-slate-900' 
                    : 'bg-white border-slate-200 hover:border-slate-350 text-slate-705 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>Filters Options</span>
                <ChevronDown className={`h-3.5 w-3.5 transition ${isFilterPanelOpen ? 'rotate-180' : ''}`} />
              </button>

              {(selectedStatus || selectedCity || selectedReligion || selectedRelocate || selectedChildren || ageMin || ageMax || incomeMin || incomeMax) && (
                <button
                  onClick={resetAllFilters}
                  className="text-sm font-bold text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-450 transition cursor-pointer"
                >
                  Clear all filters
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Sort by:</span>
              <div className="relative">
                <select
                  value={selectedSort}
                  onChange={(e) => setSelectedSort(e.target.value)}
                  className="text-sm font-bold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-3.5 pr-9 py-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-rose-500 appearance-none cursor-pointer"
                >
                  <option value="nameAsc">Name (A-Z)</option>
                  <option value="nameDesc">Name (Z-A)</option>
                  <option value="ageAsc">Age (Youngest)</option>
                  <option value="ageDesc">Age (Oldest)</option>
                  <option value="incomeDesc">Income (Highest)</option>
                  <option value="incomeAsc">Income (Lowest)</option>
                </select>
                <ChevronDown className="absolute right-3 top-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {isFilterPanelOpen && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 border-t border-slate-100 dark:border-slate-850 pt-5 animate-fadeIn">
              <div>
                <label className="block text-xs font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider mb-2">
                  Journey Status
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-rose-500"
                >
                  <option value="">All Statuses</option>
                  {STATUS_TAGS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider mb-2">
                  City
                </label>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-rose-500"
                >
                  <option value="">All Cities</option>
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider mb-2">
                  Religion
                </label>
                <select
                  value={selectedReligion}
                  onChange={(e) => setSelectedReligion(e.target.value)}
                  className="w-full text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-rose-500"
                >
                  <option value="">All Religions</option>
                  {RELIGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider mb-2">
                  Open to relocate
                </label>
                <select
                  value={selectedRelocate}
                  onChange={(e) => setSelectedRelocate(e.target.value)}
                  className="w-full text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-rose-500"
                >
                  <option value="">Any Choice</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                  <option value="Depends">Depends</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider mb-2">
                  Age Range
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={ageMin}
                    onChange={(e) => setAgeMin(e.target.value)}
                    className="w-1/2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-150 rounded-xl p-2.5 focus:outline-none focus:border-rose-500 text-center"
                  />
                  <span className="text-slate-300 dark:text-slate-600">-</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={ageMax}
                    onChange={(e) => setAgeMax(e.target.value)}
                    className="w-1/2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-150 rounded-xl p-2.5 focus:outline-none focus:border-rose-500 text-center"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider mb-2">
                  Income (LPA)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={incomeMin}
                    onChange={(e) => setIncomeMin(e.target.value)}
                    className="w-1/2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-150 rounded-xl p-2.5 focus:outline-none focus:border-rose-500 text-center"
                  />
                  <span className="text-slate-300 dark:text-slate-600">-</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={incomeMax}
                    onChange={(e) => setIncomeMax(e.target.value)}
                    className="w-1/2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-150 rounded-xl p-2.5 focus:outline-none focus:border-rose-500 text-center"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider mb-2">
                  Want Children
                </label>
                <select
                  value={selectedChildren}
                  onChange={(e) => setSelectedChildren(e.target.value)}
                  className="w-full text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-rose-500"
                >
                  <option value="">Any Choice</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                  <option value="Undecided">Undecided</option>
                </select>
              </div>

              <div className="flex items-end justify-end">
                <button
                  onClick={resetAllFilters}
                  className="text-sm bg-slate-100 dark:bg-slate-800 hover:bg-slate-205 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-200 font-bold px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 transition cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="bg-white border border-slate-200/80 rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-150 flex items-center justify-between bg-slate-50/50">
            <h3 className="text-sm font-semibold text-slate-800">
              Customer Directory <span className="text-xs font-normal text-slate-400 ml-1">({displayedCustomers.length} profiles found)</span>
            </h3>
          </div>

          {loading ? (
            <div className="py-24 text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-3 border-rose-500 border-t-transparent mx-auto"></div>
              <p className="mt-4 text-xs text-slate-400">Loading directory list...</p>
            </div>
          ) : displayedCustomers.length === 0 ? (
            <div className="py-24 text-center">
              <div className="text-slate-300 mb-3 text-lg">🔍</div>
              <h4 className="text-sm font-semibold text-slate-750">No profiles found</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                No customers match the current search or filters. Try adjusting your search query or clearing your options.
              </p>
              <button
                onClick={resetAllFilters}
                className="mt-4 bg-slate-900 text-white font-medium text-xs px-4 py-2 rounded-lg transition"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm text-slate-600 dark:text-slate-350">
                <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-xs">
                  <tr>
                    <th scope="col" className="px-6 py-4.5">Client Profile</th>
                    <th scope="col" className="px-6 py-4.5">Age / Gender</th>
                    <th scope="col" className="px-6 py-4.5">Location</th>
                    <th scope="col" className="px-6 py-4.5">Marital Status</th>
                    <th scope="col" className="px-6 py-4.5">Occupation & Income</th>
                    <th scope="col" className="px-6 py-4.5">Status Stage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {displayedCustomers.map((c) => (
                    <tr 
                      key={c.id}
                      onClick={() => router.push(`/customers/${c.id}`)}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition cursor-pointer group"
                    >
                      <td className="px-6 py-5 flex items-center gap-4.5">
                        <div className="relative shrink-0">
                          <img 
                            src={c.photoUrl} 
                            alt={`${c.firstName} ${c.lastName}`} 
                            className="h-12 w-12 rounded-full border border-slate-200/80 dark:border-slate-700 object-cover shadow-sm group-hover:scale-105 transition"
                            onError={(e) => {
                              e.target.src = 'https://randomuser.me/api/portraits/lego/1.jpg';
                            }}
                          />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition text-base">
                            {c.firstName} {c.lastName}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-450 mt-1 font-medium">{c.religion} • {c.caste}</div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <span className="font-semibold text-slate-800 dark:text-slate-250">{c.age} yrs</span>
                        <span className="text-slate-500 dark:text-slate-400 ml-2">({c.gender})</span>
                      </td>

                      <td className="px-6 py-5">
                        <span className="font-semibold text-slate-800 dark:text-slate-250">{c.city}</span>
                      </td>

                      <td className="px-6 py-5 text-slate-600 dark:text-slate-350 font-medium">
                        Never Married
                      </td>

                      <td className="px-6 py-5">
                        <div className="font-semibold text-slate-850 dark:text-slate-200 truncate max-w-[200px]" title={c.designation}>
                          {c.designation}
                        </div>
                        <div className="text-xs font-bold text-rose-500 dark:text-rose-450 mt-1">{c.incomeLPA} LPA</div>
                      </td>

                      <td className="px-6 py-5">
                        <span className={`inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-bold border shadow-xs transition ${getStatusBadgeStyles(c.status)}`}>
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
