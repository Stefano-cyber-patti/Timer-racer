// Running and Sports World Records Database
// Data includes world records, average times, and categories

export interface SportRecord {
  id: string;
  sport: string;
  event: string;
  distance?: string;
  worldRecordMen: {
    time: string;
    timeMs: number;
    athlete: string;
    country: string;
    year: number;
  };
  worldRecordWomen: {
    time: string;
    timeMs: number;
    athlete: string;
    country: string;
    year: number;
  };
  averageAmateur: {
    men: { time: string; timeMs: number };
    women: { time: string; timeMs: number };
  };
  averageByAge: {
    '18-29': { men: string; women: string };
    '30-39': { men: string; women: string };
    '40-49': { men: string; women: string };
    '50-59': { men: string; women: string };
    '60+': { men: string; women: string };
  };
  tips: string[];
  icon: string;
}

export const runningRecords: SportRecord[] = [
  {
    id: 'sprint-100m',
    sport: 'Running',
    event: '100 Meters Sprint',
    distance: '100m',
    worldRecordMen: {
      time: '9.58',
      timeMs: 9580,
      athlete: 'Usain Bolt',
      country: 'Jamaica',
      year: 2009
    },
    worldRecordWomen: {
      time: '10.49',
      timeMs: 10490,
      athlete: 'Florence Griffith-Joyner',
      country: 'USA',
      year: 1988
    },
    averageAmateur: {
      men: { time: '12.5-14.0', timeMs: 13000 },
      women: { time: '14.0-16.0', timeMs: 15000 }
    },
    averageByAge: {
      '18-29': { men: '12.0-13.5', women: '13.5-15.0' },
      '30-39': { men: '12.5-14.0', women: '14.0-15.5' },
      '40-49': { men: '13.0-14.5', women: '14.5-16.0' },
      '50-59': { men: '14.0-16.0', women: '16.0-18.0' },
      '60+': { men: '15.0-18.0', women: '17.0-20.0' }
    },
    tips: [
      'Focus on explosive start',
      'Keep your head down for first 30m',
      'Drive your arms straight forward',
      'Stay relaxed in shoulders'
    ],
    icon: 'flash'
  },
  {
    id: 'sprint-200m',
    sport: 'Running',
    event: '200 Meters Sprint',
    distance: '200m',
    worldRecordMen: {
      time: '19.19',
      timeMs: 19190,
      athlete: 'Usain Bolt',
      country: 'Jamaica',
      year: 2009
    },
    worldRecordWomen: {
      time: '21.34',
      timeMs: 21340,
      athlete: 'Florence Griffith-Joyner',
      country: 'USA',
      year: 1988
    },
    averageAmateur: {
      men: { time: '26-30', timeMs: 28000 },
      women: { time: '30-35', timeMs: 32000 }
    },
    averageByAge: {
      '18-29': { men: '24-28', women: '28-32' },
      '30-39': { men: '26-30', women: '30-34' },
      '40-49': { men: '28-33', women: '32-37' },
      '50-59': { men: '32-38', women: '36-42' },
      '60+': { men: '36-45', women: '40-50' }
    },
    tips: [
      'Run the curve efficiently',
      'Accelerate through the bend',
      'Maintain speed on the straight',
      'Lean slightly into the curve'
    ],
    icon: 'flash'
  },
  {
    id: 'sprint-400m',
    sport: 'Running',
    event: '400 Meters',
    distance: '400m',
    worldRecordMen: {
      time: '43.03',
      timeMs: 43030,
      athlete: 'Wayde van Niekerk',
      country: 'South Africa',
      year: 2016
    },
    worldRecordWomen: {
      time: '47.60',
      timeMs: 47600,
      athlete: 'Marita Koch',
      country: 'East Germany',
      year: 1985
    },
    averageAmateur: {
      men: { time: '60-75', timeMs: 67000 },
      women: { time: '70-90', timeMs: 80000 }
    },
    averageByAge: {
      '18-29': { men: '55-65', women: '65-75' },
      '30-39': { men: '60-72', women: '70-82' },
      '40-49': { men: '65-80', women: '75-90' },
      '50-59': { men: '72-90', women: '82-100' },
      '60+': { men: '80-110', women: '90-120' }
    },
    tips: [
      'Start strong but not too fast',
      'Maintain form when tired',
      'Negative split if possible',
      'Focus on arm drive in final 100m'
    ],
    icon: 'speedometer'
  },
  {
    id: 'middle-800m',
    sport: 'Running',
    event: '800 Meters',
    distance: '800m',
    worldRecordMen: {
      time: '1:40.91',
      timeMs: 100910,
      athlete: 'David Rudisha',
      country: 'Kenya',
      year: 2012
    },
    worldRecordWomen: {
      time: '1:53.28',
      timeMs: 113280,
      athlete: 'Jarmila Kratochvílová',
      country: 'Czechoslovakia',
      year: 1983
    },
    averageAmateur: {
      men: { time: '2:30-3:30', timeMs: 180000 },
      women: { time: '3:00-4:00', timeMs: 210000 }
    },
    averageByAge: {
      '18-29': { men: '2:20-3:00', women: '2:50-3:30' },
      '30-39': { men: '2:30-3:15', women: '3:00-3:45' },
      '40-49': { men: '2:45-3:30', women: '3:15-4:00' },
      '50-59': { men: '3:00-4:00', women: '3:30-4:30' },
      '60+': { men: '3:30-5:00', women: '4:00-5:30' }
    },
    tips: [
      'Find your pace early',
      'Stay relaxed first lap',
      'Kick hard final 200m',
      'Practice race tactics'
    ],
    icon: 'timer'
  },
  {
    id: 'middle-1500m',
    sport: 'Running',
    event: '1500 Meters / Mile',
    distance: '1500m',
    worldRecordMen: {
      time: '3:26.00',
      timeMs: 206000,
      athlete: 'Hicham El Guerrouj',
      country: 'Morocco',
      year: 1998
    },
    worldRecordWomen: {
      time: '3:49.11',
      timeMs: 229110,
      athlete: 'Faith Kipyegon',
      country: 'Kenya',
      year: 2023
    },
    averageAmateur: {
      men: { time: '5:30-7:00', timeMs: 375000 },
      women: { time: '6:30-8:00', timeMs: 435000 }
    },
    averageByAge: {
      '18-29': { men: '5:00-6:00', women: '6:00-7:00' },
      '30-39': { men: '5:30-6:30', women: '6:30-7:30' },
      '40-49': { men: '6:00-7:15', women: '7:00-8:15' },
      '50-59': { men: '6:30-8:00', women: '7:30-9:00' },
      '60+': { men: '7:30-10:00', women: '8:30-11:00' }
    },
    tips: [
      'Even pacing is key',
      'Stay with the pack',
      'Save energy for final lap',
      'Practice surges'
    ],
    icon: 'timer'
  },
  {
    id: 'long-5k',
    sport: 'Running',
    event: '5 Kilometers',
    distance: '5km',
    worldRecordMen: {
      time: '12:35.36',
      timeMs: 755360,
      athlete: 'Joshua Cheptegei',
      country: 'Uganda',
      year: 2020
    },
    worldRecordWomen: {
      time: '14:00.21',
      timeMs: 840210,
      athlete: 'Beatrice Chebet',
      country: 'Kenya',
      year: 2024
    },
    averageAmateur: {
      men: { time: '25:00-35:00', timeMs: 1800000 },
      women: { time: '30:00-40:00', timeMs: 2100000 }
    },
    averageByAge: {
      '18-29': { men: '22:00-28:00', women: '26:00-32:00' },
      '30-39': { men: '24:00-30:00', women: '28:00-35:00' },
      '40-49': { men: '26:00-34:00', women: '30:00-38:00' },
      '50-59': { men: '28:00-38:00', women: '33:00-42:00' },
      '60+': { men: '32:00-45:00', women: '38:00-50:00' }
    },
    tips: [
      'Start conservatively',
      'Find a comfortable rhythm',
      'Break it into 1k segments',
      'Negative split strategy'
    ],
    icon: 'walk'
  },
  {
    id: 'long-10k',
    sport: 'Running',
    event: '10 Kilometers',
    distance: '10km',
    worldRecordMen: {
      time: '26:11.00',
      timeMs: 1571000,
      athlete: 'Joshua Cheptegei',
      country: 'Uganda',
      year: 2020
    },
    worldRecordWomen: {
      time: '28:54.14',
      timeMs: 1734140,
      athlete: 'Beatrice Chebet',
      country: 'Kenya',
      year: 2024
    },
    averageAmateur: {
      men: { time: '50:00-70:00', timeMs: 3600000 },
      women: { time: '60:00-80:00', timeMs: 4200000 }
    },
    averageByAge: {
      '18-29': { men: '45:00-55:00', women: '52:00-62:00' },
      '30-39': { men: '48:00-60:00', women: '55:00-68:00' },
      '40-49': { men: '52:00-68:00', women: '60:00-75:00' },
      '50-59': { men: '58:00-75:00', women: '65:00-82:00' },
      '60+': { men: '65:00-90:00', women: '75:00-100:00' }
    },
    tips: [
      'Hydrate before the race',
      'Maintain steady pace',
      'Use mile markers mentally',
      'Save something for last 2k'
    ],
    icon: 'walk'
  },
  {
    id: 'long-halfmarathon',
    sport: 'Running',
    event: 'Half Marathon',
    distance: '21.0975km',
    worldRecordMen: {
      time: '57:30',
      timeMs: 3450000,
      athlete: 'Jacob Kiplimo',
      country: 'Uganda',
      year: 2021
    },
    worldRecordWomen: {
      time: '1:02:52',
      timeMs: 3772000,
      athlete: 'Letesenbet Gidey',
      country: 'Ethiopia',
      year: 2021
    },
    averageAmateur: {
      men: { time: '1:50:00-2:20:00', timeMs: 7200000 },
      women: { time: '2:05:00-2:35:00', timeMs: 8100000 }
    },
    averageByAge: {
      '18-29': { men: '1:40:00-2:00:00', women: '1:55:00-2:15:00' },
      '30-39': { men: '1:45:00-2:10:00', women: '2:00:00-2:25:00' },
      '40-49': { men: '1:55:00-2:25:00', women: '2:10:00-2:40:00' },
      '50-59': { men: '2:05:00-2:40:00', women: '2:20:00-2:55:00' },
      '60+': { men: '2:20:00-3:10:00', women: '2:40:00-3:30:00' }
    },
    tips: [
      'Train properly for distance',
      'Fuel during the race',
      'Start slower than goal pace',
      'Mental strength is crucial'
    ],
    icon: 'fitness'
  },
  {
    id: 'long-marathon',
    sport: 'Running',
    event: 'Marathon',
    distance: '42.195km',
    worldRecordMen: {
      time: '2:00:35',
      timeMs: 7235000,
      athlete: 'Kelvin Kiptum',
      country: 'Kenya',
      year: 2023
    },
    worldRecordWomen: {
      time: '2:11:53',
      timeMs: 7913000,
      athlete: 'Tigist Assefa',
      country: 'Ethiopia',
      year: 2023
    },
    averageAmateur: {
      men: { time: '4:00:00-5:00:00', timeMs: 16200000 },
      women: { time: '4:30:00-5:30:00', timeMs: 18000000 }
    },
    averageByAge: {
      '18-29': { men: '3:45:00-4:30:00', women: '4:10:00-5:00:00' },
      '30-39': { men: '3:50:00-4:40:00', women: '4:20:00-5:15:00' },
      '40-49': { men: '4:00:00-5:00:00', women: '4:35:00-5:35:00' },
      '50-59': { men: '4:20:00-5:30:00', women: '4:55:00-6:00:00' },
      '60+': { men: '4:45:00-6:30:00', women: '5:30:00-7:00:00' }
    },
    tips: [
      'Respect the distance',
      'Nutrition plan is essential',
      'Taper before race day',
      'Run your own race'
    ],
    icon: 'medal'
  }
];

