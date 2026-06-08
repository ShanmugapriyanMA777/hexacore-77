import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://pparktakngvpwggvjrhv.supabase.co';
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBwYXJrdGFrbmd2cHdnZ3Zqcmh2Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MDgzODk3OCwiZXhwIjoyMDk2NDE0OTc4fQ.dNNCFCDxMgPCpg10Tf_CRDXVY9lQtl2F4cdzqlVannw';

class DummyWebSocket {
  constructor() {}
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  realtime: {
    transport: DummyWebSocket
  }
});

const PROFILES = [
  {
    id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    email: 'sarah.jenkins@hexacore.com',
    role_id: 'super_admin',
    full_name: 'Sarah Jenkins',
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
    department: 'Engineering',
    productivity_score: 95
  },
  {
    id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
    email: 'alex.rivera@hexacore.com',
    role_id: 'manager',
    full_name: 'Alex Rivera',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    department: 'DevOps & Cloud',
    productivity_score: 88
  },
  {
    id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
    email: 'david.chen@hexacore.com',
    role_id: 'employee',
    full_name: 'David Chen',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
    department: 'Frontend Engineering',
    productivity_score: 92
  },
  {
    id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14',
    email: 'emily.watson@hexacore.com',
    role_id: 'employee',
    full_name: 'Emily Watson',
    avatar_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150',
    department: 'Backend Systems',
    productivity_score: 91
  },
  {
    id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a15',
    email: 'marcus.vance@hexacore.com',
    role_id: 'employee',
    full_name: 'Marcus Vance',
    avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150',
    department: 'QA & Testing',
    productivity_score: 85
  }
];

const PROJECTS = [
  {
    id: 'b001d000-e29b-41d4-a716-446655440001',
    name: 'Hexacore Enterprise Suite',
    description: 'Core Next.js platform integrating JIRA, Google Classroom, Slack & GitHub.',
    github_repo: 'hexacore-platform/enterprise-suite',
    deadline: '2026-06-30T23:59:59Z',
    progress: 75
  },
  {
    id: 'b001d000-e29b-41d4-a716-446655440002',
    name: 'Hexacore Cloud Portal',
    description: 'Serverless deployment gateways and real-time dashboard analytics.',
    github_repo: 'hexacore-platform/cloud-portal',
    deadline: '2026-07-15T23:59:59Z',
    progress: 45
  }
];

const TASKS = [
  {
    id: 'd001d000-e29b-41d4-a716-446655440001',
    project_id: 'b001d000-e29b-41d4-a716-446655440001',
    title: 'Profile PostgreSQL relational database schema',
    description: 'Measure execution latencies for complex tables and profile key RLS rules.',
    priority: 'high',
    status: 'todo',
    due_date: '2026-06-15T23:59:59Z',
    assignee_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12' // alex
  },
  {
    id: 'd001d000-e29b-41d4-a716-446655440002',
    project_id: 'b001d000-e29b-41d4-a716-446655440001',
    title: 'Migrate server endpoints to @google/genai SDK',
    description: 'Ensure we initialize with GoogleGenAI client rather than legacy vertex AI scripts.',
    priority: 'critical',
    status: 'in_progress',
    due_date: '2026-06-08T23:59:59Z',
    assignee_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13' // david
  },
  {
    id: 'd001d000-e29b-41d4-a716-446655440003',
    project_id: 'b001d000-e29b-41d4-a716-446655440002',
    title: 'Integrate fully interactive Recharts for analytics dashboard',
    description: 'Plot employee activity logs, classroom assignments pass rates and timelines.',
    priority: 'medium',
    status: 'review',
    due_date: '2026-06-06T23:59:59Z',
    assignee_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14' // emily
  },
  {
    id: 'd001d000-e29b-41d4-a716-446655440004',
    project_id: 'b001d000-e29b-41d4-a716-446655440002',
    title: 'Deploy baseline production bundle testing assets',
    description: 'Generate static assets and configure reverse proxy layers for optimization.',
    priority: 'low',
    status: 'completed',
    due_date: '2026-06-04T23:59:59Z',
    assignee_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14' // emily
  }
];

const CLASSROOMS = [
  {
    id: 'c1a55000-e29b-41d4-a716-446655440001',
    name: 'Advanced React 19 & Next.js 15 Architectures',
    description: 'Master dynamic Server Actions, concurrent rendering patterns, server components optimizations, and memory profiling techniques.',
    created_by: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11' // sarah
  },
  {
    id: 'c1a55000-e29b-41d4-a716-446655440002',
    name: 'Gemini 3 LLM Model Tool Integration Masterclass',
    description: 'Learn to configure high-performance systems with function calling and contextual sub-agents.',
    created_by: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12' // alex
  }
];

