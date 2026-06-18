import { createClient } from '@supabase/supabase-js';

// Retrieve credentials from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabase = null;
let isUsingFallback = true;

// Only initialize Supabase if URL and Key are provided and look valid
if (supabaseUrl && supabaseAnonKey && supabaseUrl !== 'YOUR_SUPABASE_URL' && supabaseAnonKey !== 'YOUR_SUPABASE_ANON_KEY') {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
    isUsingFallback = false;
    console.log('LifeOS Student: Supabase client initialized successfully.');
  } catch (error) {
    console.error('LifeOS Student: Failed to initialize Supabase, switching to LocalStorage fallback:', error);
    isUsingFallback = true;
  }
} else {
  console.log('LifeOS Student: No Supabase credentials found. Running in LocalStorage fallback mode.');
  isUsingFallback = true;
}

// Local Storage Helper Constants
const LOCAL_PROFILE_KEY = 'lifeos_student_profile';
const LOCAL_SCHEDULE_KEY = 'lifeos_student_schedule';

// Default mock student profile memory
const DEFAULT_PROFILE = {
  name: 'Alex',
  collegeTimeStart: '09:00',
  collegeTimeEnd: '17:00',
  preferredSleep: '23:00',
  preferredStudyHours: '2.5',
  dailyGoals: 'Solve 1 DSA problem, DBMS study, Java revision'
};

// Default template day plan (first time user helper)
const DEFAULT_SCHEDULE = [
  { id: '1', task: 'Wake Up & Breakfast', category: 'routine', start_time: '07:30', end_time: '08:30', completed: true, estimated_minutes: 60 },
  { id: '2', task: 'College Classes', category: 'college', start_time: '09:00', end_time: '17:00', completed: false, estimated_minutes: 480 },
  { id: '3', task: 'Post-College Break', category: 'break', start_time: '17:00', end_time: '17:30', completed: true, estimated_minutes: 30 },
  { id: '4', task: 'DSA Coding Challenge', category: 'study', start_time: '17:30', end_time: '18:30', completed: false, estimated_minutes: 60 },
  { id: '5', task: 'DBMS Concept Study', category: 'study', start_time: '18:30', end_time: '19:30', completed: false, estimated_minutes: 60 },
  { id: '6', task: 'Dinner Time', category: 'meal', start_time: '19:30', end_time: '20:15', completed: false, estimated_minutes: 45 },
  { id: '7', task: 'Java Revision', category: 'study', start_time: '20:15', end_time: '20:45', completed: false, estimated_minutes: 30 },
  { id: '8', task: 'Wind Down', category: 'routine', start_time: '22:30', end_time: '23:00', completed: false, estimated_minutes: 30 },
  { id: '9', task: 'Sleep', category: 'sleep', start_time: '23:00', end_time: '07:00', completed: false, estimated_minutes: 480 }
];

export const supabaseService = {
  isFallbackMode() {
    return isUsingFallback;
  },

  // --- Profile / Settings Storage ---
  async getUserProfile() {
    if (isUsingFallback) {
      const profileJson = localStorage.getItem(LOCAL_PROFILE_KEY);
      if (!profileJson) {
        localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(DEFAULT_PROFILE));
        return DEFAULT_PROFILE;
      }
      return JSON.parse(profileJson);
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .single();
      
      if (error) {
        // If row doesn't exist, create default
        if (error.code === 'PGRST116') {
          await this.saveUserProfile(DEFAULT_PROFILE);
          return DEFAULT_PROFILE;
        }
        throw error;
      }
      return data;
    } catch (e) {
      console.warn('Supabase DB error, using LocalStorage fallback for profile:', e);
      const profileJson = localStorage.getItem(LOCAL_PROFILE_KEY);
      return profileJson ? JSON.parse(profileJson) : DEFAULT_PROFILE;
    }
  },

  async saveUserProfile(profile) {
    if (isUsingFallback) {
      localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(profile));
      return profile;
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .upsert({ id: 'current_user', ...profile })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    } catch (e) {
      console.error('Supabase DB save error, writing to LocalStorage instead:', e);
      localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(profile));
      return profile;
    }
  },

  // --- Schedule Plan Storage ---
  async getSchedule() {
    if (isUsingFallback) {
      const scheduleJson = localStorage.getItem(LOCAL_SCHEDULE_KEY);
      if (!scheduleJson) {
        localStorage.setItem(LOCAL_SCHEDULE_KEY, JSON.stringify(DEFAULT_SCHEDULE));
        return DEFAULT_SCHEDULE;
      }
      return JSON.parse(scheduleJson);
    }

    try {
      const { data, error } = await supabase
        .from('schedules')
        .select('*')
        .order('start_time', { ascending: true });
      
      if (error) throw error;
      if (!data || data.length === 0) {
        await this.saveSchedule(DEFAULT_SCHEDULE);
        return DEFAULT_SCHEDULE;
      }
      return data;
    } catch (e) {
      console.warn('Supabase DB error, using LocalStorage fallback for schedule:', e);
      const scheduleJson = localStorage.getItem(LOCAL_SCHEDULE_KEY);
      return scheduleJson ? JSON.parse(scheduleJson) : DEFAULT_SCHEDULE;
    }
  },

  async saveSchedule(schedule) {
    if (isUsingFallback) {
      localStorage.setItem(LOCAL_SCHEDULE_KEY, JSON.stringify(schedule));
      return schedule;
    }

    try {
      // Clear current schedule items first
      await supabase.from('schedules').delete().not('id', 'is', null);

      const { data, error } = await supabase
        .from('schedules')
        .insert(schedule.map(item => ({
          task: item.task,
          category: item.category,
          start_time: item.start_time,
          end_time: item.end_time,
          completed: item.completed,
          estimated_minutes: item.estimated_minutes
        })))
        .select();

      if (error) throw error;
      return data;
    } catch (e) {
      console.error('Supabase DB save schedule error, using LocalStorage:', e);
      localStorage.setItem(LOCAL_SCHEDULE_KEY, JSON.stringify(schedule));
      return schedule;
    }
  },

  async toggleTaskCompletion(taskId, completed) {
    if (isUsingFallback) {
      const schedule = await this.getSchedule();
      const updated = schedule.map(item => 
        item.id === taskId ? { ...item, completed } : item
      );
      localStorage.setItem(LOCAL_SCHEDULE_KEY, JSON.stringify(updated));
      return updated;
    }

    try {
      const { error } = await supabase
        .from('schedules')
        .update({ completed })
        .eq('id', taskId);

      if (error) throw error;
      return await this.getSchedule();
    } catch (e) {
      console.error('Supabase toggle task error, applying locally:', e);
      const schedule = await this.getSchedule();
      const updated = schedule.map(item => 
        item.id === taskId ? { ...item, completed } : item
      );
      localStorage.setItem(LOCAL_SCHEDULE_KEY, JSON.stringify(updated));
      return updated;
    }
  }
};
