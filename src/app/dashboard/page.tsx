'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { aiService } from '@/lib/ai';
import { Task, db, ChatMessage } from '@/lib/db';
import { 
  LayoutDashboard, Layers, BookOpen, FolderGit, Calendar, 
  GitBranch, MessageSquare, BarChart3, Bot, Shield, User,
  Sun, Moon, Bell, LogOut, ChevronDown, CheckCircle2, AlertCircle,
  Plus, Send, Paperclip, Smile, Search, Play, Award, Clock,
  ArrowUpRight, GitCommit, GitPullRequest, ArrowDownCircle, ArrowUpCircle
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, LineChart, Line, Legend 
} from 'recharts';
import confetti from 'canvas-confetti';

export default function DashboardPage() {
  const {
    currentUser, setCurrentUserById, theme, toggleTheme,
    activeView, setActiveView, profiles, projects, tasks,
    classrooms, assignments, submissions, meetings, channels,
    commits, notifications, attendance, refreshData,
    addTask, updateTaskStatus, addProject, updateProjectProgress,
    addClassroom, addAssignment, submitAssignment, gradeSubmission,
    addMeeting, sendMessage, addReaction, checkIn, checkOut, markNotificationRead
  } = useApp();

  const [mounted, setMounted] = useState(false);

  const getAvatarUrl = (url?: string | null, name?: string) => {
    if (url && url.trim() !== '') return url;
    return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name || 'User')}`;
  };

  const getProfileAvatar = (id: string, defaultName: string) => {
    const profile = profiles.find(p => p.id === id || p.full_name.toLowerCase().includes(defaultName.toLowerCase()));
    return getAvatarUrl(profile?.avatar_url, profile?.full_name || defaultName);
  };
  
  // Modal / Input States
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  
  // Creation States
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState<'low'|'medium'|'high'|'critical'>('medium');
  const [taskAssignee, setTaskAssignee] = useState('');
  const [taskProject, setTaskProject] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');

  // Chat States
  const [activeChannelId, setActiveChannelId] = useState('chan-engineering');
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [selectedEmojiMsgId, setSelectedEmojiMsgId] = useState<string | null>(null);

  // Classroom States
  const [activeClassroomId, setActiveClassroomId] = useState('class-frontend');
  const [assignmentFile, setAssignmentFile] = useState<string>('');
  const [assignmentComment, setAssignmentComment] = useState<string>('');
  const [githubUrlInput, setGithubUrlInput] = useState<string>('');
  const [showClassroomCreateModal, setShowClassroomCreateModal] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassDesc, setNewClassDesc] = useState('');
  
  const [showGradingModal, setShowGradingModal] = useState(false);
  const [activeSubmissionId, setActiveSubmissionId] = useState<string | null>(null);
  const [gradingStatus, setGradingStatus] = useState<'approved' | 'rejected'>('approved');
  const [gradingScore, setGradingScore] = useState('A+');
  const [gradingFeedback, setGradingFeedback] = useState('');

  // AI Assistant States
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [aiMessages, setAiMessages] = useState<{ sender: 'user' | 'assistant'; text: string }[]>([
    { sender: 'assistant', text: 'Hi! I am HexaAI, your enterprise copilot. How can I help you manage projects, summarize sprints, explain classroom assignments, or analyze code today?' }
  ]);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        setAiChatOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const loadMsgs = async () => {
      try {
        const msgs = await db.getMessages(activeChannelId);
        setChatMessages(msgs);
      } catch (err) {
        console.error('Error loading chat messages:', err);
      }
    };
    loadMsgs();
  }, [activeChannelId, currentUser]);

  // Auto-select first channel if activeChannelId doesn't exist in loaded channels (e.g. UUID in live mode)
  useEffect(() => {
    if (channels.length > 0) {
      const exists = channels.some(c => c.id === activeChannelId);
      if (!exists) {
        setActiveChannelId(channels[0].id);
      }
    }
  }, [channels, activeChannelId]);

  // Auto-select first classroom if activeClassroomId doesn't exist in loaded classrooms
  useEffect(() => {
    if (classrooms.length > 0) {
      const exists = classrooms.some(c => c.id === activeClassroomId);
      if (!exists) {
        setActiveClassroomId(classrooms[0].id);
      }
    }
  }, [classrooms, activeClassroomId]);

  if (!mounted) return null;

  // Handlers
  const handleCreateTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle || !taskAssignee || !taskProject) return;
    addTask({
      project_id: taskProject,
      title: taskTitle,
      description: taskDesc,
      priority: taskPriority,
      status: 'todo',
      due_date: taskDueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      assignee_id: taskAssignee
    });
    setTaskTitle('');
    setTaskDesc('');
    setTaskDueDate('');
    setShowTaskModal(false);
    confetti({ particleCount: 30, spread: 60, origin: { y: 0.8 } });
  };

  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    await sendMessage(activeChannelId, chatInput);
    setChatInput('');
    const msgs = await db.getMessages(activeChannelId);
    setChatMessages(msgs);
  };

  const handleChatReaction = async (messageId: string, emoji: string) => {
    await addReaction(messageId, emoji);
    const msgs = await db.getMessages(activeChannelId);
    setChatMessages(msgs);
  };

  const handleSendAiMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;
    const userPrompt = aiInput;
    setAiMessages(prev => [...prev, { sender: 'user', text: userPrompt }]);
    setAiInput('');
    setAiLoading(true);

    let contextType: 'general' | 'task_summary' | 'project_report' | 'assignment_guide' | 'productivity' = 'general';
    if (userPrompt.toLowerCase().includes('task') || userPrompt.toLowerCase().includes('sprint')) {
      contextType = 'task_summary';
    } else if (userPrompt.toLowerCase().includes('project') || userPrompt.toLowerCase().includes('report')) {
      contextType = 'project_report';
    } else if (userPrompt.toLowerCase().includes('assignment') || userPrompt.toLowerCase().includes('forms')) {
      contextType = 'assignment_guide';
    } else if (userPrompt.toLowerCase().includes('productivity') || userPrompt.toLowerCase().includes('score')) {
      contextType = 'productivity';
    }

    const aiRes = await aiService.askCopilot(userPrompt, contextType, currentUser.id);
    setAiMessages(prev => [...prev, { sender: 'assistant', text: aiRes.answer }]);
    setAiLoading(false);
  };

  const handleAssignmentSubmit = (assignmentId: string) => {
    if (!githubUrlInput) return;
    submitAssignment({
      assignment_id: assignmentId,
      student_id: currentUser.id,
      file_urls: [assignmentFile || '/submissions/homework_attachment.zip'],
      comments: assignmentComment,
      github_link: githubUrlInput
    });
    setAssignmentComment('');
    setGithubUrlInput('');
    confetti({ particleCount: 80, spread: 100, origin: { y: 0.7 } });
  };

  const handleGradeSubmitAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSubmissionId) return;
    gradeSubmission(activeSubmissionId, gradingStatus, gradingScore, gradingFeedback);
    setShowGradingModal(false);
    setActiveSubmissionId(null);
    setGradingFeedback('');
    confetti({ particleCount: 50, spread: 80 });
  };

  const triggerCheckIn = () => {
    checkIn();
    confetti({ particleCount: 40, colors: ['#10b981', '#3b82f6'] });
  };

  const triggerCheckOut = () => {
    checkOut();
    confetti({ particleCount: 40, colors: ['#ef4444', '#f59e0b'] });
  };

  // Recharts Static Mocks
  const productivityData = [
    { name: 'Mon', Commits: 5, TasksDone: 2 },
    { name: 'Tue', Commits: 12, TasksDone: 4 },
    { name: 'Wed', Commits: 8, TasksDone: 3 },
    { name: 'Thu', Commits: 15, TasksDone: 6 },
    { name: 'Fri', Commits: 20, TasksDone: 8 },
    { name: 'Sat', Commits: 3, TasksDone: 1 },
    { name: 'Sun', Commits: 1, TasksDone: 0 }
  ];

  const projectStatusData = [
    { name: 'Hexacore Suite', progress: 75 },
    { name: 'Cloud Portal', progress: 45 }
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 transition-colors duration-300">
      
      {/* ----------------- SIDEBAR ----------------- */}
      <aside className="w-64 border-r border-slate-200/60 dark:border-slate-900 bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl flex flex-col justify-between select-none">
        <div>
          {/* Header Branding */}
          <div className="h-20 px-6 flex items-center gap-3 border-b border-slate-200/40 dark:border-slate-900/60">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
              </svg>
            </div>
            <div>
              <span className="font-extrabold tracking-tight text-sm text-slate-950 dark:text-white">HEXACORE</span>
              <p className="text-[9px] text-slate-400 dark:text-slate-500 tracking-widest uppercase -mt-1 font-semibold">Technologies Platform</p>
            </div>
          </div>

          {/* Navigation Items */}
          <div className="p-4 space-y-6">
            {/* Section: Core */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-3 mb-2">Workspace Core</p>
              <div className="space-y-1">
                {[
                  { id: 'dashboard', label: 'SaaS Dashboard', icon: LayoutDashboard },
                  { id: 'tasks', label: 'Sprint Task Board', icon: Layers },
                  { id: 'classroom', label: 'Classroom Sprints', icon: BookOpen },
                  { id: 'projects', label: 'Projects Catalog', icon: FolderGit },
                  { id: 'meetings', label: 'Meetings Hub', icon: Calendar }
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      activeView === item.id 
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10' 
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850/50 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Section: Developer Tools */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-3 mb-2">Developer Tools</p>
              <div className="space-y-1">
                {[
                  { id: 'github', label: 'GitHub Telemetry', icon: GitBranch },
                  { id: 'chat', label: 'Corporate Chat', icon: MessageSquare },
                  { id: 'analytics', label: 'Productivity Analytics', icon: BarChart3 },
                  { id: 'copilot', label: 'HexaAI copilot', icon: Bot },
                  { id: 'profile', label: 'User Profile', icon: User }
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      activeView === item.id 
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10' 
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850/50 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                ))}

                {/* Super Admin Control */}
                {currentUser.role === 'super_admin' && (
                  <button
                    onClick={() => setActiveView('admin')}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      activeView === 'admin' 
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10' 
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850/50 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Shield className="w-4 h-4 shrink-0" />
                    <span>Super Admin Panel</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-200/40 dark:border-slate-900/60 flex items-center gap-3">
          <img src={getAvatarUrl(currentUser.avatar_url, currentUser.full_name)} alt={currentUser.full_name} className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-800" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{currentUser.full_name}</p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{currentUser.email}</p>
          </div>
          <button onClick={() => window.location.href = '/'} className="text-slate-400 hover:text-red-500 transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* ----------------- MAIN WORKSPACE WRAPPER ----------------- */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header Bar */}
        <header className="h-20 border-b border-slate-200/60 dark:border-slate-900 bg-white/40 dark:bg-slate-950/20 backdrop-blur-xl px-8 flex items-center justify-between z-10">
          <div>
            <h2 className="text-lg font-extrabold capitalize text-slate-900 dark:text-white">
              {activeView === 'dashboard' ? 'Workspace Hub' : activeView.replace('_', ' ')}
            </h2>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              {activeView === 'dashboard' && 'Real-time telemetry, productivity heatmaps, and sprint completions for Hexacore.'}
              {activeView === 'tasks' && 'Enterprise workflow board supporting task delegation, comments logs, priority filters.'}
              {activeView === 'classroom' && 'Professional learning labs, documentation, videos and assignment modules.'}
              {activeView === 'projects' && 'Active roadmap streams and target repositories.'}
              {activeView === 'meetings' && 'Schedule client syncs and Google Meet calendar logs.'}
              {activeView === 'github' && 'Code analytics, commits triggers, and branch trackers.'}
              {activeView === 'chat' && 'Real-time collaborative channels and Slack DMs.'}
              {activeView === 'analytics' && 'Operational dashboard metrics and charts.'}
              {activeView === 'copilot' && 'Generative AI assistant pipeline.'}
              {activeView === 'profile' && 'Configure attendance status and track performance logs.'}
              {activeView === 'admin' && 'Manage team definitions, assignments review and lead scores.'}
            </p>
          </div>

          <div className="flex items-center gap-4 relative">
            {/* Theme Toggle */}
            <button 
              onClick={toggleTheme} 
              className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200/60 dark:bg-slate-900 dark:hover:bg-slate-850 flex items-center justify-center border border-slate-200/40 dark:border-slate-800 text-slate-500 dark:text-slate-400 transition-all"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>

            {/* Notifications Trigger */}
            <div className="relative">
              <button 
                onClick={() => setShowNotificationDropdown(prev => !prev)}
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200/60 dark:bg-slate-900 dark:hover:bg-slate-850 flex items-center justify-center border border-slate-200/40 dark:border-slate-800 text-slate-500 dark:text-slate-400 transition-all relative"
              >
                <Bell className="w-4 h-4" />
                {notifications.filter(n => !n.is_read).length > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900" />
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotificationDropdown && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl p-4 z-50 space-y-3">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-800 dark:text-white">Notifications</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 font-bold">
                      {notifications.filter(n => !n.is_read).length} Unread
                    </span>
                  </div>
                  <div className="max-h-60 overflow-y-auto space-y-2">
                    {notifications.length === 0 ? (
                      <p className="text-[11px] text-slate-400 text-center py-4">No notifications yet.</p>
                    ) : (
                      notifications.map(n => (
                        <div 
                          key={n.id} 
                          onClick={() => {
                            markNotificationRead(n.id);
                            setShowNotificationDropdown(false);
                          }}
                          className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                            n.is_read 
                              ? 'bg-slate-50/50 dark:bg-slate-900/20 border-slate-100 dark:border-slate-800/40 opacity-70' 
                              : 'bg-blue-500/5 border-blue-500/10 hover:bg-blue-500/10'
                          }`}
                        >
                          <div className="flex justify-between items-start gap-2">
                            <span className="font-bold text-slate-800 dark:text-slate-200">{n.title}</span>
                            <span className="text-[9px] text-slate-400">{new Date(n.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                          </div>
                          <p className="text-slate-500 dark:text-slate-400 mt-1">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Role Simulator Selector */}
            <div className="relative">
              <button 
                onClick={() => setShowUserDropdown(prev => !prev)}
                className="px-4 h-12 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3 transition-all hover:bg-slate-50 dark:hover:bg-slate-850"
              >
                <img src={getAvatarUrl(currentUser.avatar_url, currentUser.full_name)} alt={currentUser.full_name} className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-800" />
                <div className="text-left shrink-0 max-w-[120px]">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{currentUser.full_name}</p>
                  <p className="text-[9px] font-bold text-blue-500 uppercase tracking-wider">{currentUser.role.replace('_', ' ')}</p>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl p-2.5 z-50">
                  <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest px-2 mb-2">Simulate Team Role</p>
                  <div className="space-y-1">
                    {profiles.map(p => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setCurrentUserById(p.id);
                          setShowUserDropdown(false);
                          confetti({ particleCount: 30, spread: 40 });
                        }}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left text-xs font-semibold transition-all ${
                          currentUser.id === p.id 
                            ? 'bg-blue-600 text-white' 
                            : 'hover:bg-slate-100 dark:hover:bg-slate-850/60 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <img src={getAvatarUrl(p.avatar_url, p.full_name)} alt={p.full_name} className="w-5.5 h-5.5 rounded-full object-cover" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold">{p.full_name}</p>
                          <p className="text-[9px] opacity-80 uppercase font-semibold">{p.role.replace('_', ' ')}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ----------------- CORE PANELS CONTAINER ----------------- */}
        <main className="flex-1 overflow-y-auto p-8 relative">
          
          {/* VIEW: SaaS Dashboard */}
          {activeView === 'dashboard' && (
            <div className="space-y-8">
              
              {/* Statistics Row */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                {[
                  { label: 'TOTAL PROJECTS', val: projects.length, change: '+1 this month', color: 'text-blue-500 bg-blue-500/10' },
                  { label: 'ACTIVE TASKS', val: tasks.filter(t => t.status !== 'completed').length, change: '2 completed today', color: 'text-orange-500 bg-orange-500/10' },
                  { label: 'COMPLETED TASKS', val: tasks.filter(t => t.status === 'completed').length, change: '+10% from last sprint', color: 'text-emerald-500 bg-emerald-500/10' },
                  { label: 'UPCOMING MEETINGS', val: meetings.length, change: 'Next: 10:00 AM', color: 'text-purple-500 bg-purple-500/10' },
                  { label: 'TEAM MEMBERS', val: profiles.length, change: 'All active now', color: 'text-cyan-500 bg-cyan-500/10' }
                ].map((stat, idx) => (
                  <div key={idx} className="glass-card p-6 rounded-2xl border border-slate-200/50 dark:border-slate-900 bg-white/40 dark:bg-slate-900/20">
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{stat.label}</p>
                    <div className="flex items-baseline justify-between mt-2">
                      <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{stat.val}</span>
                      <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${stat.color}`}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
                        </svg>
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1 font-semibold">{stat.change}</p>
                  </div>
                ))}
              </div>

              {/* Charts Panel */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Chart 1: Project Progress */}
                <div className="md:col-span-2 glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-900 bg-white/50 dark:bg-slate-900/40">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Sprint Run Rates</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={productivityData}>
                        <defs>
                          <linearGradient id="colorCommits" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" strokeOpacity={0.1}/>
                        <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                        <YAxis stroke="#64748b" fontSize={11} />
                        <Tooltip />
                        <Legend />
                        <Area type="monotone" dataKey="Commits" stroke="#3b82f6" fillOpacity={1} fill="url(#colorCommits)" strokeWidth={2}/>
                        <Area type="monotone" dataKey="TasksDone" stroke="#10b981" fillOpacity={1} fill="url(#colorTasks)" strokeWidth={2}/>
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Checklist / Today's meetings */}
                <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-900 bg-white/50 dark:bg-slate-900/40">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Scheduler Checklist</h3>
                  <div className="space-y-4">
                    {meetings.map((m, idx) => (
                      <div key={m.id} className="p-4 rounded-xl border border-slate-200/50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                              {new Date(m.start_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 ml-2 font-bold">{m.duration_mins} Mins</span>
                          </div>
                        </div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-1.5">{m.title}</h4>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{m.description}</p>
                        
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-[10px] text-slate-400 font-semibold">By {profiles.find(p => p.id === m.created_by)?.full_name}</span>
                          <a
                            href={m.google_meet_link}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] flex items-center gap-1 transition-all"
                          >
                            <Play className="w-3 h-3 fill-white" />
                            <span>Join Meet</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Audit Feed / Recent Activity Timeline */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-900 bg-white/50 dark:bg-slate-900/40">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">Active Audit Timeline</h3>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mb-6">Live enterprise feeds linked with Git triggers and classroom submissions.</p>

                <div className="space-y-6">
                  {/* Sarah Jenkins created high priority task */}
                  <div className="flex items-start gap-4">
                    <img src={getProfileAvatar('user-sarah', 'Sarah')} className="w-9 h-9 rounded-full object-cover mt-0.5 border" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        <span className="font-bold text-slate-900 dark:text-white">Sarah Jenkins</span> created high-priority task:
                      </p>
                      <button onClick={() => setActiveView('tasks')} className="text-xs font-bold text-blue-500 hover:underline mt-1 block">
                        Migrate server endpoints to @google/genai SDK
                      </button>
                      <span className="text-[10px] text-slate-400 block mt-1">6/6/2026, 9:00:00 PM</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded bg-blue-500/10 text-blue-500 font-bold text-[9px]">TASK</span>
                  </div>

                  {/* David Chen submitted work */}
                  <div className="flex items-start gap-4">
                    <img src={getProfileAvatar('user-david', 'David')} className="w-9 h-9 rounded-full object-cover mt-0.5 border" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        <span className="font-bold text-slate-900 dark:text-white">David Chen</span> submitted work:
                      </p>
                      <button onClick={() => setActiveView('classroom')} className="text-xs font-bold text-blue-500 hover:underline mt-1 block">
                        Advanced React 19 Forms hooks integration
                      </button>
                      <span className="text-[10px] text-slate-400 block mt-1">6/5/2026, 10:00:00 PM</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-500 font-bold text-[9px]">CLASSROOM</span>
                  </div>

                  {/* Alex Rivera scheduled review */}
                  <div className="flex items-start gap-4">
                    <img src={getProfileAvatar('user-alex', 'Alex')} className="w-9 h-9 rounded-full object-cover mt-0.5 border" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        <span className="font-bold text-slate-900 dark:text-white">Alex Rivera</span> scheduled engineering review:
                      </p>
                      <button onClick={() => setActiveView('meetings')} className="text-xs font-bold text-blue-500 hover:underline mt-1 block">
                        Architecture Review: AI Agent pipelines
                      </button>
                      <span className="text-[10px] text-slate-400 block mt-1">6/5/2026, 8:00:00 PM</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded bg-purple-500/10 text-purple-500 font-bold text-[9px]">MEETING</span>
                  </div>

                  {/* Emily Watson pushed commit */}
                  <div className="flex items-start gap-4">
                    <img src={getProfileAvatar('user-emily', 'Emily')} className="w-9 h-9 rounded-full object-cover mt-0.5 border" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        <span className="font-bold text-slate-900 dark:text-white">Emily Watson</span> pushed commit <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-600 dark:text-slate-300">a718b5b</code>:
                      </p>
                      <button onClick={() => setActiveView('github')} className="text-xs font-bold text-blue-500 hover:underline mt-1 block text-left">
                        style: finalized glassmorphic navigation layouts
                      </button>
                      <span className="text-[10px] text-slate-400 block mt-1">6/6/2026, 8:10:00 PM</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded bg-slate-500/10 text-slate-500 font-bold text-[9px]">GITHUB</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: Sprint Task Board (Jira/ClickUp style Kanban) */}
          {activeView === 'tasks' && (
            <div className="space-y-6">
              
              {/* Toolbar */}
              <div className="flex justify-between items-center bg-white/50 dark:bg-slate-900/30 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-900">
                <div className="flex gap-2">
                  <span className="px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-500 text-xs font-bold">Kanban Board</span>
                  <span className="px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400 text-xs font-bold cursor-pointer">List Layout</span>
                </div>
                
                {(currentUser.role === 'super_admin' || currentUser.role === 'manager') && (
                  <button 
                    onClick={() => setShowTaskModal(true)}
                    className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-blue-500/10 transition-all hover:-translate-y-0.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Task</span>
                  </button>
                )}
              </div>

              {/* Kanban columns */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {(['todo', 'in_progress', 'review', 'completed'] as const).map(columnStatus => {
                  const columnTasks = tasks.filter(t => t.status === columnStatus);
                  
                  return (
                    <div 
                      key={columnStatus}
                      className="glass-panel p-4 rounded-2xl border border-slate-200/60 dark:border-slate-850/60 bg-white/40 dark:bg-slate-900/20 flex flex-col kanban-column"
                    >
                      {/* Column Header */}
                      <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100 dark:border-slate-800">
                        <span className="text-xs font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                          {columnStatus === 'in_progress' ? 'IN PROGRESS' : columnStatus === 'todo' ? 'TO DO' : columnStatus === 'review' ? 'IN REVIEW' : 'COMPLETED'}
                        </span>
                        <span className="w-6 h-6 rounded-full bg-slate-200/60 dark:bg-slate-800 text-[10px] font-bold flex items-center justify-center text-slate-600 dark:text-slate-400">
                          {columnTasks.length}
                        </span>
                      </div>

                      {/* Task cards list */}
                      <div className="flex-1 space-y-3">
                        {columnTasks.map(task => {
                          const assignee = profiles.find(p => p.id === task.assignee_id);
                          const project = projects.find(p => p.id === task.project_id);
                          
                          return (
                            <div 
                              key={task.id}
                              className="glass-card p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/60 relative group"
                            >
                              <div className="flex justify-between items-start gap-2 mb-2">
                                <span className="text-[9px] font-bold text-slate-400 truncate max-w-[120px]">{project?.name || 'Global'}</span>
                                <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase ${
                                  task.priority === 'critical' ? 'bg-red-500/10 text-red-500' :
                                  task.priority === 'high' ? 'bg-orange-500/10 text-orange-500' :
                                  task.priority === 'medium' ? 'bg-blue-500/10 text-blue-500' : 'bg-slate-500/10 text-slate-500'
                                }`}>
                                  {task.priority}
                                </span>
                              </div>

                              <h4 className="text-xs font-bold text-slate-950 dark:text-white line-clamp-2 leading-snug">{task.title}</h4>
                              <p className="text-[10px] text-slate-400 mt-2 line-clamp-2">{task.description}</p>

                              {/* Card footer */}
                              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-900 flex justify-between items-center">
                                <span className="text-[9px] text-slate-400 flex items-center gap-1 font-semibold">
                                  <Clock className="w-3 h-3" />
                                  <span>{task.due_date}</span>
                                </span>

                                <div className="flex items-center gap-2">
                                  {/* Drag / Move Simulator Dropdown */}
                                  <select
                                    value={task.status}
                                    onChange={(e) => updateTaskStatus(task.id, e.target.value as Task['status'])}
                                    className="text-[9px] font-bold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded px-1.5 py-0.5 text-slate-500 focus:outline-none"
                                  >
                                    <option value="todo">To Do</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="review">In Review</option>
                                    <option value="completed">Completed</option>
                                  </select>

                                  <img 
                                    src={getAvatarUrl(assignee?.avatar_url, assignee?.full_name)} 
                                    alt={assignee?.full_name} 
                                    className="w-5.5 h-5.5 rounded-full object-cover border border-slate-200 dark:border-slate-800" 
                                    title={assignee?.full_name}
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* VIEW: Classroom Sprints (Google Classroom style) */}
          {activeView === 'classroom' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* Classroom Sprints Sidebar list */}
              <div className="space-y-4">
                <div className="flex justify-between items-center px-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Active Rooms ({classrooms.length})</span>
                  {(currentUser.role === 'super_admin' || currentUser.role === 'manager') && (
                    <button 
                      onClick={() => setShowClassroomCreateModal(true)}
                      className="p-1 rounded bg-blue-600/10 text-blue-500 hover:bg-blue-600/20"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {classrooms.map(cls => (
                    <div 
                      key={cls.id}
                      onClick={() => setActiveClassroomId(cls.id)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${
                        activeClassroomId === cls.id 
                          ? 'bg-blue-500/5 border-blue-500 text-blue-600 dark:text-blue-400 shadow-md shadow-blue-500/5' 
                          : 'bg-white/40 dark:bg-slate-900/20 border-slate-200/50 dark:border-slate-900 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-900/40'
                      }`}
                    >
                      <span className="text-[10px] font-bold text-blue-500 tracking-wide uppercase">Frontend Experience</span>
                      <h4 className="text-xs font-bold text-slate-950 dark:text-white mt-1 line-clamp-1">{cls.name}</h4>
                      <p className="text-[10px] text-slate-400 mt-2 line-clamp-2 leading-relaxed">{cls.description}</p>
                      
                      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2">
                        <img src={getAvatarUrl(profiles.find(p => p.id === cls.mentor_id)?.avatar_url, cls.mentor_name)} className="w-5 h-5 rounded-full object-cover" />
                        <span className="text-[10px] text-slate-400 font-semibold">Mentor: {cls.mentor_name}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Classroom Sprints Main Details Panel */}
              <div className="md:col-span-2 space-y-6">
                {(() => {
                  const activeClass = classrooms.find(c => c.id === activeClassroomId);
                  const activeAssigns = assignments.filter(a => a.classroom_id === activeClassroomId);
                  const mentor = profiles.find(p => p.id === activeClass?.mentor_id);
                  
                  if (!activeClass) return <p className="text-center text-slate-400">Select a classroom from the sidebar.</p>;
                  
                  return (
                    <div className="space-y-6">
                      {/* Classroom Hero Card */}
                      <div className="glass-panel p-8 rounded-3xl border border-slate-200/50 dark:border-slate-900 bg-gradient-to-r from-blue-600 to-indigo-600 text-white relative overflow-hidden shadow-xl shadow-blue-500/10">
                        <div className="absolute right-0 bottom-0 translate-y-12 translate-x-12 opacity-10 pointer-events-none">
                          <BookOpen className="w-64 h-64" />
                        </div>
                        
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold bg-white/20 uppercase tracking-wider mb-4">
                          Frontend Experience Learning Unit
                        </div>
                        <h2 className="text-xl md:text-2xl font-extrabold tracking-tight">{activeClass.name}</h2>
                        <p className="text-xs text-blue-100 mt-2 leading-relaxed max-w-xl">{activeClass.description}</p>

                        <div className="mt-6 flex items-center gap-3">
                          <img src={getAvatarUrl(mentor?.avatar_url, activeClass.mentor_name)} alt={mentor?.full_name} className="w-9 h-9 rounded-full object-cover border border-white/20" />
                          <div>
                            <p className="text-[10px] text-blue-200 font-bold uppercase tracking-wider">Lead Instructor</p>
                            <p className="text-xs font-bold text-white">{activeClass.mentor_name}</p>
                          </div>
                        </div>
                      </div>

                      {/* Course Tabs (Learning Materials & Assignments) */}
                      <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-900 bg-white/40 dark:bg-slate-900/20">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
                          Learning Syllabus & Assignments
                        </h3>
                        
                        <div className="mt-6 space-y-6">
                          {activeAssigns.map(assign => {
                            const sub = submissions.find(s => s.assignment_id === assign.id && s.student_id === currentUser.id);
                            
                            return (
                              <div key={assign.id} className="p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-950/20 space-y-4">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">{assign.title}</h4>
                                    <p className="text-[10px] text-slate-400 mt-1">Due: {assign.due_date}</p>
                                  </div>
                                  
                                  {sub ? (
                                    <span className={`px-2.5 py-0.5 rounded-lg text-[9px] font-bold uppercase ${
                                      sub.status === 'approved' ? 'bg-emerald-500/10 text-emerald-500' :
                                      sub.status === 'rejected' ? 'bg-red-500/10 text-red-500' : 'bg-orange-500/10 text-orange-500'
                                    }`}>
                                      {sub.status}
                                    </span>
                                  ) : (
                                    <span className="px-2.5 py-0.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[9px] font-bold uppercase">Pending Submit</span>
                                  )}
                                </div>

                                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed bg-white/50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-slate-850">
                                  {assign.instructions}
                                </p>

                                {/* Grade report card */}
                                {sub && (sub.grade || sub.feedback) && (
                                  <div className="p-3.5 rounded-xl bg-blue-500/5 border border-blue-500/15 text-xs">
                                    <div className="flex justify-between items-center mb-1">
                                      <span className="font-bold text-blue-600 dark:text-blue-400">Instructor Evaluation</span>
                                      <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold">{sub.grade}</span>
                                    </div>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{sub.feedback}</p>
                                  </div>
                                )}

                                {/* Submit Actions for Employee */}
                                {currentUser.role === 'employee' && (!sub || sub.status === 'rejected') && (
                                  <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Submit Assignment Work</p>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                      <input 
                                        type="text" 
                                        placeholder="GitHub Repository URL (e.g. github.com/...)" 
                                        value={githubUrlInput}
                                        onChange={(e) => setGithubUrlInput(e.target.value)}
                                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                                      />
                                      <input 
                                        type="text" 
                                        placeholder="Comments / Submission message" 
                                        value={assignmentComment}
                                        onChange={(e) => setAssignmentComment(e.target.value)}
                                        className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                                      />
                                    </div>
                                    <button 
                                      onClick={() => handleAssignmentSubmit(assign.id)}
                                      disabled={!githubUrlInput}
                                      className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-bold text-xs w-full flex items-center justify-center gap-1 shadow-md"
                                    >
                                      <Send className="w-3.5 h-3.5" />
                                      <span>Upload Work Submission</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* VIEW: Projects Catalog */}
          {activeView === 'projects' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {projects.map(p => (
                  <div key={p.id} className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-900 bg-white/50 dark:bg-slate-900/40">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">{p.name}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{p.description}</p>
                      </div>
                      <span className="text-xs font-bold text-slate-400">Due: {p.deadline}</span>
                    </div>

                    {/* Progress slider bar */}
                    <div className="mt-6 space-y-2">
                      <div className="flex justify-between items-center text-xs font-bold">
                        <span className="text-slate-400">Roadmap Progress</span>
                        <span className="text-blue-500">{p.progress}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full transition-all duration-500" 
                          style={{ width: `${p.progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex justify-between items-center">
                      <span className="text-xs font-mono text-slate-400 dark:text-slate-500">
                        repo: {p.github_repo}
                      </span>
                      
                      <button 
                        onClick={() => setActiveView('github')}
                        className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-850"
                      >
                        View Git Telemetry
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW: Meetings Hub */}
          {activeView === 'meetings' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* List Meetings */}
                <div className="md:col-span-2 glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-900 bg-white/50 dark:bg-slate-900/40">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-6">Upcoming Syncs</h3>
                  <div className="space-y-4">
                    {meetings.map(m => (
                      <div key={m.id} className="p-4 rounded-xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 flex justify-between items-center gap-4">
                        <div>
                          <span className="text-xs font-bold text-blue-500">{new Date(m.start_time).toLocaleString()}</span>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1">{m.title}</h4>
                          <p className="text-xs text-slate-400 mt-1">{m.description}</p>
                        </div>

                        <a 
                          href={m.google_meet_link} 
                          target="_blank" 
                          rel="noreferrer"
                          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-2 shadow-sm"
                        >
                          <Play className="w-3.5 h-3.5 fill-white" />
                          <span>Join</span>
                        </a>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Form to Schedule for Admin */}
                <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-900 bg-white/50 dark:bg-slate-900/40">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-6">Schedule Meeting</h3>
                  {(currentUser.role === 'super_admin' || currentUser.role === 'manager') ? (
                    <form onSubmit={(e) => {
                      e.preventDefault();
                      const fd = new FormData(e.currentTarget);
                      addMeeting({
                        title: fd.get('title') as string || 'General Update Sync',
                        description: fd.get('description') as string || '',
                        google_meet_link: 'https://meet.google.com/' + Math.random().toString(36).substr(2, 9),
                        start_time: fd.get('start_time') as string || new Date().toISOString(),
                        duration_mins: parseInt(fd.get('duration') as string || '30'),
                        created_by: currentUser.id
                      });
                      e.currentTarget.reset();
                      confetti({ particleCount: 30 });
                    }} className="space-y-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Title</label>
                        <input type="text" name="title" required className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs bg-white dark:bg-slate-950" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Description</label>
                        <textarea name="description" className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs bg-white dark:bg-slate-950" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Start Time</label>
                        <input type="datetime-local" name="start_time" required className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs bg-white dark:bg-slate-950" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Duration (mins)</label>
                        <input type="number" name="duration" defaultValue={30} className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs bg-white dark:bg-slate-950" />
                      </div>
                      <button type="submit" className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md">
                        Schedule Sync Meeting
                      </button>
                    </form>
                  ) : (
                    <p className="text-xs text-slate-400">Only Super Admins and Managers can schedule team sync meetings.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* VIEW: GitHub Telemetry */}
          {activeView === 'github' && (
            <div className="space-y-6">
              {/* Repository info banner */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-900 bg-white/50 dark:bg-slate-900/40">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center border border-slate-800">
                      <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                        <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">Connected Target Repository</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Telemetry hook synced: <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-900 font-mono text-[11px] text-blue-500 font-bold">github.com/hexacore-platform/enterprise-suite</code></p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="text-center">
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">BRANCHES</span>
                      <span className="text-lg font-bold text-slate-900 dark:text-white">8 Active</span>
                    </div>
                    <div className="w-px h-8 bg-slate-200 dark:bg-slate-800" />
                    <div className="text-center">
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">OPEN PRs</span>
                      <span className="text-lg font-bold text-slate-900 dark:text-white">3 Open</span>
                    </div>
                    <div className="w-px h-8 bg-slate-200 dark:bg-slate-800" />
                    <div className="text-center">
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">TOTAL COMMITS</span>
                      <span className="text-lg font-bold text-slate-900 dark:text-white">249</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Commits Timeline logs */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-900 bg-white/50 dark:bg-slate-900/40">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-6">Recent Commit Telemetry</h3>
                <div className="space-y-5">
                  {commits.map((c, idx) => (
                    <div key={c.id} className="flex gap-4 items-start relative pb-5 last:pb-0">
                      {idx !== commits.length - 1 && (
                        <div className="absolute left-[18px] top-9 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-800" />
                      )}
                      
                      <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 flex items-center justify-center shrink-0 border border-slate-200/50 dark:border-slate-800">
                        <GitCommit className="w-4 h-4" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-500 font-mono text-[9px] font-bold">
                              {c.sha}
                            </span>
                            <span className="text-xs font-bold text-slate-900 dark:text-white ml-2">
                              {c.message}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 shrink-0">
                            {new Date(c.commit_date).toLocaleTimeString()}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2 mt-2">
                          <img src={getAvatarUrl(c.author_avatar, c.author_name)} className="w-4.5 h-4.5 rounded-full object-cover" />
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">{c.author_name} pushed commit</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VIEW: Corporate Chat (Slack clone) */}
          {activeView === 'chat' && (
            <div className="h-[calc(100vh-200px)] flex rounded-2xl border border-slate-200/50 dark:border-slate-900 bg-white/40 dark:bg-slate-900/20 overflow-hidden">
              
              {/* Channel list side panel */}
              <div className="w-60 border-r border-slate-200/50 dark:border-slate-900/60 p-4 space-y-6 shrink-0 flex flex-col justify-between">
                <div>
                  <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 px-2 mb-3">Channels</h4>
                  <div className="space-y-1">
                    {channels.map(chan => (
                      <button
                        key={chan.id}
                        onClick={() => setActiveChannelId(chan.id)}
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                          activeChannelId === chan.id 
                            ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' 
                            : 'text-slate-500 hover:bg-slate-100/50 dark:hover:bg-slate-900/30'
                        }`}
                      >
                        <span className="text-slate-400">#</span>
                        <span>{chan.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-slate-500/5 rounded-xl border border-slate-200/30 text-[10px] text-slate-400">
                  <p className="font-bold text-slate-500">Supabase Realtime</p>
                  <p className="mt-1">Real-time socket simulator is active.</p>
                </div>
              </div>

              {/* Chat Message Workspace */}
              <div className="flex-1 flex flex-col justify-between min-w-0">
                {/* Active channel header */}
                <div className="h-14 px-6 border-b border-slate-200/40 dark:border-slate-900/40 flex items-center justify-between bg-white/40 dark:bg-slate-950/20">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    #{channels.find(c => c.id === activeChannelId)?.name || 'channel'}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {channels.find(c => c.id === activeChannelId)?.description}
                  </span>
                </div>

                {/* Message Log */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {chatMessages.map(msg => (
                    <div key={msg.id} className="flex items-start gap-3 relative group">
                      <img src={getAvatarUrl(msg.sender_avatar, msg.sender_name)} className="w-8 h-8 rounded-full object-cover border" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">{msg.sender_name}</span>
                          <span className="text-[9px] text-slate-400">{new Date(msg.created_at).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-350 mt-1 leading-relaxed">{msg.content}</p>

                        {/* Reactions panel */}
                        {msg.reactions.length > 0 && (
                          <div className="flex gap-1.5 mt-2">
                            {msg.reactions.map((r, rIdx) => (
                              <button
                                key={rIdx}
                                onClick={() => handleChatReaction(msg.id, r.emoji)}
                                className={`px-1.5 py-0.5 rounded-md border text-[10px] flex items-center gap-1 transition-all ${
                                  r.users.includes(currentUser.id)
                                    ? 'bg-blue-500/10 border-blue-500/20 text-blue-500 font-bold'
                                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600'
                                }`}
                              >
                                <span>{r.emoji}</span>
                                <span>{r.count}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Quick reaction action hover */}
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute right-0 top-0 flex gap-1 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm">
                        {['👍', '🔥', '🎉', '❤️'].map(emoji => (
                          <button
                            key={emoji}
                            onClick={() => handleChatReaction(msg.id, emoji)}
                            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-850 rounded text-xs"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Input action Bar */}
                <form onSubmit={handleSendChatMessage} className="p-4 border-t border-slate-200/40 dark:border-slate-900/60 bg-white/40 dark:bg-slate-950/20 flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={`Message #${channels.find(c => c.id === activeChannelId)?.name || 'channel'}`}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <button type="submit" className="p-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 shadow-md">
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* VIEW: Productivity Analytics (Recharts dashboard) */}
          {activeView === 'analytics' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Chart: Completion Rates */}
                <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-900 bg-white/50 dark:bg-slate-900/40">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Project roadmap completion status</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={projectStatusData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" strokeOpacity={0.1}/>
                        <XAxis dataKey="name" stroke="#64748b" fontSize={11}/>
                        <YAxis stroke="#64748b" fontSize={11}/>
                        <Tooltip />
                        <Bar dataKey="progress" fill="#3b82f6" radius={[8, 8, 0, 0]} barSize={40} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Team Leaderboard table */}
                <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-900 bg-white/50 dark:bg-slate-900/40">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-500" />
                    <span>Productivity Leaderboard</span>
                  </h3>
                  
                  <div className="space-y-4">
                    {profiles.map((p, idx) => (
                      <div key={p.id} className="flex justify-between items-center p-3 rounded-xl border border-slate-200/40 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-slate-400">#{idx + 1}</span>
                          <img src={getAvatarUrl(p.avatar_url, p.full_name)} className="w-7 h-7 rounded-full object-cover border" />
                          <div>
                            <p className="text-xs font-bold text-slate-900 dark:text-white">{p.full_name}</p>
                            <p className="text-[9px] text-slate-400 font-semibold">{p.department}</p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-xs font-extrabold text-blue-500">{p.productivity_score}</span>
                          <span className="text-[9px] text-slate-400 block font-semibold">Rating</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: User Profile & Attendance */}
          {activeView === 'profile' && (
            <div className="max-w-2xl mx-auto space-y-6">
              
              {/* Profile Card */}
              <div className="glass-panel p-8 rounded-3xl border border-slate-200/50 dark:border-slate-900 bg-white/50 dark:bg-slate-900/40 flex items-center gap-6">
                <img src={getAvatarUrl(currentUser.avatar_url, currentUser.full_name)} className="w-20 h-20 rounded-full object-cover border-2 border-blue-500/20" />
                
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">{currentUser.full_name}</h2>
                  <p className="text-xs text-slate-400 mt-1">{currentUser.email}</p>
                  
                  <div className="flex gap-2 mt-4">
                    <span className="px-3 py-1 rounded-lg bg-blue-500/10 text-blue-500 text-[10px] font-bold uppercase tracking-wider">
                      {currentUser.role.replace('_', ' ')}
                    </span>
                    <span className="px-3 py-1 rounded-lg bg-slate-500/10 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                      {currentUser.department}
                    </span>
                  </div>
                </div>
              </div>

              {/* Attendance Check in / out console */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-900 bg-white/50 dark:bg-slate-900/40 space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Daily Attendance Console</h3>
                  <p className="text-xs text-slate-400 mt-1">Check-in daily to register work logs and track productivity coefficients.</p>
                </div>

                <div className="flex gap-4">
                  {attendance.length > 0 && attendance[0].check_in ? (
                    <div className="flex-1 p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-center">
                      <span className="text-[10px] text-emerald-500 uppercase tracking-widest block font-bold">CHECKED IN AT</span>
                      <span className="text-base font-bold mt-1 block">
                        {new Date(attendance[0].check_in).toLocaleTimeString()}
                      </span>
                    </div>
                  ) : (
                    <button 
                      onClick={triggerCheckIn}
                      className="flex-1 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
                    >
                      Check In Now
                    </button>
                  )}

                  {attendance.length > 0 && attendance[0].check_out ? (
                    <div className="flex-1 p-4 rounded-xl border border-red-500/20 bg-red-500/5 text-center">
                      <span className="text-[10px] text-red-500 uppercase tracking-widest block font-bold">CHECKED OUT AT</span>
                      <span className="text-base font-bold mt-1 block">
                        {new Date(attendance[0].check_out).toLocaleTimeString()}
                      </span>
                    </div>
                  ) : (
                    <button 
                      onClick={triggerCheckOut}
                      disabled={attendance.length === 0}
                      className="flex-1 py-4 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 text-white font-bold text-xs shadow-md transition-all"
                    >
                      Check Out Now
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* VIEW: Super Admin panel */}
          {activeView === 'admin' && currentUser.role === 'super_admin' && (
            <div className="space-y-6">
              
              {/* Submission Reviews */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-900 bg-white/50 dark:bg-slate-900/40">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-6">Review Assignments Submissions</h3>
                
                <div className="space-y-4">
                  {submissions.filter(s => s.status === 'submitted').length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">No assignments submissions pending review.</p>
                  ) : (
                    submissions.filter(s => s.status === 'submitted').map(sub => {
                      const student = profiles.find(p => p.id === sub.student_id);
                      const assign = assignments.find(a => a.id === sub.assignment_id);
                      
                      return (
                        <div key={sub.id} className="p-4 rounded-xl border border-slate-200/50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 flex justify-between items-center gap-4">
                          <div>
                            <span className="text-[9px] font-bold text-blue-500 uppercase">{assign?.title}</span>
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-1">By {student?.full_name}</h4>
                            <p className="text-[10px] text-slate-400 mt-1">Comments: "{sub.comments}"</p>
                            <a href={sub.github_link} target="_blank" rel="noreferrer" className="text-[10px] text-blue-500 hover:underline block mt-1">
                              View GitHub Code Submission
                            </a>
                          </div>

                          <button 
                            onClick={() => {
                              setActiveSubmissionId(sub.id);
                              setShowGradingModal(true);
                            }}
                            className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
                          >
                            Grade Work
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* VIEW: HexaAI copilot */}
          {activeView === 'copilot' && (
            <div className="h-[calc(100vh-200px)] flex flex-col rounded-2xl border border-slate-200/50 dark:border-slate-900 bg-white/40 dark:bg-slate-900/20 overflow-hidden">
              <div className="h-14 px-6 border-b border-slate-200/40 dark:border-slate-900/40 flex items-center justify-between bg-white/40 dark:bg-slate-950/20">
                <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Bot className="w-4 h-4 text-blue-500" />
                  <span>HexaAI Assistant (OpenAI compatible architecture)</span>
                </span>
                <span className="text-[9px] text-slate-400">Ctrl + K to toggle overlays</span>
              </div>

              {/* Chat log */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {aiMessages.map((msg, idx) => (
                  <div key={idx} className={`flex gap-3 items-start ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                    {msg.sender === 'assistant' && (
                      <div className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center border shrink-0">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}
                    
                    <div className={`p-4 rounded-2xl max-w-xl text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-white/80 dark:bg-slate-950/60 border border-slate-200/40 dark:border-slate-800 rounded-bl-none'
                    }`}>
                      {msg.text.split('\n').map((line, lineIdx) => {
                        if (line.startsWith('### ')) {
                          return <h3 key={lineIdx} className="font-extrabold text-sm my-2 text-slate-900 dark:text-white">{line.replace('### ', '')}</h3>;
                        }
                        if (line.startsWith('- ')) {
                          return <li key={lineIdx} className="ml-4 list-disc my-1">{line.replace('- ', '')}</li>;
                        }
                        return <p key={lineIdx} className="my-1">{line}</p>;
                      })}
                    </div>

                    {msg.sender === 'user' && (
                      <img src={currentUser.avatar_url} className="w-8 h-8 rounded-full object-cover border shrink-0" />
                    )}
                  </div>
                ))}
                
                {aiLoading && (
                  <div className="flex gap-3 items-start">
                    <div className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center border shrink-0">
                      <Bot className="w-4 h-4 animate-bounce" />
                    </div>
                    <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-950/60 border border-slate-200/40 dark:border-slate-850 text-xs text-slate-400 italic">
                      HexaAI is analyzing workspace telemetry...
                    </div>
                  </div>
                )}
              </div>

              {/* Suggestions Panel */}
              <div className="px-6 py-3 border-t border-slate-100 dark:border-slate-900/60 bg-slate-50/20 dark:bg-slate-950/10 flex gap-2 overflow-x-auto select-none">
                {[
                  { text: 'Summarize sprint tasks', prompt: 'Please summarize my current sprint tasks' },
                  { text: 'Explain React 19 forms', prompt: 'Explain the assignments task: React 19 Forms hooks integration' },
                  { text: 'Productivity suggestions', prompt: 'Give me productivity recommendations to increase my rating score' }
                ].map((sug, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setAiInput(sug.prompt);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-[10px] font-semibold text-slate-400 hover:text-blue-500 hover:border-blue-500 transition-all shrink-0 bg-white dark:bg-slate-900"
                  >
                    {sug.text}
                  </button>
                ))}
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendAiMessage} className="p-4 border-t border-slate-200/40 dark:border-slate-900/60 bg-white/40 dark:bg-slate-950/20 flex gap-2">
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder="Ask HexaAI copilot... (e.g., Summarize tasks)"
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <button type="submit" className="p-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 shadow-md">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

        </main>
      </div>

      {/* ----------------- GLOBAL FLOATING AI OVERLAY ----------------- */}
      {aiChatOpen && activeView !== 'copilot' && (
        <div className="fixed bottom-6 right-6 w-96 h-[500px] rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col z-50 overflow-hidden">
          <div className="h-12 px-4 border-b border-slate-200 dark:border-slate-800 bg-blue-600 text-white flex justify-between items-center select-none">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4" />
              <span className="text-xs font-bold">HexaAI Copilot Overlay</span>
            </div>
            <button onClick={() => setAiChatOpen(false)} className="text-xs hover:opacity-85 font-bold">✕</button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {aiMessages.map((msg, idx) => (
              <div key={idx} className={`p-3 rounded-2xl text-xs ${
                msg.sender === 'user' 
                  ? 'bg-blue-600 text-white ml-auto max-w-[80%]' 
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 mr-auto max-w-[80%]'
              }`}>
                {msg.text}
              </div>
            ))}
          </div>

          <form onSubmit={handleSendAiMessage} className="p-3 border-t border-slate-100 dark:border-slate-800 flex gap-2">
            <input
              type="text"
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              placeholder="Ask Copilot..."
              className="flex-1 px-3 py-2 border rounded-xl text-xs bg-slate-50 dark:bg-slate-950 focus:outline-none"
            />
            <button type="submit" className="p-2 rounded-xl bg-blue-600 text-white">
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* ----------------- MODALS ----------------- */}

      {/* MODAL: Create Task */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-6">
          <div className="glass-panel p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-slate-900 w-full max-w-lg shadow-2xl relative">
            <h3 className="text-base font-bold text-slate-950 dark:text-white mb-6">Create New Sprint Task</h3>
            
            <form onSubmit={handleCreateTaskSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Task Title</label>
                <input 
                  type="text" 
                  value={taskTitle} 
                  onChange={(e) => setTaskTitle(e.target.value)} 
                  required 
                  placeholder="e.g., Migrate server endpoints to @google/genai SDK"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs" 
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Description</label>
                <textarea 
                  value={taskDesc} 
                  onChange={(e) => setTaskDesc(e.target.value)} 
                  placeholder="Enter specific checklist context..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs" 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Priority</label>
                  <select 
                    value={taskPriority} 
                    onChange={(e) => setTaskPriority(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Project</label>
                  <select 
                    value={taskProject} 
                    onChange={(e) => setTaskProject(e.target.value)}
                    required
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
                  >
                    <option value="">Choose Project...</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Assignee</label>
                  <select 
                    value={taskAssignee} 
                    onChange={(e) => setTaskAssignee(e.target.value)}
                    required
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
                  >
                    <option value="">Choose Member...</option>
                    {profiles.map(p => (
                      <option key={p.id} value={p.id}>{p.full_name} ({p.role})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Due Date</label>
                  <input 
                    type="date" 
                    value={taskDueDate} 
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs" 
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-3 justify-end select-none">
                <button 
                  type="button" 
                  onClick={() => setShowTaskModal(false)}
                  className="px-4 py-2.5 rounded-xl border text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-850"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
                >
                  Delegate Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Classroom Create */}
      {showClassroomCreateModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-6">
          <div className="glass-panel p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-slate-900 w-full max-w-md shadow-2xl relative">
            <h3 className="text-base font-bold text-slate-950 dark:text-white mb-6">Create New Classroom Module</h3>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              if (!newClassName) return;
              addClassroom({
                name: newClassName,
                description: newClassDesc,
                mentor_id: currentUser.id,
                mentor_name: currentUser.full_name
              });
              setNewClassName('');
              setNewClassDesc('');
              setShowClassroomCreateModal(false);
              confetti({ particleCount: 30 });
            }} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Classroom Title</label>
                <input 
                  type="text" 
                  value={newClassName} 
                  onChange={(e) => setNewClassName(e.target.value)} 
                  required 
                  placeholder="e.g. Docker Containerization Essentials"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs" 
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Description / Objectives</label>
                <textarea 
                  value={newClassDesc} 
                  onChange={(e) => setNewClassDesc(e.target.value)} 
                  placeholder="Master container orchestrations, configuration management, etc..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs" 
                />
              </div>

              <div className="pt-4 flex gap-3 justify-end select-none">
                <button 
                  type="button" 
                  onClick={() => setShowClassroomCreateModal(false)}
                  className="px-4 py-2.5 rounded-xl border text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-850"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
                >
                  Deploy Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Grading submission */}
      {showGradingModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-6">
          <div className="glass-panel p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-slate-900 w-full max-w-md shadow-2xl relative">
            <h3 className="text-base font-bold text-slate-950 dark:text-white mb-6">Review & Grade Homework</h3>
            
            <form onSubmit={handleGradeSubmitAction} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Status</label>
                  <select 
                    value={gradingStatus} 
                    onChange={(e) => setGradingStatus(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
                  >
                    <option value="approved">Approve Submission</option>
                    <option value="rejected">Flag / Reject Submission</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Grade / Code rating</label>
                  <select 
                    value={gradingScore} 
                    onChange={(e) => setGradingScore(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
                  >
                    <option value="A+">A+ (Exceptional)</option>
                    <option value="A">A (Excellent)</option>
                    <option value="B">B (Good)</option>
                    <option value="C">C (Pass)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Feedback Message</label>
                <textarea 
                  value={gradingFeedback} 
                  onChange={(e) => setGradingFeedback(e.target.value)} 
                  required
                  placeholder="Provide details on codebase quality, performance checks, etc..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs" 
                />
              </div>

              <div className="pt-4 flex gap-3 justify-end select-none">
                <button 
                  type="button" 
                  onClick={() => {
                    setShowGradingModal(false);
                    setActiveSubmissionId(null);
                  }}
                  className="px-4 py-2.5 rounded-xl border text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-850"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
                >
                  Publish Grade
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