// Fitness exercise recommended times
export interface FitnessExercise {
  id: string;
  name: string;
  nameIt: string;
  category: string;
  recommendedTime: {
    beginner: { duration: string; sets: number; rest: string };
    intermediate: { duration: string; sets: number; rest: string };
    advanced: { duration: string; sets: number; rest: string };
  };
  caloriesPerMinute: number; // Average
  tips: string[];
  tipsIt: string[];
  icon: string;
}

export const fitnessExercises: FitnessExercise[] = [
  {
    id: 'plank',
    name: 'Plank',
    nameIt: 'Plank',
    category: 'Core',
    recommendedTime: {
      beginner: { duration: '20-30s', sets: 3, rest: '60s' },
      intermediate: { duration: '45-60s', sets: 4, rest: '45s' },
      advanced: { duration: '90-120s', sets: 5, rest: '30s' }
    },
    caloriesPerMinute: 4,
    tips: ['Keep your body straight', 'Engage your core', 'Don\'t hold your breath'],
    tipsIt: ['Mantieni il corpo dritto', 'Contrai gli addominali', 'Non trattenere il respiro'],
    icon: 'body'
  },
  {
    id: 'wall-sit',
    name: 'Wall Sit',
    nameIt: 'Sedia a Muro',
    category: 'Legs',
    recommendedTime: {
      beginner: { duration: '15-30s', sets: 3, rest: '60s' },
      intermediate: { duration: '45-60s', sets: 4, rest: '45s' },
      advanced: { duration: '90-120s', sets: 5, rest: '30s' }
    },
    caloriesPerMinute: 5,
    tips: ['90 degree knee angle', 'Back flat against wall', 'Weight in heels'],
    tipsIt: ['Angolo ginocchio 90 gradi', 'Schiena piatta al muro', 'Peso sui talloni'],
    icon: 'accessibility'
  },
  {
    id: 'jumping-jacks',
    name: 'Jumping Jacks',
    nameIt: 'Saltelli',
    category: 'Cardio',
    recommendedTime: {
      beginner: { duration: '30s', sets: 3, rest: '30s' },
      intermediate: { duration: '45s', sets: 4, rest: '20s' },
      advanced: { duration: '60s', sets: 5, rest: '15s' }
    },
    caloriesPerMinute: 10,
    tips: ['Land softly', 'Keep arms extended', 'Maintain rhythm'],
    tipsIt: ['Atterra morbido', 'Braccia estese', 'Mantieni il ritmo'],
    icon: 'fitness'
  },
  {
    id: 'burpees',
    name: 'Burpees',
    nameIt: 'Burpees',
    category: 'Full Body',
    recommendedTime: {
      beginner: { duration: '20s', sets: 3, rest: '60s' },
      intermediate: { duration: '30s', sets: 4, rest: '45s' },
      advanced: { duration: '45s', sets: 5, rest: '30s' }
    },
    caloriesPerMinute: 12,
    tips: ['Full range of motion', 'Jump explosively', 'Chest to floor'],
    tipsIt: ['Movimento completo', 'Salta esplosivo', 'Petto a terra'],
    icon: 'flash'
  },
  {
    id: 'mountain-climbers',
    name: 'Mountain Climbers',
    nameIt: 'Scalatori',
    category: 'Cardio',
    recommendedTime: {
      beginner: { duration: '20s', sets: 3, rest: '45s' },
      intermediate: { duration: '30s', sets: 4, rest: '30s' },
      advanced: { duration: '45s', sets: 5, rest: '20s' }
    },
    caloriesPerMinute: 11,
    tips: ['Keep hips low', 'Drive knees forward', 'Maintain plank position'],
    tipsIt: ['Fianchi bassi', 'Spingi ginocchia avanti', 'Mantieni posizione plank'],
    icon: 'trending-up'
  },
  {
    id: 'high-knees',
    name: 'High Knees',
    nameIt: 'Ginocchia Alte',
    category: 'Cardio',
    recommendedTime: {
      beginner: { duration: '20s', sets: 3, rest: '40s' },
      intermediate: { duration: '30s', sets: 4, rest: '30s' },
      advanced: { duration: '45s', sets: 5, rest: '20s' }
    },
    caloriesPerMinute: 9,
    tips: ['Knees to hip height', 'Pump your arms', 'Stay on toes'],
    tipsIt: ['Ginocchia all\'altezza fianchi', 'Pompa le braccia', 'Stai sulle punte'],
    icon: 'walk'
  },
  {
    id: 'squat-hold',
    name: 'Squat Hold',
    nameIt: 'Squat Statico',
    category: 'Legs',
    recommendedTime: {
      beginner: { duration: '20s', sets: 3, rest: '45s' },
      intermediate: { duration: '40s', sets: 4, rest: '30s' },
      advanced: { duration: '60s', sets: 5, rest: '20s' }
    },
    caloriesPerMinute: 6,
    tips: ['Thighs parallel to floor', 'Weight in heels', 'Chest up'],
    tipsIt: ['Cosce parallele al pavimento', 'Peso sui talloni', 'Petto in alto'],
    icon: 'fitness'
  },
  {
    id: 'dead-hang',
    name: 'Dead Hang',
    nameIt: 'Sospensione',
    category: 'Upper Body',
    recommendedTime: {
      beginner: { duration: '10-20s', sets: 3, rest: '60s' },
      intermediate: { duration: '30-45s', sets: 4, rest: '45s' },
      advanced: { duration: '60-90s', sets: 5, rest: '30s' }
    },
    caloriesPerMinute: 3,
    tips: ['Relax shoulders down', 'Grip firm', 'Breathe normally'],
    tipsIt: ['Rilassa spalle', 'Presa salda', 'Respira normalmente'],
    icon: 'hand-left'
  },
  {
    id: 'side-plank',
    name: 'Side Plank',
    nameIt: 'Plank Laterale',
    category: 'Core',
    recommendedTime: {
      beginner: { duration: '15s each', sets: 3, rest: '45s' },
      intermediate: { duration: '30s each', sets: 4, rest: '30s' },
      advanced: { duration: '60s each', sets: 5, rest: '20s' }
    },
    caloriesPerMinute: 5,
    tips: ['Stack feet or stagger', 'Hips elevated', 'Look forward'],
    tipsIt: ['Piedi sovrapposti', 'Fianchi elevati', 'Guarda avanti'],
    icon: 'body'
  },
  {
    id: 'sprint-intervals',
    name: 'Sprint Intervals',
    nameIt: 'Scatti Intervallati',
    category: 'Cardio',
    recommendedTime: {
      beginner: { duration: '15s sprint / 45s walk', sets: 6, rest: '120s' },
      intermediate: { duration: '20s sprint / 40s jog', sets: 8, rest: '90s' },
      advanced: { duration: '30s sprint / 30s jog', sets: 10, rest: '60s' }
    },
    caloriesPerMinute: 15,
    tips: ['All-out effort on sprint', 'Active recovery', 'Warm up properly'],
    tipsIt: ['Massimo sforzo nello sprint', 'Recupero attivo', 'Riscaldati bene'],
    icon: 'flash'
  }
];