const ASSIGNMENTS = [
  {
    id: 'a5519000-e29b-41d4-a716-446655440001',
    classroom_id: 'c1a55000-e29b-41d4-a716-446655440001',
    title: 'Advanced React 19 Forms hooks integration',
    instructions: 'Build a multi-step form leveraging useActionState, useFormStatus, and optimistic UI elements. Ensure strict Zod compliance.',
    due_date: '2026-06-12T23:59:59Z',
    file_urls: ['/materials/react19_forms.pdf'],
    created_by: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
  }
];

const SUBMISSIONS = [
  {
    id: 'e5519000-e29b-41d4-a716-446655440001',
    assignment_id: 'a5519000-e29b-41d4-a716-446655440001',
    student_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', // david
    file_urls: ['/submissions/david_forms_hw.zip'],
    comments: 'Completed steps 1-5, optimized server state triggers.',
    github_link: 'https://github.com/davidchen/react19-forms-demo',
    status: 'submitted',
    submitted_at: '2026-06-05T22:00:00Z'
  }
];

const MEETINGS = [
  {
    id: 'f001d000-e29b-41d4-a716-446655440001',
    title: 'Hexacore Daily Standup Meeting',
    description: 'Sync on sprint tasks, address roadblocks and update timeline.',
    google_meet_link: 'https://meet.google.com/abc-defg-hij',
    start_time: '2026-06-08T10:00:00Z',
    end_time: '2026-06-08T10:30:00Z',
    created_by: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11' // sarah
  },
  {
    id: 'f001d000-e29b-41d4-a716-446655440002',
    title: 'Architecture Review: AI Agent pipelines',
    description: 'Walkthrough server setups and function call checks.',
    google_meet_link: 'https://meet.google.com/xyz-uvwx-yza',
    start_time: '2026-06-08T14:30:00Z',
    end_time: '2026-06-08T15:30:00Z',
    created_by: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12' // alex
  }
];

const CHANNELS = [
  { id: 'c8a77000-e29b-41d4-a716-446655440001', name: 'general', description: 'General announcements and chatter' },
  { id: 'c8a77000-e29b-41d4-a716-446655440002', name: 'engineering', description: 'Technical discussions and code reviews' },
  { id: 'c8a77000-e29b-41d4-a716-446655440003', name: 'design', description: 'UI/UX layout specifications' }
];

const MESSAGES = [
  {
    id: '00011000-e29b-41d4-a716-446655440001',
    channel_id: 'c8a77000-e29b-41d4-a716-446655440002',
    sender_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', // emily
    content: 'Just pushed commit a718b5b finalizing the glassmorphic card variables. Let me know what you think!',
    emoji_reactions: [{ emoji: '👍', count: 2, users: ['a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'] }]
  },
  {
    id: '00011000-e29b-41d4-a716-446655440002',
    channel_id: 'c8a77000-e29b-41d4-a716-446655440002',
    sender_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', // david
    content: 'Looks awesome! The blur-filter on dark-mode is really smooth.',
    emoji_reactions: [{ emoji: '🔥', count: 1, users: ['a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14'] }]
  }
];

const REPOS = [
  {
    id: '10011000-e29b-41d4-a716-446655440001',
    project_id: 'b001d000-e29b-41d4-a716-446655440001',
    name: 'enterprise-suite',
    url: 'https://github.com/hexacore-platform/enterprise-suite',
    description: 'Next-gen enterprise learning platform',
    stars: 12,
    forks: 3,
    open_issues: 4
  },
  {
    id: '10011000-e29b-41d4-a716-446655440002',
    project_id: 'b001d000-e29b-41d4-a716-446655440002',
    name: 'cloud-portal',
    url: 'https://github.com/hexacore-platform/cloud-portal',
    description: 'Serverless gateway administration console',
    stars: 8,
    forks: 1,
    open_issues: 2
  }
];

