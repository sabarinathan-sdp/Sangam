/**
 * Mock fixtures shaped to the agreed Postgres schema (incidents + tickets).
 * Field names match the proposed columns exactly so swapping to the real API
 * is a fetch change, not a shape change.
 */
export const MOCK_INCIDENTS = [
  {
    id: 'inc-001', category: 'water_supply', ward_id: 'W-North', ward_name: 'North Zone',
    centroid: [76.9498, 11.0463], ticket_count: 14, distinct_reporters: 14,
    hazard_flags: ['road_collapse'], is_linear: true, span_m: 1225, cluster_confidence: 0.91,
    score_total: 10.8, weights_version: '2026-08-01',
    score_components: { reach: 2.19, hazard: 4.0, reopens: 1.2, vulnerability: 1.0, age: 2.41 },
    first_seen: '2026-07-21T06:12:00Z', last_seen: '2026-08-02T18:40:00Z',
    tickets: [
      { id: 't-1001', source_ref: 'CBE/2026/44121', text: 'water pipe leaking on trunk road, low pressure in houses', lang: 'en', landmark_text: 'trunk road near clock tower', geo_confidence: 0.88, point: [76.9498, 11.0455] },
      { id: 't-1002', source_ref: 'CBE/2026/44139', text: 'thanni pipe udanju road la thanni ottudhu', lang: 'thanglish', landmark_text: 'clock tower junction', geo_confidence: 0.74, point: [76.9506, 11.0459] },
      { id: 't-1003', source_ref: 'CBE/2026/44202', text: 'குழாய் உடைந்து சாலை சேதம்', lang: 'ta', landmark_text: 'கடிகார கோபுரம்', geo_confidence: 0.69, point: [76.9515, 11.0462] },
      { id: 't-1004', source_ref: 'CBE/2026/44255', text: 'road is sinking where the pipe burst last week', lang: 'en', landmark_text: 'opposite new bakery', geo_confidence: 0.41, point: [76.9530, 11.0466] },
    ],
  },
  {
    id: 'inc-002', category: 'sewage', ward_id: 'W-North', ward_name: 'North Zone',
    centroid: [76.9721, 11.0620], ticket_count: 8, distinct_reporters: 8,
    hazard_flags: ['sewage_contact'], is_linear: false, span_m: 42, cluster_confidence: 0.95,
    score_total: 10.5, weights_version: '2026-08-01',
    score_components: { reach: 1.86, hazard: 4.0, reopens: 0, vulnerability: 2.2, age: 2.44 },
    first_seen: '2026-07-24T09:02:00Z', last_seen: '2026-08-01T11:15:00Z',
    tickets: [
      { id: 't-2001', source_ref: 'CBE/2026/44310', text: 'sewage overflowing near government school gate, children walking through it', lang: 'en', landmark_text: 'government school gate', geo_confidence: 0.93, point: [76.9721, 11.0620] },
      { id: 't-2002', source_ref: 'CBE/2026/44318', text: 'school pakkathula kazhivu neer vandhu nikkuthu', lang: 'thanglish', landmark_text: 'school', geo_confidence: 0.66, point: [76.9723, 11.0621] },
    ],
  },
  {
    id: 'inc-003', category: 'streetlight', ward_id: 'W-North', ward_name: 'North Zone',
    centroid: [76.9580, 11.0550], ticket_count: 2, distinct_reporters: 2,
    hazard_flags: ['open_manhole', 'no_light'], is_linear: false, span_m: 8, cluster_confidence: 0.88,
    score_total: 12.7, weights_version: '2026-08-01',
    score_components: { reach: 0.69, hazard: 5.0, reopens: 2.4, vulnerability: 1.8, age: 2.81 },
    first_seen: '2026-07-18T20:41:00Z', last_seen: '2026-07-30T21:03:00Z',
    tickets: [
      { id: 't-3001', source_ref: 'CBE/2026/43998', text: 'open manhole with no cover near bus stand, very dangerous at night no light', lang: 'en', landmark_text: 'bus stand', geo_confidence: 0.90, point: [76.9580, 11.0550] },
    ],
  },
  {
    id: 'inc-004', category: 'solid_waste', ward_id: 'W-South', ward_name: 'South Zone',
    centroid: [76.9900, 10.9600], ticket_count: 1, distinct_reporters: 1,
    hazard_flags: [], is_linear: false, span_m: 0, cluster_confidence: 0.52,
    score_total: 0.2, weights_version: '2026-08-01',
    score_components: { reach: 0.18, hazard: 0, reopens: 0, vulnerability: 0, age: 0.02 },
    first_seen: '2026-08-05T08:00:00Z', last_seen: '2026-08-05T08:00:00Z',
    tickets: [
      { id: 't-4001', source_ref: 'CBE/2026/44501', text: 'garbage not collected for one week kuppai everywhere', lang: 'thanglish', landmark_text: 'market road', geo_confidence: 0.58, point: [76.99, 10.96] },
    ],
  },
];

export const SCORE_TERMS = [
  { key: 'reach', label: 'Reach', help: 'Distinct reporters, normalised by ward baseline' },
  { key: 'hazard', label: 'Hazard', help: 'Highest hazard class present' },
  { key: 'reopens', label: 'Re-reports', help: 'Closed without repair, then reported again' },
  { key: 'vulnerability', label: 'Vulnerability', help: 'Proximity to school, hospital or anganwadi' },
  { key: 'age', label: 'Age', help: 'Days unresolved since first report' },
];
