'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore, useSyncAuth } from '../../../hooks/useStore.js';
import { 
  ArrowLeft, Heart, Sparkles, MessageSquare, Plus, Trash2, Edit3, Check, X,
  MapPin, Calendar, Briefcase, Award, Users, Star, RefreshCw, Send, CheckCircle2, ChevronDown, Sun, Moon
} from 'lucide-react';

export default function CustomerDetailPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const syncAuth = useSyncAuth();
  const isAuthenticated = useAppStore((state) => state.isAuthenticated);
  const isMounted = useAppStore((state) => state.isMounted);
  const darkMode = useAppStore((state) => state.darkMode);
  const toggleDarkMode = useAppStore((state) => state.toggleDarkMode);

  const [activeTab, setActiveTab] = useState('biodata');

  const [customer, setCustomer] = useState(null);
  const [loadingCustomer, setLoadingCustomer] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [notes, setNotes] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingNoteContent, setEditingNoteContent] = useState('');

  const [matches, setMatches] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [explainingMatchId, setExplainingMatchId] = useState(null);

  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [aiIntroduction, setAiIntroduction] = useState('');
  const [loadingIntro, setLoadingIntro] = useState(false);
  const [sendingMatch, setSendingMatch] = useState(false);
  
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    syncAuth();
  }, [syncAuth]);

  useEffect(() => {
    if (isMounted && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isMounted, isAuthenticated, router]);

  const fetchCustomer = async () => {
    setLoadingCustomer(true);
    try {
      const response = await fetch(`/api/customers/${id}`);
      const data = await response.json();
      if (response.ok && data.success) {
        setCustomer(data.customer);
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingCustomer(false);
    }
  };

  const fetchNotes = async () => {
    setLoadingNotes(true);
    try {
      const response = await fetch(`/api/notes?customerId=${id}`);
      const data = await response.json();
      if (response.ok && data.success) {
        setNotes(data.notes);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingNotes(false);
    }
  };

  const fetchMatches = async () => {
    setLoadingMatches(true);
    try {
      const response = await fetch(`/api/matches?customerId=${id}`);
      const data = await response.json();
      if (response.ok && data.success) {
        setMatches(data.matches);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingMatches(false);
    }
  };

  useEffect(() => {
    if (isMounted && isAuthenticated && id) {
      fetchCustomer();
      fetchNotes();
      fetchMatches();
    }
  }, [isMounted, isAuthenticated, id]);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleStatusChange = async (newStatus) => {
    setUpdatingStatus(true);
    try {
      const response = await fetch(`/api/customers/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setCustomer(data.customer);
        triggerToast(`Status updated to: ${newStatus}`);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNoteContent.trim()) return;

    try {
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: id,
          content: newNoteContent,
          author: 'Matchmaker Admin',
        }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setNotes([data.note, ...notes]);
        setNewNoteContent('');
        triggerToast('Note added successfully');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleUpdateNote = async (noteId) => {
    if (!editingNoteContent.trim()) return;

    try {
      const response = await fetch('/api/notes', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: noteId,
          content: editingNoteContent,
        }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setNotes(notes.map((n) => (n.id === noteId ? data.note : n)));
        setEditingNoteId(null);
        setEditingNoteContent('');
        triggerToast('Note updated successfully');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteNote = async (noteId) => {
    try {
      const response = await fetch(`/api/notes?id=${noteId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setNotes(notes.filter((n) => n.id !== noteId));
        triggerToast('Note deleted');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleGeneratePremiumExplanation = async (matchId) => {
    setExplainingMatchId(matchId);
    try {
      const response = await fetch('/api/matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'explain',
          customerId: id,
          matchCustomerId: matchId,
        }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setMatches(
          matches.map((m) =>
            m.profile.id === matchId
              ? { ...m, aiExplanation: data.aiExplanation, isPremiumAi: true }
              : m
          )
        );
        triggerToast('Premium AI explanation loaded!');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setExplainingMatchId(null);
    }
  };

  const handleOpenSendModal = async (match) => {
    setSelectedMatch(match);
    setIsSendModalOpen(true);
    setLoadingIntro(true);
    setAiIntroduction('');

    try {
      const response = await fetch('/api/matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate-intro',
          customerId: id,
          matchCustomerId: match.profile.id,
        }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setAiIntroduction(data.aiIntroduction);
      }
    } catch (error) {
      console.error(error);
      setAiIntroduction('Error generating introduction. Please type a message manually.');
    } finally {
      setLoadingIntro(false);
    }
  };

  const handleSendMatchSubmit = async () => {
    if (!selectedMatch || !aiIntroduction.trim()) return;
    setSendingMatch(true);

    try {
      const response = await fetch('/api/matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send',
          customerId: id,
          matchCustomerId: selectedMatch.profile.id,
          compatibilityScore: selectedMatch.compatibilityScore,
          aiExplanation: selectedMatch.aiExplanation,
          aiIntroduction: aiIntroduction,
        }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setIsSendModalOpen(false);
        triggerToast(`Match suggestion sent to ${customer?.firstName}!`);
        fetchCustomer();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSendingMatch(false);
    }
  };

  const getStatusBadgeStyles = (status) => {
    switch (status) {
      case 'New Lead': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Onboarding': return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Profile Verified': return 'bg-teal-50 text-teal-700 border-teal-200';
      case 'Match Review': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Match Sent': return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Meeting Scheduled': return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Active': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Paused': return 'bg-slate-100 text-slate-600 border-slate-200';
      default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  if (!isMounted || !isAuthenticated) return null;

  if (loadingCustomer) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-rose-500 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-xs text-slate-400">Fetching client profile...</p>
        </div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 p-8 rounded-xl max-w-sm text-center">
          <h4 className="font-semibold text-slate-800">Profile Not Found</h4>
          <button onClick={() => router.push('/dashboard')} className="mt-4 bg-slate-900 text-white px-4 py-2 rounded-lg text-xs font-semibold">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const heightInFeet = Math.round(customer.height / 30.48 * 10) / 10;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 border border-slate-800 text-white rounded-xl shadow-2xl p-4 flex items-center gap-3 animate-slideUp">
          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
          <span className="text-xs font-medium">{toastMessage}</span>
        </div>
      )}

      <div className="bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800/80 px-6 py-4 flex items-center justify-between transition-colors duration-200">
        <button
          onClick={() => router.push('/dashboard')}
          className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-250 transition cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to directory</span>
        </button>

        <div className="flex items-center gap-4">
          <button
            onClick={toggleDarkMode}
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-450 border border-slate-200/60 dark:border-slate-700/60 transition duration-200 cursor-pointer"
            title="Toggle theme mode"
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4" />}
          </button>

          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-400">Journey Stage:</span>
            <div className="relative">
              <select
                value={customer.status}
                disabled={updatingStatus}
                onChange={(e) => handleStatusChange(e.target.value)}
                className={`text-sm font-bold border rounded-xl pl-3.5 pr-8 py-2 appearance-none cursor-pointer focus:outline-none transition ${
                  updatingStatus ? 'opacity-50' : ''
                } ${getStatusBadgeStyles(customer.status)}`}
              >
                <option value="New Lead">New Lead</option>
                <option value="Onboarding">Onboarding</option>
                <option value="Profile Verified">Profile Verified</option>
                <option value="Match Review">Match Review</option>
                <option value="Match Sent">Match Sent</option>
                <option value="Meeting Scheduled">Meeting Scheduled</option>
                <option value="Active">Active</option>
                <option value="Paused">Paused</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-3 h-4 w-4 pointer-events-none opacity-60 text-slate-500" />
            </div>
          </div>
        </div>
      </div>

      <section className="bg-white dark:bg-slate-900/40 border-b border-slate-200/80 dark:border-slate-800/80 py-10 px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center gap-8">
          <img
            src={customer.photoUrl}
            alt={`${customer.firstName} ${customer.lastName}`}
            className="w-28 h-28 md:w-36 md:h-36 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-md object-cover hover:scale-105 transition duration-200"
            onError={(e) => {
              e.target.src = 'https://randomuser.me/api/portraits/lego/1.jpg';
            }}
          />
          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-4">
              <h1 className="text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">{customer.firstName} {customer.lastName}</h1>
              <span className={`inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-bold border shadow-xs transition ${getStatusBadgeStyles(customer.status)}`}>
                {customer.status}
              </span>
            </div>
            
            <p className="text-base text-slate-500 dark:text-slate-400 font-medium flex flex-wrap items-center gap-y-1 gap-x-3">
              <span className="flex items-center gap-1.5"><MapPin className="h-4.5 w-4.5" /> {customer.city}, {customer.country}</span>
              <span>•</span>
              <span>{customer.age} years old ({customer.gender})</span>
              <span>•</span>
              <span>{heightInFeet} ft ({customer.height} cm)</span>
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1.5">
              <span className="bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-350 px-3 py-1.5 rounded-lg text-xs font-semibold">{customer.religion} • {customer.caste}</span>
              <span className="bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 border border-rose-100 dark:border-rose-900/30 px-3 py-1.5 rounded-lg text-xs font-bold">{customer.incomeLPA} LPA</span>
              <span className="bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-350 px-3 py-1.5 rounded-lg text-xs font-semibold">{customer.designation} at {customer.company}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white dark:bg-slate-900/20 border-b border-slate-205 dark:border-slate-800 px-8">
        <div className="max-w-7xl mx-auto flex gap-8">
          <button
            onClick={() => setActiveTab('biodata')}
            className={`py-4.5 px-1 text-sm font-bold tracking-wide border-b-2 transition cursor-pointer ${
              activeTab === 'biodata' 
                ? 'border-rose-500 text-rose-600' 
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            Client Biodata
          </button>
          
          <button
            onClick={() => setActiveTab('notes')}
            className={`py-4.5 px-1 text-sm font-bold tracking-wide border-b-2 transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'notes' 
                ? 'border-rose-500 text-rose-600' 
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-205'
            }`}
          >
            <span>Matchmaker Notes</span>
            <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-full text-xs font-bold border border-slate-200 dark:border-slate-700 shadow-xs">
              {notes.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('matches')}
            className={`py-4.5 px-1 text-sm font-bold tracking-wide border-b-2 transition flex items-center gap-2 cursor-pointer ${
              activeTab === 'matches' 
                ? 'border-rose-500 text-rose-600' 
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-205'
            }`}
          >
            <Sparkles className={`h-4 w-4 ${activeTab === 'matches' ? 'text-rose-500' : 'text-slate-400'}`} />
            <span>Recommended Matches</span>
            <span className="bg-rose-50 dark:bg-rose-950/20 text-rose-650 dark:text-rose-400 px-2 py-0.5 rounded-full text-xs font-bold border border-rose-100 dark:border-rose-900/30 shadow-xs">
              {matches.length}
            </span>
          </button>
        </div>
      </section>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 lg:p-8 space-y-8">
        
        {activeTab === 'biodata' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 lg:p-7 shadow-sm space-y-5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">Personal & Cultural Details</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-5 gap-x-4 text-sm">
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">First Name</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.firstName}</span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Last Name</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.lastName}</span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Gender</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.gender}</span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Date of Birth</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.dob}</span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Age</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.age} years</span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Height</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.height} cm ({heightInFeet} ft)</span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Religion</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.religion}</span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Caste / Sub-Caste</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.caste}</span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Languages Known</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.languagesKnown.join(', ')}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 lg:p-7 shadow-sm space-y-5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">Education & Career</h3>
                <div className="grid grid-cols-2 gap-y-5 gap-x-4 text-sm">
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Undergraduate College</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <Award className="h-5 w-5 text-slate-400 dark:text-slate-500 shrink-0" />
                      {customer.undergradCollege}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Degree</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.degree}</span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Company</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <Briefcase className="h-5 w-5 text-slate-400 dark:text-slate-500 shrink-0" />
                      {customer.company}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Designation</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.designation}</span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Work Style</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.workStyle}</span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Annual Income</span>
                    <span className="font-extrabold text-rose-500 dark:text-rose-400">{customer.incomeLPA} Lakhs Per Annum (LPA)</span>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 lg:p-7 shadow-sm space-y-5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">Lifestyle Choices</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-5 gap-x-4 text-sm">
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Diet Preference</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.dietPreference}</span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Smoking</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.smoking}</span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Drinking</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.drinking}</span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Open to Pets</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.openToPets ? 'Yes' : 'No'}</span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Want Children</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.wantChildren}</span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Open to Relocate</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.openToRelocate}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-6">
              
              <div className="bg-white dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 lg:p-7 shadow-sm space-y-5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
                  <Star className="h-5 w-5 text-rose-500 fill-rose-500/10" />
                  <span>Desired Partner Preferences</span>
                </h3>
                <div className="space-y-4 text-sm">
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Preferred Age Range</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.preferredAgeMin} to {customer.preferredAgeMax} years</span>
                  </div>
                  
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Preferred Cities</span>
                    <div className="flex flex-wrap gap-2 mt-1.5">
                      {customer.preferredCities.map(c => (
                        <span key={c} className="bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-350 px-2.5 py-1 rounded-lg text-xs font-semibold">{c}</span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Education Threshold</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.preferredEducation}</span>
                  </div>

                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Preferred Professions</span>
                    <div className="flex flex-wrap gap-2 mt-1.5">
                      {customer.preferredProfession.map(p => (
                        <span key={p} className="bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-350 px-2.5 py-1 rounded-lg text-xs font-semibold">{p}</span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Preferred Religion(s)</span>
                    <div className="flex flex-wrap gap-2 mt-1.5">
                      {customer.preferredReligion.map(r => (
                        <span key={r} className="bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-350 px-2.5 py-1 rounded-lg text-xs font-semibold">{r}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 lg:p-7 shadow-sm space-y-5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
                  <Users className="h-5 w-5 text-slate-400 dark:text-slate-500" />
                  <span>Family & Core Goals</span>
                </h3>
                <div className="space-y-4 text-sm">
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Siblings Structure</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      {customer.siblings}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Family Values</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{customer.familyValues} Values</span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Personality Type</span>
                    <span className="font-semibold text-rose-700 bg-rose-50 dark:bg-rose-950/20 text-rose-750 dark:text-rose-405 border border-rose-100 dark:border-rose-900/30 px-2.5 py-1 rounded-lg text-xs font-bold">{customer.personalityType}</span>
                  </div>
                  <div>
                    <span className="text-slate-405 dark:text-slate-500 block text-xs font-bold uppercase tracking-wider mb-1">Relationship Goals</span>
                    <span className="font-medium text-slate-600 dark:text-slate-350 italic">"{customer.relationshipGoals}"</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="bg-white dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 lg:p-7 shadow-sm max-w-3xl mx-auto space-y-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-rose-500" />
              <span>Matchmaking Progress Notes</span>
            </h3>

            <form onSubmit={handleAddNote} className="space-y-4">
              <textarea
                placeholder="Record notes about client interaction (e.g. 'Client prefers entrepreneur partners in Mumbai', 'Scheduled family meeting next week'...)"
                value={newNoteContent}
                onChange={(e) => setNewNoteContent(e.target.value)}
                required
                rows={4}
                className="w-full border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-sm text-slate-800 dark:text-slate-100 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500 bg-slate-50 dark:bg-slate-950/60 focus:bg-white dark:focus:bg-slate-950 transition duration-200"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="bg-slate-950 dark:bg-slate-100 hover:bg-slate-900 dark:hover:bg-slate-200 text-white dark:text-slate-950 font-bold text-sm px-5 py-3 rounded-xl transition active:scale-[0.98] flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="h-4.5 w-4.5" />
                  <span>Add Operations Note</span>
                </button>
              </div>
            </form>

            {loadingNotes ? (
              <div className="py-8 text-center">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-rose-500 border-t-transparent mx-auto"></div>
              </div>
            ) : notes.length === 0 ? (
              <div className="py-16 text-center border border-dashed border-slate-205 dark:border-slate-850 rounded-2xl bg-slate-50/50 dark:bg-slate-900/10 text-slate-450 dark:text-slate-500 text-sm">
                <p>No operations notes recorded yet for this profile.</p>
              </div>
            ) : (
              <div className="space-y-5 pt-2">
                {notes.map((note) => (
                  <div key={note.id} className="border border-slate-100 dark:border-slate-850 rounded-2xl p-5 bg-slate-50/30 dark:bg-slate-950/20 hover:bg-slate-50/70 dark:hover:bg-slate-950/40 transition flex gap-4">
                    <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-850 text-slate-600 dark:text-slate-350 font-bold text-xs flex items-center justify-center shrink-0">
                      RM
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="font-bold text-sm text-slate-750 dark:text-slate-200">{note.author}</span>
                          <span className="text-xs text-slate-400 dark:text-slate-500">
                            {new Date(note.timestamp).toLocaleString()}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setEditingNoteId(note.id);
                              setEditingNoteContent(note.content);
                            }}
                            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition cursor-pointer"
                            title="Edit note"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteNote(note.id)}
                            className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-450 transition cursor-pointer"
                            title="Delete note"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {editingNoteId === note.id ? (
                        <div className="pt-2 space-y-2">
                          <textarea
                            value={editingNoteContent}
                            onChange={(e) => setEditingNoteContent(e.target.value)}
                            rows={3}
                            className="w-full border border-slate-205 dark:border-slate-800 rounded-xl p-3 text-sm text-slate-805 dark:text-slate-100 focus:border-rose-500 focus:outline-none bg-white dark:bg-slate-950"
                          />
                          <div className="flex items-center gap-2 justify-end">
                            <button
                              onClick={() => handleUpdateNote(note.id)}
                              className="bg-emerald-550 hover:bg-emerald-600 text-white rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5" /> Save
                            </button>
                            <button
                              onClick={() => {
                                setEditingNoteId(null);
                                setEditingNoteContent('');
                              }}
                              className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" /> Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-slate-650 dark:text-slate-300 leading-relaxed font-light whitespace-pre-wrap">
                          {note.content}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {activeTab === 'matches' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Top 10 Recommended Candidates</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-light mt-1">
                  Algorithm suggestions filtered by compatible values, careers, and location preferences.
                </p>
              </div>
            </div>

            {loadingMatches ? (
              <div className="py-24 text-center">
                <div className="h-8 w-8 animate-spin rounded-full border-3 border-rose-500 border-t-transparent mx-auto"></div>
                <p className="mt-4 text-xs text-slate-400">Computing matchmaking matrices...</p>
              </div>
            ) : matches.length === 0 ? (
              <div className="py-24 text-center bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl">
                <p className="text-sm text-slate-400 dark:text-slate-500">No suitable opposite-gender candidates found in the pool.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fadeIn">
                {matches.map((match) => (
                  <div 
                    key={match.profile.id}
                    className="bg-white dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 lg:p-7 shadow-sm flex flex-col justify-between hover:shadow-md dark:hover:shadow-rose-950/15 transition group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={match.profile.photoUrl}
                            alt={`${match.profile.firstName} ${match.profile.lastName}`}
                            className="h-14 w-14 rounded-2xl object-cover border border-slate-205 dark:border-slate-700 shrink-0 shadow-xs"
                            onError={(e) => {
                              e.target.src = 'https://randomuser.me/api/portraits/lego/1.jpg';
                            }}
                          />
                          <div>
                            <div className="font-bold text-base text-slate-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-450 transition">
                              {match.profile.firstName} {match.profile.lastName}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">{match.profile.age} yrs • {match.profile.city}</p>
                          </div>
                        </div>

                        <div className="text-right flex flex-col items-end">
                          <div className="h-11 w-11 rounded-full bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-sm font-extrabold text-rose-605 dark:text-rose-400 shadow-xs">
                            {match.compatibilityScore}%
                          </div>
                          <span className="text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider mt-1.5">Match Score</span>
                        </div>
                      </div>

                      <div className="py-4 text-xs border-b border-slate-100 dark:border-slate-850 grid grid-cols-2 gap-y-3.5 gap-x-2 text-slate-600 dark:text-slate-350">
                        <div><span className="text-slate-450 dark:text-slate-500 block uppercase text-[9px] font-bold tracking-wider mb-0.5">Occupation</span> <span className="font-semibold text-slate-800 dark:text-slate-200">{match.profile.designation}</span></div>
                        <div><span className="text-slate-450 dark:text-slate-500 block uppercase text-[9px] font-bold tracking-wider mb-0.5">Income</span> <span className="font-semibold text-slate-800 dark:text-slate-200">{match.profile.incomeLPA} LPA</span></div>
                        <div><span className="text-slate-450 dark:text-slate-500 block uppercase text-[9px] font-bold tracking-wider mb-0.5">Religion & Caste</span> <span className="font-semibold text-slate-800 dark:text-slate-200">{match.profile.religion} • {match.profile.caste}</span></div>
                        <div><span className="text-slate-450 dark:text-slate-500 block uppercase text-[9px] font-bold tracking-wider mb-0.5">Education</span> <span className="font-semibold text-slate-800 dark:text-slate-200">{match.profile.degree}</span></div>
                      </div>

                      <div className="bg-rose-50/35 dark:bg-rose-950/10 border border-rose-100/50 dark:border-rose-900/20 rounded-2xl p-4.5 text-sm text-slate-650 dark:text-slate-300 relative mt-3.5">
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <Sparkles className="h-4 w-4 text-rose-500 shrink-0" />
                          <span className="font-bold text-[10px] uppercase text-rose-955 dark:text-rose-300 tracking-wider">AI Compatibility Insight</span>
                          {match.isPremiumAi && (
                            <span className="bg-rose-500 text-white font-bold text-[8px] px-1.5 py-0.5 rounded tracking-wider ml-auto">PREMIUM</span>
                          )}
                        </div>
                        <p className="text-xs leading-relaxed font-light text-slate-600 dark:text-slate-350">
                          {match.aiExplanation}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 text-sm">
                      <button
                        onClick={() => router.push(`/customers/${match.profile.id}`)}
                        className="flex-1 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold py-2.5 rounded-xl text-center transition cursor-pointer"
                      >
                        View Full Biodata
                      </button>

                      {!match.isPremiumAi && (
                        <button
                          onClick={() => handleGeneratePremiumExplanation(match.profile.id)}
                          disabled={explainingMatchId === match.profile.id}
                          className="px-3.5 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900/40 hover:bg-rose-50/50 dark:hover:bg-rose-950/20 text-rose-600 dark:text-rose-400 transition flex items-center justify-center shrink-0 cursor-pointer"
                          title="Generate Premium AI Insights"
                        >
                          {explainingMatchId === match.profile.id ? (
                            <RefreshCw className="h-4 w-4 animate-spin text-rose-500" />
                          ) : (
                            <Sparkles className="h-4 w-4" />
                          )}
                        </button>
                      )}

                      <button
                        onClick={() => handleOpenSendModal(match)}
                        className="bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white font-bold py-2.5 px-5 rounded-xl flex items-center justify-center gap-2 transition shadow-sm hover:shadow cursor-pointer"
                      >
                        <Send className="h-4 w-4" />
                        <span>Send Match Suggestion</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </main>

      {isSendModalOpen && selectedMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-scaleIn">
            
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-150 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-rose-500 fill-rose-500/10" />
                <h3 className="font-semibold text-slate-800 text-sm">Send Match Suggestion</h3>
              </div>
              <button 
                onClick={() => setIsSendModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs text-slate-600">
              
              <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 flex items-center gap-3">
                <img 
                  src={selectedMatch.profile.photoUrl} 
                  alt={selectedMatch.profile.firstName} 
                  className="h-10 w-10 rounded-lg object-cover border border-slate-200"
                />
                <div className="flex-1">
                  <div className="font-semibold text-slate-800">
                    Introduce {selectedMatch.profile.firstName} to {customer.firstName}
                  </div>
                  <p className="text-[10px] text-slate-400 font-light mt-0.5">
                    {selectedMatch.profile.age} yrs • {selectedMatch.profile.designation} based in {selectedMatch.profile.city} ({selectedMatch.compatibilityScore}% Score)
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-rose-700">
                  <Sparkles className="h-3.5 w-3.5 text-rose-500 animate-pulse" />
                  <span className="font-bold text-[10px] uppercase tracking-wider">AI Generated Intro Message (Editable)</span>
                </div>

                {loadingIntro ? (
                  <div className="h-40 border border-slate-150 rounded-xl flex items-center justify-center bg-slate-50">
                    <div className="text-center">
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-rose-500 border-t-transparent mx-auto"></div>
                      <p className="mt-2 text-[10px] text-slate-400 font-light">Composing personalized introduction...</p>
                    </div>
                  </div>
                ) : (
                  <textarea
                    value={aiIntroduction}
                    onChange={(e) => setAiIntroduction(e.target.value)}
                    rows={8}
                    className="w-full border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500 bg-slate-50 focus:bg-white transition"
                    placeholder="Enter the match introduction message..."
                  />
                )}
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-150 flex items-center justify-end gap-2 text-xs">
              <button
                onClick={() => setIsSendModalOpen(false)}
                disabled={sendingMatch}
                className="bg-white border border-slate-200 hover:bg-slate-100 text-slate-650 font-semibold py-2 px-4 rounded-lg transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSendMatchSubmit}
                disabled={loadingIntro || sendingMatch || !aiIntroduction.trim()}
                className="bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white font-semibold py-2 px-5 rounded-lg flex items-center gap-1.5 transition shadow-sm hover:shadow disabled:opacity-50 active:scale-[0.98]"
              >
                {sendingMatch ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    <span>Send Introduction</span>
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