const COMMITS = [
  {
    id: '20011000-e29b-41d4-a716-446655440001',
    repository_id: '10011000-e29b-41d4-a716-446655440001',
    sha: 'a718b5b',
    message: 'style: finalized glassmorphic navigation layouts',
    author_name: 'Emily Watson',
    author_email: 'emily.watson@hexacore.com',
    author_avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150',
    commit_date: '2026-06-06T20:10:00Z'
  },
  {
    id: '20011000-e29b-41d4-a716-446655440002',
    repository_id: '10011000-e29b-41d4-a716-446655440001',
    sha: 'f0c4391',
    message: 'feat: setup PostgreSQL schemas & trigger functions',
    author_name: 'Alex Rivera',
    author_email: 'alex.rivera@hexacore.com',
    author_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    commit_date: '2026-06-05T16:40:00Z'
  }
];

async function seed() {
  try {
    console.log('Seeding profiles...');
    for (const p of PROFILES) {
      const { error } = await supabase.from('profiles').upsert(p);
      if (error) console.error(`Error seeding profile ${p.full_name}:`, error.message);
    }

    console.log('Seeding classrooms...');
    for (const c of CLASSROOMS) {
      const { error } = await supabase.from('classrooms').upsert(c);
      if (error) console.error(`Error seeding classroom ${c.name}:`, error.message);
    }

    // Load active profiles from database to link all of them as members
    const { data: dbProfiles } = await supabase.from('profiles').select('id, role_id');
    if (dbProfiles) {
      console.log('Seeding classroom members...');
      for (const p of dbProfiles) {
        for (const c of CLASSROOMS) {
          const isMentor = (c.created_by === p.id) || (p.role_id === 'super_admin' && p.id === 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11');
          const member = {
            classroom_id: c.id,
            profile_id: p.id,
            classroom_role: isMentor ? 'mentor' : 'student'
          };
          const { error } = await supabase.from('classroom_members').upsert(member, { onConflict: 'classroom_id,profile_id' });
          if (error) console.error(`Error seeding member ${p.id} for classroom ${c.id}:`, error.message);
        }
      }
    }

    console.log('Seeding assignments...');
    for (const a of ASSIGNMENTS) {
      const { error } = await supabase.from('assignments').upsert(a);
      if (error) console.error(`Error seeding assignment ${a.title}:`, error.message);
    }

    console.log('Seeding submissions...');
    for (const s of SUBMISSIONS) {
      const { error } = await supabase.from('submissions').upsert(s, { onConflict: 'assignment_id,student_id' });
      if (error) console.error(`Error seeding submission for student ${s.student_id}:`, error.message);
    }

    console.log('Seeding projects...');
    for (const pr of PROJECTS) {
      const { error } = await supabase.from('projects').upsert(pr);
      if (error) console.error(`Error seeding project ${pr.name}:`, error.message);
    }

    if (dbProfiles) {
      console.log('Seeding project members...');
      for (const p of dbProfiles) {
        for (const pr of PROJECTS) {
          const member = {
            project_id: pr.id,
            profile_id: p.id
          };
          const { error } = await supabase.from('project_members').upsert(member, { onConflict: 'project_id,profile_id' });
          if (error) console.error(`Error seeding project member ${p.id} for project ${pr.id}:`, error.message);
        }
      }
    }

    console.log('Seeding tasks...');
    for (const t of TASKS) {
      const { error } = await supabase.from('tasks').upsert(t);
      if (error) console.error(`Error seeding task ${t.title}:`, error.message);
    }

    console.log('Seeding meetings...');
    for (const m of MEETINGS) {
      const { error } = await supabase.from('meetings').upsert(m);
      if (error) console.error(`Error seeding meeting ${m.title}:`, error.message);
    }

    console.log('Seeding chat channels...');
    for (const ch of CHANNELS) {
      const { error } = await supabase.from('chat_channels').upsert(ch);
      if (error) console.error(`Error seeding chat channel ${ch.name}:`, error.message);
    }

    console.log('Seeding chat messages...');
    for (const msg of MESSAGES) {
      const { error } = await supabase.from('messages').upsert(msg);
      if (error) console.error(`Error seeding message:`, error.message);
    }

    console.log('Seeding repositories...');
    for (const r of REPOS) {
      const { error } = await supabase.from('repositories').upsert(r);
      if (error) console.error(`Error seeding repo ${r.name}:`, error.message);
    }

    console.log('Seeding commits...');
    for (const c of COMMITS) {
      const { error } = await supabase.from('commits').upsert(c);
      if (error) console.error(`Error seeding commit ${c.sha}:`, error.message);
    }

    console.log('Database seeded successfully!');
  } catch (err) {
    console.error('Seeding process crashed:', err);
  }
}

seed();