// Motivational quotes for timer
export const motivationalQuotes = {
  en: [
    "Pain is temporary, pride is forever!",
    "You're stronger than you think!",
    "Every second counts!",
    "Push through, you've got this!",
    "Champions train when others rest!",
    "The only bad workout is the one you didn't do!",
    "Sweat is fat crying!",
    "Your body can do it, convince your mind!",
    "No pain, no gain!",
    "Be stronger than your excuses!",
    "Dream big, train hard!",
    "The clock is ticking, make it count!",
    "You didn't come this far to only come this far!",
    "Success starts with self-discipline!",
    "One more rep, one more step!"
  ],
  it: [
    "Il dolore è temporaneo, l'orgoglio è per sempre!",
    "Sei più forte di quanto pensi!",
    "Ogni secondo conta!",
    "Continua, ce la puoi fare!",
    "I campioni si allenano quando gli altri riposano!",
    "L'unico allenamento sbagliato è quello non fatto!",
    "Il sudore è grasso che piange!",
    "Il tuo corpo può farcela, convinci la mente!",
    "Niente dolore, niente guadagno!",
    "Sii più forte delle tue scuse!",
    "Sogna in grande, allenati duro!",
    "Il tempo scorre, fallo contare!",
    "Non sei arrivato fin qui per fermarti qui!",
    "Il successo inizia con l'autodisciplina!",
    "Ancora uno, ancora un passo!"
  ]
};

// Calorie burn rates by activity (calories per minute)
export const calorieRates: { [key: string]: { light: number; moderate: number; intense: number } } = {
  running: { light: 8, moderate: 12, intense: 16 },
  cycling: { light: 5, moderate: 8, intense: 12 },
  swimming: { light: 6, moderate: 10, intense: 14 },
  hiit: { light: 8, moderate: 12, intense: 15 },
  yoga: { light: 2, moderate: 4, intense: 6 },
  walking: { light: 3, moderate: 5, intense: 7 },
  strength: { light: 4, moderate: 6, intense: 8 },
  boxing: { light: 7, moderate: 10, intense: 13 },
  rowing: { light: 5, moderate: 9, intense: 12 },
  jumping_rope: { light: 10, moderate: 13, intense: 16 }
};
