export const routingScenarios = {
  normal: {
    path: ['sender', 'phone', 'hospital'],
    stationLinked: false,
    critical: false,
    title: 'Route found in two hops.',
    detail: 'The student phone can forward a normal message to the hospital.',
  },
  critical: {
    path: [],
    stationLinked: false,
    critical: true,
    title: 'No route.',
    detail: 'The student phone cannot forward critical messages. The security station has no links.',
  },
  station: {
    path: ['sender', 'station', 'hospital'],
    stationLinked: true,
    critical: true,
    title: 'Route restored in two hops.',
    detail: 'The linked security station can forward the critical message to the hospital.',
  },
};

export const roadCastResults = {
  compare: {
    unit: 'Mean absolute error · vehicles per hour',
    maximum: 300,
    rows: [
      { label: 'Historical average', value: 277.16 },
      { label: 'Gradient boosting', value: 265.35, accent: 'bar-accent' },
    ],
    note: '4.26% lower error across 8,115 test observations in the saved evaluation.',
  },
  severe: {
    unit: 'Predicted tier for 1,908 severe observations',
    maximum: 1908,
    rows: [
      { label: 'Severe', value: 1612, accent: 'bar-accent' },
      { label: 'Heavy', value: 295, accent: 'bar-warm' },
      { label: 'Moderate', value: 1, accent: 'bar-warm' },
    ],
    note: '296 severe observations landed in a lower tier.',
  },
};
