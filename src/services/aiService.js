// OpenAI service for LifeOS Student

const getOpenAiApiKey = () => {
  return import.meta.env.VITE_OPENAI_API_KEY || localStorage.getItem('lifeos_openai_key') || '';
};

export const aiService = {
  hasApiKey() {
    const key = getOpenAiApiKey();
    return key && key.length > 10 && !key.startsWith('YOUR_');
  },

  async generateSchedule(rawText, userMemory) {
    const apiKey = getOpenAiApiKey();

    if (this.hasApiKey()) {
      try {
        console.log('LifeOS Student AI: OpenAI API is BEING called (GPT-4o-mini).');
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            response_format: { type: "json_object" },
            messages: [
              {
                role: 'system',
                content: `You are LifeOS Student AI, an intelligent daily scheduling assistant.
Analyze the student's spoken/written raw plan alongside their personal background context (memory).
Construct a realistic, highly productive, structured 24-hour day schedule.

Return a JSON object containing a "schedule" key with an array of activities.
Each activity MUST have:
- "task": Name of the activity/study topic
- "category": One of "college", "study", "break", "sleep", "meal", "routine"
- "start_time": HH:MM in 24-hour format
- "end_time": HH:MM in 24-hour format
- "completed": false
- "estimated_minutes": Number of minutes

Rule system:
1. Schedule a healthy wake-up time (approx 07:00 or adjusted based on college times).
2. Schedule a healthy breakfast, dinner, and lunch if appropriate.
3. Factor in college timing.
4. Schedule specific tasks mentioned (e.g. DSA, DBMS, Java) with breaks (15-30 mins) in between study blocks.
5. Respect their preferred sleep time.
6. The schedule must be sequential and NOT have overlapping intervals.`
              },
              {
                role: 'user',
                content: `User Memory Context:
- Name: ${userMemory.name}
- College Hours: ${userMemory.collegeTimeStart} to ${userMemory.collegeTimeEnd}
- Preferred Study Hours: ${userMemory.preferredStudyHours} hrs
- Preferred Sleep Time: ${userMemory.preferredSleep}
- Long-term Daily Goals: ${userMemory.dailyGoals}

Student's Natural Language Description for Today:
"${rawText}"`
              }
            ],
            temperature: 0.3
          })
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error?.message || 'Failed to connect to OpenAI');
        }

        const data = await response.json();
        let content = data.choices[0].message.content || '';
        console.log('LifeOS Student AI: Raw GPT response text:', content);
        
        // Clean markdown code blocks if the model wrapped the JSON response
        if (content.includes('```')) {
          content = content.replace(/```json/g, '').replace(/```/g, '').trim();
        }

        const parsed = JSON.parse(content);
        console.log('LifeOS Student AI: Parsed JSON schedule object:', parsed);

        if (parsed && Array.isArray(parsed.schedule)) {
          // Add unique client-side IDs
          return parsed.schedule.map((item, idx) => ({
            ...item,
            id: `ai_${Date.now()}_${idx}`
          }));
        }
      } catch (err) {
        console.error('OpenAI Error, falling back to local rule engine:', err);
      }
    } else {
      console.log('LifeOS Student AI: OpenAI API NOT called (no key found).');
    }

    // --- Local Rule-Based AI Engine Fallback ---
    console.log('LifeOS Student AI: Fallback scheduler triggered (Local Rule Engine).');
    console.log('LifeOS Student: Using Local Rule Engine to construct plan...');
    return this.generateLocalFallbackSchedule(rawText, userMemory);
  },

  // Custom Local NLP Day Planner
  generateLocalFallbackSchedule(rawText, userMemory) {
    const text = rawText.toLowerCase();

    // 1. Scan for key components in sequential order
    const patterns = [
      { type: 'college', regex: /\bcollege\b/gi },
      { type: 'wake', regex: /\b(?:wake\s+up|waking\s+up|wake|waking)\b/gi },
      { type: 'breakfast', regex: /\bbreakfast\b/gi },
      { type: 'lunch', regex: /\blunch\b/gi },
      { type: 'dinner', regex: /\bdinner\b/gi },
      { type: 'sleep', regex: /\b(?:sleep|bed|sleeping)\b/gi },
      { type: 'dsa', regex: /\b(?:dsa|data\s+structure|data\s+structures)\b/gi },
      { type: 'dbms', regex: /\b(?:dbms|database|databases)\b/gi },
      { type: 'java', regex: /\bjava\b/gi },
      { type: 'project', regex: /\bproject\b/gi },
      { type: 'study', regex: /\b(?:study|revise|revision|practice|code|read|work)\b/gi }
    ];

    const matches = [];
    for (const p of patterns) {
      let match;
      p.regex.lastIndex = 0;
      while ((match = p.regex.exec(text)) !== null) {
        matches.push({
          type: p.type,
          index: match.index,
          length: match[0].length,
          text: match[0]
        });
      }
    }

    // Sort by index ascending
    matches.sort((a, b) => a.index - b.index);

    // Filter overlapping matches
    const cleanMatches = [];
    let lastEnd = -1;
    for (const m of matches) {
      if (m.index >= lastEnd) {
        cleanMatches.push(m);
        lastEnd = m.index + m.length;
      }
    }

    // Parse variables and tasks from segments
    let hasCollege = true;
    let wakeTime = '07:00';
    let breakfastEnd = null;
    let lunchTime = '13:00';
    let dinnerTime = '20:00';
    let sleepTime = '23:00';
    const parsedTasks = [];

    const parseTimeFromSegment = (segment, defaultIsAM = false) => {
      const timeMatch = segment.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
      if (timeMatch) {
        let h = parseInt(timeMatch[1]);
        let m = timeMatch[2] ? parseInt(timeMatch[2]) : 0;
        const ampm = timeMatch[3] ? timeMatch[3].toLowerCase() : null;
        
        if (ampm === 'pm' && h < 12) h += 12;
        if (ampm === 'am' && h === 12) h = 0;
        
        if (!ampm) {
          if (defaultIsAM) {
            if (h === 12) h = 0;
          } else {
            if (h >= 1 && h <= 11) h += 12;
          }
        }
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      }
      return null;
    };

    cleanMatches.forEach((m, idx) => {
      const nextIdx = idx < cleanMatches.length - 1 ? cleanMatches[idx + 1].index : text.length;
      
      // For routine times, we only look AFTER the keyword to prevent matching previous numbers
      const routineSegment = text.slice(m.index, nextIdx);
      // For college negation and study durations, we can look slightly before and after
      const wideSegment = text.slice(Math.max(0, m.index - 25), nextIdx);

      if (m.type === 'college') {
        if (/no\s+college|college\s+is\s+off|college\s+off|don't\s+have\s+college|not\s+college/i.test(wideSegment)) {
          hasCollege = false;
        }
      } else if (m.type === 'wake') {
        const time = parseTimeFromSegment(routineSegment, true);
        if (time) wakeTime = time;
      } else if (m.type === 'breakfast') {
        const time = parseTimeFromSegment(routineSegment, true);
        if (time) breakfastEnd = time;
      } else if (m.type === 'lunch') {
        const time = parseTimeFromSegment(routineSegment, false);
        if (time) lunchTime = time;
      } else if (m.type === 'dinner') {
        const time = parseTimeFromSegment(routineSegment, false);
        if (time) dinnerTime = time;
      } else if (m.type === 'sleep') {
        const time = parseTimeFromSegment(routineSegment, false);
        if (time) sleepTime = time;
      } else if (['dsa', 'dbms', 'java', 'project', 'study'].includes(m.type)) {
        // Extract duration
        let duration = 60;
        const hrMatch = wideSegment.match(/(\d+)\s*(?:hour|hr|h\b|hours)/i);
        const minMatch = wideSegment.match(/(\d+)\s*(?:minute|min|m\b|minutes)/i);
        
        if (hrMatch) {
          duration = parseInt(hrMatch[1]) * 60;
        } else if (minMatch) {
          duration = parseInt(minMatch[1]);
        }

        let name = 'Self Study';
        if (m.type === 'dsa') {
          name = 'DSA Session';
          if (/morning/i.test(routineSegment)) name += ' (Morning)';
          if (/evening/i.test(routineSegment)) name += ' (Evening)';
        } else if (m.type === 'dbms') {
          name = 'DBMS Concept Study';
        } else if (m.type === 'java') {
          name = 'Java Revision';
        } else if (m.type === 'project') {
          name = 'Project Work';
        } else {
          const titleMatch = routineSegment.match(/(?:study|working on|practice|revise|read|work on)\s+([a-zA-Z0-9\s]{3,20})/i);
          if (titleMatch) {
            name = capitalize(titleMatch[1].trim());
          }
        }
        
        parsedTasks.push({ name, duration, category: 'study' });
      }
    });

    // Fallbacks if nothing is parsed
    if (parsedTasks.length === 0 && userMemory.dailyGoals) {
      const goals = userMemory.dailyGoals.split(',').map(g => g.trim());
      goals.forEach(goal => {
        if (goal) {
          parsedTasks.push({ name: capitalize(goal), duration: 45, category: 'study' });
        }
      });
    }

    if (parsedTasks.length === 0) {
      parsedTasks.push({ name: 'Self Study Session', duration: 60, category: 'study' });
    }

    // Default college times from memory if not custom set
    let collegeStart = userMemory.collegeTimeStart || '09:00';
    let collegeEnd = userMemory.collegeTimeEnd || '17:00';

    console.log('LifeOS Student AI Local Parser variables extracted:', {
      hasCollege,
      wakeTime,
      breakfastEnd,
      lunchTime,
      dinnerTime,
      sleepTime,
      parsedTasks
    });

    const schedule = [];
    const timeToMins = (tStr) => {
      const parts = tStr.split(':');
      return parseInt(parts[0]) * 60 + parseInt(parts[1]);
    };

    const minsToTime = (m) => {
      const h = Math.floor(m / 60) % 24;
      const mins = m % 60;
      return `${String(h).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
    };

    let currentMins = timeToMins(wakeTime);
    let lunchScheduled = false;
    let dinnerScheduled = false;

    const addActivityMins = (task, category, durationMinutes) => {
      const shStr = minsToTime(currentMins);
      currentMins += durationMinutes;
      const ehStr = minsToTime(currentMins);
      
      schedule.push({
        id: `local_${Date.now()}_${schedule.length}`,
        task,
        category,
        start_time: shStr,
        end_time: ehStr,
        completed: false,
        estimated_minutes: durationMinutes
      });
    };

    // 1. Wake Up
    addActivityMins('Wake Up & Refresh', 'routine', 30);

    // 2. Breakfast
    if (breakfastEnd) {
      const targetBEndMins = timeToMins(breakfastEnd);
      let diff = targetBEndMins - currentMins;
      if (diff < 0) diff += 1440;
      
      if (diff > 20) {
        addActivityMins('Breakfast', 'meal', Math.min(45, diff));
        let remainingGap = targetBEndMins - currentMins;
        if (remainingGap < 0) remainingGap += 1440;
        if (remainingGap > 0) {
          addActivityMins('Morning Routine & Prep', 'routine', remainingGap);
        }
      } else {
        addActivityMins('Breakfast', 'meal', 30);
      }
    } else {
      addActivityMins('Breakfast', 'meal', 30);
    }

    // 3. College
    if (hasCollege) {
      const targetCollegeStart = timeToMins(collegeStart);
      const targetCollegeEnd = timeToMins(collegeEnd);
      let diffToCollege = targetCollegeStart - currentMins;
      if (diffToCollege < 0) diffToCollege += 1440;
      
      if (diffToCollege > 0) {
        addActivityMins('Commute & College Prep', 'routine', diffToCollege);
      }
      let collegeDuration = targetCollegeEnd - currentMins;
      if (collegeDuration < 0) collegeDuration += 1440;
      addActivityMins('College Hours', 'college', collegeDuration);
      addActivityMins('Post-College Decompress', 'break', 30);
    }

    // 4. Study Tasks
    const targetLunchMins = timeToMins(lunchTime);
    const targetDinnerMins = timeToMins(dinnerTime);

    parsedTasks.forEach((task, idx) => {
      // Schedule Lunch if we are about to cross the lunch window
      if (!lunchScheduled && (currentMins >= targetLunchMins - 30 || currentMins + task.duration > targetLunchMins)) {
        let diffToLunch = targetLunchMins - currentMins;
        if (diffToLunch < 0) diffToLunch += 1440;
        if (diffToLunch > 0 && diffToLunch < 180) {
          addActivityMins('Mid-day Break', 'break', diffToLunch);
        }
        addActivityMins('Lunch', 'meal', 45);
        lunchScheduled = true;
      }

      // Schedule Dinner if we are about to cross the dinner window
      if (!dinnerScheduled && (currentMins >= targetDinnerMins - 30 || currentMins + task.duration > targetDinnerMins)) {
        let diffToDinner = targetDinnerMins - currentMins;
        if (diffToDinner < 0) diffToDinner += 1440;
        if (diffToDinner > 0 && diffToDinner < 180) {
          addActivityMins('Evening Break', 'break', diffToDinner);
        }
        addActivityMins('Dinner', 'meal', 45);
        dinnerScheduled = true;
      }

      addActivityMins(task.name, 'study', task.duration);

      // Add a brief break between consecutive study sessions if there's space
      if (idx < parsedTasks.length - 1) {
        const nextTaskTime = currentMins + 15;
        if (!lunchScheduled && nextTaskTime >= targetLunchMins) {
          // let lunch handle it
        } else if (!dinnerScheduled && nextTaskTime >= targetDinnerMins) {
          // let dinner handle it
        } else {
          addActivityMins('Study Break', 'break', 15);
        }
      }
    });

    if (!lunchScheduled) {
      let diff = targetLunchMins - currentMins;
      if (diff < 0) diff += 1440;
      if (diff > 0 && diff < 300) {
        addActivityMins('Break', 'break', diff);
      }
      addActivityMins('Lunch', 'meal', 45);
      lunchScheduled = true;
    }

    if (!dinnerScheduled) {
      let diff = targetDinnerMins - currentMins;
      if (diff < 0) diff += 1440;
      if (diff > 0 && diff < 300) {
        addActivityMins('Evening Chill', 'break', diff);
      }
      addActivityMins('Dinner', 'meal', 45);
      dinnerScheduled = true;
    }

    // 5. Sleep wind down
    const targetSleepMins = timeToMins(sleepTime);
    let timeBeforeSleep = targetSleepMins - currentMins;
    if (timeBeforeSleep < 0) timeBeforeSleep += 1440;

    if (timeBeforeSleep > 30) {
      addActivityMins('Relax & Wind Down', 'routine', timeBeforeSleep - 30);
      addActivityMins('Sleep Preparation', 'routine', 30);
    } else if (timeBeforeSleep > 0) {
      addActivityMins('Sleep Preparation', 'routine', timeBeforeSleep);
    }

    // 6. Sleep
    addActivityMins('Sleep', 'sleep', 480);

    return schedule;
  }
};

// Helper function to extract task duration
function parseDuration(text, keyword) {
  const regexes = [
    new RegExp(`${keyword}(?:.*?for\\s+)?(?:(\\d+)\\s*hr|(\\d+)\\s*hour)`, 'i'),
    new RegExp(`${keyword}(?:.*?for\\s+)?(\\d+)\\s*(?:min|minute)`, 'i')
  ];

  // Check hours
  const hrMatch = text.match(regexes[0]);
  if (hrMatch) {
    const hrs = parseInt(hrMatch[1] || hrMatch[2]);
    return hrs * 60;
  }

  // Check minutes
  const minMatch = text.match(regexes[1]);
  if (minMatch) {
    return parseInt(minMatch[1]);
  }

  return null;
}

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}
