'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { db, Profile, Task, Project, Classroom, Assignment, Submission, Meeting, ChatChannel, ChatMessage, Commit, Notification, Attendance } from '../lib/db';

interface AppContextType {
  currentUser: Profile;
  setCurrentUserById: (id: string) => Promise<void>;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  activeView: string;
  setActiveView: (view: string) => void;
  
  // Database States & Actions
  profiles: Profile[];
  projects: Project[];
  tasks: Task[];
  classrooms: Classroom[];
  assignments: Assignment[];
  submissions: Submission[];
  meetings: Meeting[];
  channels: ChatChannel[];
  commits: Commit[];
  notifications: Notification[];
  attendance: Attendance[];
  
  refreshData: () => Promise<void>;
  addTask: (task: Omit<Task, 'id' | 'created_at'>) => Promise<void>;
  updateTaskStatus: (id: string, status: Task['status']) => Promise<void>;
  addProject: (proj: Omit<Project, 'id' | 'progress'>) => Promise<void>;
  updateProjectProgress: (id: string, progress: number) => Promise<void>;
  addClassroom: (cls: Omit<Classroom, 'id'>) => Promise<void>;
  addAssignment: (assign: Omit<Assignment, 'id'>) => Promise<void>;
  submitAssignment: (sub: Omit<Submission, 'id' | 'status' | 'submitted_at'>) => Promise<void>;
  gradeSubmission: (id: string, status: Submission['status'], grade: string, feedback: string) => Promise<void>;
  addMeeting: (meet: Omit<Meeting, 'id'>) => Promise<void>;
  sendMessage: (channelId: string, content: string, fileInfo?: { url: string; name: string }) => Promise<void>;
  addReaction: (messageId: string, emoji: string) => Promise<void>;
  checkIn: () => Promise<void>;
  checkOut: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeView, setActiveView] = useState<string>('dashboard');

  // DB states
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [channels, setChannels] = useState<ChatChannel[]>([]);
  const [commits, setCommits] = useState<Commit[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);

  const refreshData = async () => {
    try {
      const pList = await db.getProfiles();
      setProfiles(pList);
      
      const projList = await db.getProjects();
      const tList = await db.getTasks();
      const cList = await db.getClassrooms();
      setClassrooms(cList);
      
      const aList = await db.getAssignments();
      setAssignments(aList);
      
      const sList = await db.getSubmissions();
      const mList = await db.getMeetings();
      setMeetings(mList);
      
      const chList = await db.getChannels();
      setChannels(chList);
      
      const comList = await db.getCommits();

      // Get current user details from LS or default
      const storedUser = typeof window !== 'undefined' ? localStorage.getItem('hexacore_active_user_id') || 'user-sarah' : 'user-sarah';
      const profile = pList.find(p => p.id === storedUser) || pList[0];
      if (profile) {
        setCurrentUser(profile);

        // Apply role-based data visibility restrictions
        if (profile.role === 'employee') {
          const filteredTasks = tList.filter(t => t.assignee_id === profile.id);
          setTasks(filteredTasks);

          const userProjectIds = new Set(filteredTasks.map(t => t.project_id));
          const filteredProjects = projList.filter(p => userProjectIds.has(p.id));
          setProjects(filteredProjects);

          const filteredSubmissions = sList.filter(s => s.student_id === profile.id);
          setSubmissions(filteredSubmissions);

          const filteredCommits = comList.filter(c => userProjectIds.has(c.project_id));
          setCommits(filteredCommits);
        } else {
          // Admins & Managers see all data
          setTasks(tList);
          setProjects(projList);
          setSubmissions(sList);
          setCommits(comList);
        }

        const notifList = await db.getNotifications(profile.id);
        setNotifications(notifList);
        const attList = await db.getAttendance();
        setAttendance(attList.filter(a => a.profile_id === profile.id));
      }
    } catch (err) {
      console.error('Error in refreshData:', err);
    }
  };

  // Load initial settings
  useEffect(() => {
    const init = async () => {
      // Theme setup
      const storedTheme = localStorage.getItem('theme') as 'light' | 'dark' || 'light';
      setTheme(storedTheme);
      if (storedTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }

      await refreshData();
    };
    init();
  }, []);

  const setCurrentUserById = async (id: string) => {
    localStorage.setItem('hexacore_active_user_id', id);
    await refreshData();
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleAddTask = async (taskData: Omit<Task, 'id' | 'created_at'>) => {
    await db.addTask(taskData);
    await refreshData();
  };

  const handleUpdateTaskStatus = async (id: string, status: Task['status']) => {
    await db.updateTaskStatus(id, status);
    await refreshData();
  };

  const handleAddProject = async (projData: Omit<Project, 'id' | 'progress'>) => {
    await db.addProject(projData);
    await refreshData();
  };

  const handleUpdateProjectProgress = async (id: string, progress: number) => {
    await db.updateProjectProgress(id, progress);
    await refreshData();
  };

  const handleAddClassroom = async (clsData: Omit<Classroom, 'id'>) => {
    await db.addClassroom(clsData);
    await refreshData();
  };

  const handleAddAssignment = async (assignData: Omit<Assignment, 'id'>) => {
    await db.addAssignment(assignData);
    await refreshData();
  };

  const handleSubmitAssignment = async (subData: Omit<Submission, 'id' | 'status' | 'submitted_at'>) => {
    await db.submitAssignment(subData);
    await refreshData();
  };

  const handleGradeSubmission = async (id: string, status: Submission['status'], grade: string, feedback: string) => {
    await db.gradeSubmission(id, status, grade, feedback);
    await refreshData();
  };

  const handleAddMeeting = async (meetData: Omit<Meeting, 'id'>) => {
    await db.addMeeting(meetData);
    await refreshData();
  };

  const handleSendMessage = async (channelId: string, content: string, fileInfo?: { url: string; name: string }) => {
    if (!currentUser) return;
    await db.sendMessage(channelId, currentUser.id, content, fileInfo);
    await refreshData();
  };

  const handleAddReaction = async (messageId: string, emoji: string) => {
    if (!currentUser) return;
    await db.addReaction(messageId, emoji, currentUser.id);
    await refreshData();
  };

  const handleCheckIn = async () => {
    if (!currentUser) return;
    await db.checkIn(currentUser.id);
    await refreshData();
  };

  const handleCheckOut = async () => {
    if (!currentUser) return;
    await db.checkOut(currentUser.id);
    await refreshData();
  };

  const handleMarkRead = async (id: string) => {
    await db.markNotificationRead(id);
    await refreshData();
  };

  // Prevent loading state issues during hydrations
  if (!currentUser) {
    return null;
  }

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUserById,
        theme,
        toggleTheme,
        activeView,
        setActiveView,
        profiles,
        projects,
        tasks,
        classrooms,
        assignments,
        submissions,
        meetings,
        channels,
        commits,
        notifications,
        attendance,
        refreshData,
        addTask: handleAddTask,
        updateTaskStatus: handleUpdateTaskStatus,
        addProject: handleAddProject,
        updateProjectProgress: handleUpdateProjectProgress,
        addClassroom: handleAddClassroom,
        addAssignment: handleAddAssignment,
        submitAssignment: handleSubmitAssignment,
        gradeSubmission: handleGradeSubmission,
        addMeeting: handleAddMeeting,
        sendMessage: handleSendMessage,
        addReaction: handleAddReaction,
        checkIn: handleCheckIn,
        checkOut: handleCheckOut,
        markNotificationRead: handleMarkRead
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
