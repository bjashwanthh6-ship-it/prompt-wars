import type { TryPathState } from '../types.ts';

export const ANANYA_DEMO_STATE: TryPathState = {
  studentMode: 'demo',
  studentLabel: 'Ananya (Fictional Demo Student)',
  interview: {
    favoriteSubjects: ['English & Writing', 'Social Science', 'Art & Design'],
    weekendEnergy: 'Sketching ideas, reorganizing things, or explaining concepts to friends',
    problemStyle: 'Spotting why people find something confusing and making it simpler',
    workSetting: 'A mix of quiet focus time and small group discussions',
    curiosityTopics: ['How apps & products work', 'Human behaviour & choices', 'Storytelling & media'],
    comfortWithNumbers: 'Okay with everyday data and percentages, not keen on heavy calculus',
    extraNote:
      'I just finished Class 10 in Pune. My family thinks Science is safest, but I enjoyed Social Science projects and sketching layouts much more than Physics equations.',
    completed: true,
  },
  discoverIntro:
    'Ananya likes understanding how people think, spotting friction in everyday systems, and communicating visually. Here are three careers to test before picking a Class 11 stream.',
  careerMatches: [
    {
      id: 'ux-product-researcher',
      title: 'UX & Product Researcher',
      tagline: 'Studies how everyday people use apps or services and turns confusion into simpler designs.',
      fitLabel: 'Top Match',
      whyItFits:
        'Connects Ananya’s interest in human behaviour with spotting why people find tools confusing, without requiring heavy calculus.',
      recommendedStream: 'Humanities with Psychology & Informatics, or Commerce with Applied Maths',
      tryTask: {
        title: 'Fix a Confusing School Canteen Order Card',
        durationMinutes: 20,
        scenario:
          'Students at a busy school canteen keep ordering the wrong snack size or missing the pickup counter during the 15-minute break.',
        instructions: [
          'Ask 2 family members or friends what annoys them most when ordering food quickly.',
          'List 3 things a student needs to see in the first 3 seconds on a canteen order screen.',
          'Write a clean 4-line layout showing the exact order of buttons and labels.',
        ],
        deliverablePrompt: 'Write your 3 key findings and your 4-line simplified screen layout.',
        reflectionPrompt: 'Did interviewing people and simplifying steps feel energizing or tiring?',
      },
    },
    {
      id: 'brand-communications-strategist',
      title: 'Brand & Communications Strategist',
      tagline: 'Shapes clear stories, campaigns, and visual ideas so people trust and remember a product.',
      fitLabel: 'Strong Match',
      whyItFits:
        'Uses her love for English, visual storytelling, and explaining ideas simply to friends.',
      recommendedStream: 'Humanities or Commerce with English & Media / Economics',
      tryTask: {
        title: 'Write a 3-Part Launch Note for a Recycled Notebook',
        durationMinutes: 20,
        scenario:
          'A local student club wants Class 9 and 10 students to switch to notebooks made from recycled paper, priced ₹10 higher than regular ones.',
        instructions: [
          'Pick one clear reason a student would genuinely care (beyond "save trees").',
          'Write a 1-line hook for a school noticeboard poster.',
          'Write 2 short points addressing why the extra ₹10 is worth it.',
        ],
        deliverablePrompt: 'Write your hook, core reason, and 2 persuasive points.',
        reflectionPrompt: 'How did it feel to persuade someone in just a few short lines?',
      },
    },
    {
      id: 'behavioural-economics-analyst',
      title: 'Behavioural Economics Analyst',
      tagline: 'Blends psychology and everyday numbers to understand how people spend, save, and choose.',
      fitLabel: 'Explore Match',
      whyItFits:
        'Combines Social Science and everyday percentages to explain real human habits rather than abstract equations.',
      recommendedStream: 'Commerce or Humanities with Economics & Applied Mathematics',
      tryTask: {
        title: 'Design a Library Book Return Nudge',
        durationMinutes: 15,
        scenario:
          'Half the students forget to return borrowed library books on time, even though there is a ₹5 daily fine.',
        instructions: [
          'Guess 2 honest reasons students ignore the ₹5 fine.',
          'Invent 1 friendly non-punishment nudge (like a reminder habit or peer shelf) to increase on-time returns.',
          'Describe how you would count whether it worked over two weeks.',
        ],
        deliverablePrompt: 'Share your 2 reasons, your nudge idea, and your simple measurement check.',
        reflectionPrompt: 'Did mixing psychology with simple tracking feel interesting?',
      },
    },
  ],
  matchesShift: null,
  taskAttempts: {
    'ux-product-researcher': {
      matchId: 'ux-product-researcher',
      careerTitle: 'UX & Product Researcher',
      submissionText:
        'Asked my cousin and mother: both hate scrolling long menus when in a rush. Top 3 items needed: 1) Ready-in-5-mins filter, 2) Big Veg/Price label, 3) Clear Counter #2 pickup confirmation box at the top.',
      enjoymentRating: 5,
      difficultyRating: 2,
      reflectionNote: 'Really enjoyed figuring out why people get stuck and making the steps cleaner.',
      submittedAt: 'Demo sample saved',
    },
  },
  myPath: {
    primaryStream: {
      streamName: 'Humanities with Economics & Psychology',
      subjects: ['English Core', 'Psychology', 'Economics', 'Fine Arts / Design or Informatics', 'Applied Mathematics (optional)'],
      whyItWorks:
        'Supports UX Research, Communications, and Behavioural Economics without forcing heavy Physics or Chemistry if your interests lie in people, writing, and systems.',
      watchOutFor:
        'Some quantitative economics or design programs value comfort with basic statistics—keeping Applied Mathematics or Informatics keeps more doors open.',
      keepsOpen: ['UX & Product Research', 'Design & Visual Communication', 'Economics & Public Policy', 'Media & Brand Strategy'],
    },
    alternativeStreams: [
      {
        streamName: 'Commerce with Applied Mathematics',
        subjects: ['English Core', 'Accountancy', 'Business Studies', 'Economics', 'Applied Mathematics'],
        whyItWorks:
          'Strong choice if your family prefers a traditional structured stream while still preparing you well for brand strategy, product management, and behavioural economics.',
        watchOutFor:
          'Accountancy involves methodical ledger practice—try a 20-minute sample worksheet before deciding if you enjoy it.',
        keepsOpen: ['Brand Strategy', 'Product Management', 'Behavioural Economics', 'Business & Marketing'],
      },
      {
        streamName: 'Science (PCM) with Computer Science / Design Elective',
        subjects: ['English Core', 'Physics', 'Chemistry', 'Mathematics', 'Computer Science or Painting'],
        whyItWorks:
          'Keeps technical engineering and human-computer interaction degrees open if you are willing to commit steady time to Physics and Mathematics.',
        watchOutFor:
          'Heavy weekly problem-solving load can squeeze out time for creative exploration if your energy drops in Physics.',
        keepsOpen: ['Human-Computer Interaction', 'Product Design', 'Software Engineering', 'Management'],
      },
    ],
    roadmapMilestones: [
      {
        phase: 'Class 11 Foundation',
        focusTitle: 'Pick subjects that protect curiosity and build observational habits',
        keyActions: [
          'Compare Class 11 syllabi for Psychology, Economics, and Applied Maths with your school counsellor.',
          'Keep a tiny notebook of 10 confusing apps, forms, or signs you notice each month and sketch cleaner versions.',
        ],
        skillToBuild: 'User observation & structured writing',
      },
      {
        phase: 'Class 12 Direction',
        focusTitle: 'Turn small explorations into 2 concrete mini-projects',
        keyActions: [
          'Interview 5 classmates about a school workflow (timetable, library, bus) and document how to simplify it.',
          'Shortlist broad undergraduate pathways across design, liberal arts, psychology, and management.',
        ],
        skillToBuild: 'Qualitative interviewing & synthesis',
      },
      {
        phase: 'After Class 12',
        focusTitle: 'Choose an undergraduate track matching your tested strengths',
        keyActions: [
          'Apply to a balanced mix of design, psychology/humanities, or interdisciplinary product programs based on your Class 11-12 enjoyment.',
          'Use your mini-project notes as honest proof of genuine interest.',
        ],
        skillToBuild: 'Portfolio storytelling & independent research',
      },
    ],
    backupPath: {
      title: 'Commerce + Economics Pivot',
      streamChoice: 'Commerce with Economics & Informatics Practices',
      whySafe:
        'If UX or Design feels uncertain later, this combination transitions smoothly into business analytics, marketing, media management, and economics degrees.',
      transitionTip:
        'Keep reading everyday business/product stories and build comfort with spreadsheets during Class 11.',
    },
  },
  thisWeek: {
    weekTheme: 'Test streams & observe everyday design',
    actions: [
      {
        id: 'ananya-w1',
        title: 'Skim 1 chapter of Class 11 Psychology',
        description: 'Read the opening unit on what psychology studies and note 2 ideas that surprised you.',
        estimatedMinutes: 25,
        linkedCareer: 'UX & Product Researcher',
        status: 'completed',
      },
      {
        id: 'ananya-w2',
        title: 'Finish the Brand Launch Note task in Try',
        description: 'Write the 3-part recycled notebook pitch and rate how much you enjoyed persuasive writing.',
        estimatedMinutes: 20,
        linkedCareer: 'Brand & Communications Strategist',
        status: 'pending',
      },
      {
        id: 'ananya-w3',
        title: 'Talk to one senior about Humanities vs Commerce',
        description: 'Ask a Class 11 or 12 student what weekly homework actually feels like in Economics and Applied Maths.',
        estimatedMinutes: 15,
        linkedCareer: 'Stream Clarity',
        status: 'pending',
      },
    ],
    pendingRevision: null,
  },
};
