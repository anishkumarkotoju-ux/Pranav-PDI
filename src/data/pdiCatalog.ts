import type { ChecklistItem, KnowledgeArticle, ServiceCentre } from '../types/autopdi.ts';

export interface QuickModuleItemSpec {
  name: string;
  checkGuidance: string;
  defaultRecommendation: string;
  interval?: string;
  estimatedCost?: string;
}

export interface QuickModuleSpec {
  id: 'maintenance' | 'filters' | 'windscreen' | 'accessories' | 'lighting';
  title: string;
  subtitle: string;
  items: QuickModuleItemSpec[];
}

export const QUICK_MODULE_SPECS: Record<QuickModuleSpec['id'], QuickModuleSpec> = {
  maintenance: {
    id: 'maintenance',
    title: 'Vehicle Maintenance',
    subtitle: 'Check vital fluids, battery, tyres, brakes, filters, and drive belts.',
    items: [
      {
        name: 'Engine oil',
        checkGuidance: 'Verify dipstick level between MIN and MAX; oil should be amber/clean without milky foam.',
        defaultRecommendation: 'Replace engine oil & filter every 10,000 km or 12 months.',
        estimatedCost: '₹1,800 - ₹3,800',
      },
      {
        name: 'Coolant',
        checkGuidance: 'Inspect expansion tank cold level and hoses for pink/green crusting or seepage.',
        defaultRecommendation: 'Top up only with OEM-spec premix; flush every 40,000–60,000 km.',
        estimatedCost: '₹800 - ₹1,800',
      },
      {
        name: 'Brake fluid',
        checkGuidance: 'Check DOT 4 reservoir level and fluid clarity; dark fluid indicates moisture absorption.',
        defaultRecommendation: 'Bleed and replace brake fluid every 2 years regardless of mileage.',
        estimatedCost: '₹650 - ₹1,400',
      },
      {
        name: 'Transmission oil',
        checkGuidance: 'Check for pan leaks, smooth gear shifts, and absence of burnt odor.',
        defaultRecommendation: 'Inspect every 20,000 km; service ATF/CVT fluid per OEM schedule.',
        estimatedCost: '₹3,500 - ₹8,500',
      },
      {
        name: 'Battery health',
        checkGuidance: 'Resting voltage should read 12.5V–12.7V (13.8V–14.4V running); terminals free of corrosion.',
        defaultRecommendation: 'Clean terminals, apply dielectric grease, and load-test annually after year 2.',
        estimatedCost: '₹4,200 - ₹7,500',
      },
      {
        name: 'Tyres',
        checkGuidance: 'Verify tread depth > 3mm, even wear across shoulders, and recent DOT date code.',
        defaultRecommendation: 'Rotate tyres and check alignment every 10,000 km; maintain placard PSI.',
        estimatedCost: '₹5,500 - ₹11,500 / tyre',
      },
      {
        name: 'Brake pads',
        checkGuidance: 'Ensure friction pad thickness > 4mm and rotors are free of deep scoring.',
        defaultRecommendation: 'Inspect pad thickness at every service; replace before wear indicator squeals.',
        estimatedCost: '₹2,200 - ₹5,500',
      },
      {
        name: 'Air filter',
        checkGuidance: 'Check pleated media for oil staining, heavy dust buildup, or torn seals.',
        defaultRecommendation: 'Clean/replace every 10,000–15,000 km or sooner in dusty conditions.',
        estimatedCost: '₹450 - ₹1,100',
      },
      {
        name: 'Belts and hoses',
        checkGuidance: 'Inspect serpentine belt ribs for glazing/cracks and radiator hoses for soft bulges.',
        defaultRecommendation: 'Replace cracked drive belts or brittle hoses proactively before failure.',
        estimatedCost: '₹1,200 - ₹3,500',
      },
    ],
  },
  filters: {
    id: 'filters',
    title: 'Vehicle Filters',
    subtitle: 'Track replacement intervals and estimated service costs across all 5 filters.',
    items: [
      {
        name: 'Engine air filter',
        checkGuidance: 'Inspect pleats for dust occlusion; restricted airflow hurts fuel economy.',
        defaultRecommendation: 'Replace every 15,000 km or 12 months (7,500 km in dusty cities).',
        interval: 'Every 15,000 km / 12 months',
        estimatedCost: '₹450 - ₹1,100',
      },
      {
        name: 'Cabin air filter',
        checkGuidance: 'Check behind glovebox for debris, musty odor, or restricted blower output.',
        defaultRecommendation: 'Upgrade to activated carbon filter every 10,000 km.',
        interval: 'Every 10,000 km / 6-12 months',
        estimatedCost: '₹550 - ₹1,300',
      },
      {
        name: 'Oil filter',
        checkGuidance: 'Inspect filter housing seal for oil weeping and verify OEM part fitment.',
        defaultRecommendation: 'Always replace concurrently with every engine oil change.',
        interval: 'Every 10,000 km / 12 months',
        estimatedCost: '₹250 - ₹650',
      },
      {
        name: 'Fuel filter',
        checkGuidance: 'Watch for hesitation under acceleration or contaminated fuel water-trap warning.',
        defaultRecommendation: 'Replace at OEM interval (shorter on diesel engines with water separator).',
        interval: 'Every 20,000 - 40,000 km',
        estimatedCost: '₹850 - ₹2,600',
      },
      {
        name: 'AC filter',
        checkGuidance: 'Verify evaporator intake mesh and secondary HEPA/PM2.5 stage cleanliness.',
        defaultRecommendation: 'Clean/replace with AC disinfection before peak summer season.',
        interval: 'Every 10,000 - 15,000 km',
        estimatedCost: '₹600 - ₹1,400',
      },
    ],
  },
  windscreen: {
    id: 'windscreen',
    title: 'Windscreen Cleaning System',
    subtitle: 'Evaluate wiper sweep clarity, fluid supply, washer pump, and glass integrity.',
    items: [
      {
        name: 'Wiper blades',
        checkGuidance: 'Run wet sweep test; blades must clear silently without chatter or missed arcs.',
        defaultRecommendation: 'Replace wiper blades every 6–12 months or before monsoon season.',
        estimatedCost: '₹500 - ₹1,400',
      },
      {
        name: 'Washer fluid',
        checkGuidance: 'Confirm reservoir is topped up with windshield surfactant mix (never plain hard water).',
        defaultRecommendation: 'Top up washer reservoir with concentrated fluid to prevent mineral clogs.',
        estimatedCost: '₹120 - ₹300',
      },
      {
        name: 'Washer motor',
        checkGuidance: 'Activate front and rear stalk sprays; listen for strong pump engagement without delay.',
        defaultRecommendation: 'Check fuse and pump strainer if spray pressure drops.',
        estimatedCost: '₹750 - ₹1,900',
      },
      {
        name: 'Spray nozzles',
        checkGuidance: 'Verify dual fan-jet nozzles hit the middle third of the windscreen evenly.',
        defaultRecommendation: 'Clear calcified nozzle tips with compressed air or a fine pin if misaligned.',
        estimatedCost: '₹250 - ₹650',
      },
      {
        name: 'Windscreen condition',
        checkGuidance: 'Inspect glass at an oblique angle for stone chips, bullseyes, distortion, or wiper arc scratches.',
        defaultRecommendation: 'Resin-repair small stone chips immediately before thermal stress cracks spread.',
        estimatedCost: '₹1,200 repair / ₹9,500+ glass',
      },
    ],
  },
  accessories: {
    id: 'accessories',
    title: 'Accessories',
    subtitle: 'Verify cabin electronics, safety sensors, and mandatory emergency equipment.',
    items: [
      {
        name: 'Charging ports',
        checkGuidance: 'Test all 12V sockets, USB-A/USB-C ports, and wireless charging pad with a device.',
        defaultRecommendation: 'Verify dedicated accessory fuse if any socket fails to deliver power.',
      },
      {
        name: 'Floor mats',
        checkGuidance: 'Confirm driver mat locks onto floor retention hooks and does not foul pedals.',
        defaultRecommendation: 'Never stack loose aftermarket mats under the accelerator or brake pedal.',
      },
      {
        name: 'Music system',
        checkGuidance: 'Test Bluetooth pairing, Apple CarPlay / Android Auto, touchscreen response, and steering controls.',
        defaultRecommendation: 'Request dealership infotainment firmware check if screen lags or drops audio.',
      },
      {
        name: 'Speakers',
        checkGuidance: 'Adjust balance/fader across all doors and tweeters at moderate volume for rattle or distortion.',
        defaultRecommendation: 'Report door trim buzz or blown speaker cone prior to delivery sign-off.',
      },
      {
        name: 'Reverse camera',
        checkGuidance: 'Engage reverse gear; check image clarity, dynamic guidelines, and lens cleanliness.',
        defaultRecommendation: 'Recalibrate camera guidelines if trajectory lines are skewed.',
      },
      {
        name: 'Parking sensors',
        checkGuidance: 'Walk around front/rear ultrasonic sensors in gear to verify audible and visual zones.',
        defaultRecommendation: 'Ensure sensors sit flush in bumper bezels without overspray.',
      },
      {
        name: 'Toolkit',
        checkGuidance: 'Verify tow hook eye, screwdriver, warning triangle, and first-aid kit are sealed and complete.',
        defaultRecommendation: 'Confirm all OEM accessory items match the delivery checklist.',
      },
      {
        name: 'Spare tyre',
        checkGuidance: 'Check spare wheel size, tread condition, valve stem, and mounting lock bolt.',
        defaultRecommendation: 'Inflate spare tyre to manufacturer pressure (typically 36–60 PSI for space-savers).',
      },
      {
        name: 'Jack and wheel spanner',
        checkGuidance: 'Confirm scissor jack crank, wheel brace, and locking lug adapter fit your wheel nuts.',
        defaultRecommendation: 'Test wheel spanner fitment on one lug nut during PDI.',
      },
    ],
  },
  lighting: {
    id: 'lighting',
    title: 'Lighting System',
    subtitle: 'Inspect exterior beams, signalling lamps, hazard circuits, and cabin illumination.',
    items: [
      {
        name: 'Headlights',
        checkGuidance: 'Check lens clarity (no condensation), DRL uniformity, and auto-headlamp sensor response.',
        defaultRecommendation: 'Document any internal headlamp moisture for warranty replacement.',
      },
      {
        name: 'High beam',
        checkGuidance: 'Verify high beam stalk latch, flash-to-pass, and blue cluster indicator illumination.',
        defaultRecommendation: 'Confirm symmetrical long-range throw against a wall.',
      },
      {
        name: 'Low beam',
        checkGuidance: 'Verify clean horizontal cutoff line and functioning headlamp leveler switch.',
        defaultRecommendation: 'Adjust beam aim if oncoming drivers are dazzled on level ground.',
      },
      {
        name: 'Indicators',
        checkGuidance: 'Test left/right turn signals, mirror repeaters, and consistent flash cadence.',
        defaultRecommendation: 'Rapid blinking indicates a faulty bulb or LED module.',
      },
      {
        name: 'Brake lights',
        checkGuidance: 'Verify left, right, and high-mount HMSL brake lights illuminate cleanly on pedal press.',
        defaultRecommendation: 'Replace faulty stop bulbs or brake pedal switch before driving.',
      },
      {
        name: 'Reverse lights',
        checkGuidance: 'Engage reverse gear and confirm white backup lamp(s) illuminate brightly.',
        defaultRecommendation: 'Inspect reverse switch or lamp socket if unlit.',
      },
      {
        name: 'Fog lamps',
        checkGuidance: 'Test front and rear fog switches (with low beams on) and inspect lower bumper lenses.',
        defaultRecommendation: 'Keep lower lenses clean and free of stone cracks.',
      },
      {
        name: 'Cabin lights',
        checkGuidance: 'Test front map lights, rear dome light, door-ajar trigger, glovebox, and boot lamp.',
        defaultRecommendation: 'Ensure dome switches return smoothly to DOOR position.',
      },
      {
        name: 'Hazard lights',
        checkGuidance: 'Press dashboard hazard triangle button; verify all 4 corners flash with ignition off.',
        defaultRecommendation: 'Critical safety circuit — must work independently of ignition key.',
      },
    ],
  },
};

export const PDI_STEP_CATEGORIES = [
  'Exterior Inspection',
  'Interior Inspection',
  'Engine Bay Inspection',
  'Tyre Inspection',
  'Electrical Inspection',
  'Road Test',
  'Document Verification',
] as const;

export interface SelfPdiScenario {
  id: string;
  label: string;
  queryType: 'photo' | 'sound' | 'component';
  shortTip: string;
  watchOuts: string[];
  promptTemplate: string;
}

export const SELF_PDI_SCENARIOS: SelfPdiScenario[] = [
  {
    id: 'new_car_pdi',
    label: 'New Car Stockyard PDI',
    queryType: 'component',
    shortTip: 'Inspect in bright outdoor daylight before paying registration or signing Form 20/delivery papers.',
    watchOuts: [
      'Odometer should typically read 5–80 km; >100 km may signal a demo/stockyard transfer unit.',
      'Check VIN manufacturing month/year against Form 22—reject >4-month-old stale inventory.',
      'Sight every body panel at a 45° angle in sunlight for mismatched paint orange-peel or overspray.',
      'All 5 tyres (including spare) and all window glass panes should carry matching recent manufacturing dates.',
    ],
    promptTemplate:
      'I am doing my own new-car Pre-Delivery Inspection at the dealership stockyard without a PDI company. Give me the exact DIY checks, dealership tricks to watch for, and questions to ask before releasing payment for this model.',
  },
  {
    id: 'used_car_audit',
    label: 'Used Car Fraud Audit',
    queryType: 'component',
    shortTip: 'Check flood silt lines, odometer-to-wear consistency, apron welding, and service history.',
    watchOuts: [
      'Lift boot carpet & inspect seat rail bolts for rust lines or silt indicating past flood damage.',
      'Compare pedal rubber wear, steering wheel gloss, and tyre DOT date against claimed odometer.',
      'Check front radiator core support & bonnet hinges for broken OEM seam sealer or wrench marks.',
      'Verify authorized service center history and No-Claim Bonus (NCB) / insurance claim records.',
    ],
    promptTemplate:
      'I am buying a used vehicle and doing my own pre-purchase PDI without an inspection agency. Walk me through spotting odometer tampering, flood damage, repainted accident panels, and mechanical wear on this specific model.',
  },
  {
    id: 'ev_hybrid_pdi',
    label: 'EV & Hybrid PDI',
    queryType: 'component',
    shortTip: 'Verify HV cluster zero-warnings, portable charger, CCS2 latch, and thermal coolant levels.',
    watchOuts: [
      'Confirm zero HV battery, motor, or Turtle-mode warning lamps remain lit after Ready mode.',
      'Test AC slow portable charger, CCS2 port locking pin, and verify charging cable seal/warranty.',
      'Check separate inverter/battery coolant reservoirs for leaks or low MIN levels.',
      'Inspect low underbody battery skid plate thoroughly for scrapes or speed-breaker dents.',
    ],
    promptTemplate:
      'I am performing a self-PDI on an Electric / Hybrid vehicle in India. What HV battery, charging port, portable charger, underbody battery tray, and regen braking checks should I verify before delivery?',
  },
  {
    id: 'two_wheeler_pdi',
    label: 'Two-Wheeler PDI',
    queryType: 'component',
    shortTip: 'Check fork oil seals, handlebar straightness, disc rotor, tyre DOT date, and charger/smart key.',
    watchOuts: [
      'Compress front forks hard with front brake held—stanchions must stay dry with zero oil rings.',
      'Sight handlebar symmetry, front fender alignment, and fairing panel gaps for transit drops.',
      'Match chassis/engine stamp on headstock & crankcase with invoice and Form 22.',
      'Confirm both keys/fobs, toolkit, first-aid kit, saree guard, and EV charger (if electric).',
    ],
    promptTemplate:
      'I am doing a self-PDI for a two-wheeler / scooter delivery in India. List the physical checks for fork seals, frame alignment, brakes, battery, tyres, and documents before signing delivery.',
  },
  {
    id: 'paint_repaint',
    label: 'Paint & Panel Gap Photo',
    queryType: 'photo',
    shortTip: 'Upload a close-up of uneven panel gaps, paint texture difference, or rubber beading.',
    watchOuts: [
      'Look for rough "orange peel" texture, dust nibs trapped under clear coat, or tape ridge lines.',
      'Check bolts on doors, bonnet, and boot hinges—chipped paint on bolt heads means panel removal.',
    ],
    promptTemplate:
      'Analyze this body panel / paint / shut-line photo from my self-PDI. Point out possible signs of transit repainting, panel misalignment, or body repair to verify physically in sunlight.',
  },
  {
    id: 'tyre_dot',
    label: 'Tyre DOT & Tread Photo',
    queryType: 'photo',
    shortTip: 'Upload a photo of the 4-digit DOT stamp or tread surface for age & wear analysis.',
    watchOuts: [
      'Read the 4-digit code inside the oval (e.g., 1426 = 14th week of 2026); reject tyres older than 12 months on a new car.',
      'Check if all 4 road tyres + spare are the exact same brand and manufacturing month.',
    ],
    promptTemplate:
      'Examine this tyre sidewall / DOT code / tread photo. Help decode any visible manufacturing week/year or tread wear pattern and tell me what to check across all 5 tyres.',
  },
  {
    id: 'engine_leak',
    label: 'Engine Bay & Leak Photo',
    queryType: 'photo',
    shortTip: 'Upload a clear photo of the engine bay, fluid reservoir, oil cap, or underbody drips.',
    watchOuts: [
      'White/milky foam under the oil filler cap can point to coolant mixing or short-trip condensation.',
      'Fresh oily wetness around valve cover, turbo hoses, or sump bolts requires workshop lift inspection.',
    ],
    promptTemplate:
      'Inspect this engine bay / underbody / fluid reservoir photo from my self-PDI. Identify possible leaks, corrosion, missing clips, or fluid anomalies that require physical verification.',
  },
  {
    id: 'warning_light',
    label: 'Warning Lights Photo',
    queryType: 'photo',
    shortTip: 'Upload a photo of the instrument cluster with ignition ON / engine running.',
    watchOuts: [
      'ABS, Airbag SRS, Check Engine, EPS, and Oil Pressure lamps MUST switch off within 3–5 seconds after cranking.',
      'Never accept delivery if an amber Check Engine or red warning symbol stays lit ("it will reset later" is a red flag).',
    ],
    promptTemplate:
      'Analyze this dashboard instrument cluster photo. Identify any illuminated warning symbols, explain whether they are normal startup checks or critical defects, and advise if I should hold delivery.',
  },
  {
    id: 'sound_roadtest',
    label: 'Road Test & Unusual Sound',
    queryType: 'sound',
    shortTip: 'Describe noises, vibrations, steering pull, clutch chatter, or gearbox jerks felt on test drive.',
    watchOuts: [
      'Let go of the steering wheel briefly on a flat straight road at 40 km/h—vehicle must track straight.',
      'Drive slowly over speed breakers with AC & music OFF to listen for suspension clunks or cabin rattles.',
    ],
    promptTemplate:
      'During my self-PDI road test, I noticed this symptom/sound: [describe sound, speed, braking or gear shift behavior]. Explain possible causes and whether to reject or demand rectification.',
  },
  {
    id: 'dealer_negotiation',
    label: 'Documents & Dealer Negotiation',
    queryType: 'component',
    shortTip: 'Verify Form 22, Zero-Dep Insurance, HSRP, Fastag, and how to negotiate defects before paying.',
    watchOuts: [
      'Never sign the final satisfaction/delivery note until every scratch, missing item, or warning is fixed in writing.',
      'Confirm Zero-Dep + Return-to-Invoice insurance IDV, engine/chassis numbers, and owner name spelling before registration.',
    ],
    promptTemplate:
      'List all mandatory Indian delivery documents to verify (Form 22, RC, Insurance IDV, PUC, HSRP, Fastag, Extended Warranty) and tell me how to negotiate or demand written rectification if defects are found during my PDI.',
  },
];

export const DEFAULT_PDI_CHECKLIST_TEMPLATE: ChecklistItem[] = [
  // 1. Exterior Inspection
  {
    id: 'ext-paint',
    category: 'Exterior Inspection',
    label: 'Body panels & paint finish uniformity (no swirls, overspray, or repainted panels)',
    critical: false,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Stand at a 45° angle in bright daylight along both sides; compare reflection sharpness and metallic flake from door to fender.',
    redFlag:
      'Tape lines inside rubber door beadings, rough orange-peel texture, or paint dust on wheel-arch cladding signals transit repainting.',
  },
  {
    id: 'ext-gaps',
    category: 'Exterior Inspection',
    label: 'Door, bonnet & boot shut lines and flush alignment',
    critical: false,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Slide your finger gap-width from top to bottom along doors, bonnet, and boot; gaps should match left vs right sides.',
    redFlag:
      'Uneven panel gaps or chipped paint on hinge bolts indicates the panel was unbolted or adjusted after an impact.',
  },
  {
    id: 'ext-glass',
    category: 'Exterior Inspection',
    label: 'Windscreen & all window glass dates match vehicle year, free of chips or distortion',
    critical: true,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Check the etched corner logo on windscreen, side windows, and rear glass for matching year/month dots and inspect at eye level.',
    redFlag:
      'One glass pane having a newer or mismatched brand/date code means the original glass broke and was replaced.',
  },
  {
    id: 'ext-doors',
    category: 'Exterior Inspection',
    label: 'All door handles, central locking, tailgate struts & weatherstrip seals',
    critical: false,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Open and close every door gently 2–3 times; test smart-key proximity sensors, child locks, fuel lid, and boot struts.',
    redFlag:
      'Metallic creaks, loose rubber seals, or hard door closing mean misaligned latches.',
  },
  {
    id: 'ext-underbody',
    category: 'Exterior Inspection',
    label: 'Underbody, bumpers, rocker panels & wheel arches free of scrapes, rust, or silt',
    critical: true,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Use your phone flashlight and camera underneath front/rear bumpers, side sills, and exhaust/battery tray.',
    redFlag:
      'Fresh scraping on lower bumper lips, bent jacking points, or thick dried mud in crossmembers signals stockyard grounding or flood exposure.',
  },
  // 2. Interior Inspection
  {
    id: 'int-upholstery',
    category: 'Interior Inspection',
    label: 'Seats, upholstery, headliner, carpets & dashboard trim condition',
    critical: false,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Check seat bolsters, sunroof liner, glovebox latch, and run fingertips across piano-black trim and roof fabric.',
    redFlag:
      'Plastic seat covers left on can hide stains or cuts—remove or lift covers slightly to inspect actual fabric/leatherette.',
  },
  {
    id: 'int-flood-wear',
    category: 'Interior Inspection',
    label: 'Boot carpet, spare wheel well & seat-rail bolts free of dampness, rust, or excessive wear',
    critical: true,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Lift the boot floor mat completely and shine a torch on unpainted seat-rail bolts and pedal rubber grips.',
    redFlag:
      'Rusty seat bolts, musty smell, water marks in spare well, or worn brake pedal rubber on a "low-km" car indicate flood/odometer fraud.',
  },
  {
    id: 'int-seatbelts',
    category: 'Interior Inspection',
    label: 'All seatbelts retract smoothly and lock on sudden tug; ISOFIX anchors accessible',
    critical: true,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Pull every seatbelt all the way out to check for water/mildew lines, test buckle click, and tug sharply to verify inertia lock.',
    redFlag:
      'Frayed webbing, slow retraction, or rust on belt lower anchor plates is a major safety failure.',
  },
  {
    id: 'int-ac',
    category: 'Interior Inspection',
    label: 'AC cooling performance, rear vents, heater, blower speeds & air recirculation',
    critical: false,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Set AC to Lo/Max cool for 3–5 minutes; cycle every blower speed, mode (face/feet/defog), and check rear vents.',
    redFlag:
      'Warm air at idle, loud compressor click/whine, or foul mildew odor requires AC inspection before delivery.',
  },
  {
    id: 'int-infotainment',
    category: 'Interior Inspection',
    label: 'Touchscreen, Android Auto/CarPlay, 360/reverse camera, speakers & steering controls',
    critical: false,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Pair your phone via USB & Bluetooth, engage reverse gear to inspect camera guidelines, and fade audio across all 4 doors.',
    redFlag:
      'Dead pixels, blurry reverse lens, blown door speaker rattle, or unresponsive USB-C charging ports.',
  },
  // 3. Engine Bay Inspection
  {
    id: 'eng-oil',
    category: 'Engine Bay Inspection',
    label: 'Engine oil level, clarity & oil filler cap clean (no sludge, metal sheen, or leaks)',
    critical: true,
    status: 'pass',
    remarks: '',
    howToCheck:
      'With engine off on level ground, wipe and re-dip the dipstick; unscrew the oil filler cap to inspect underneath.',
    redFlag:
      'Milky cream/mayo sludge under the oil cap or dark burnt oil on a supposedly new vehicle.',
  },
  {
    id: 'eng-coolant-brake',
    category: 'Engine Bay Inspection',
    label: 'Coolant, brake fluid, clutch & washer fluid levels between MIN/MAX marks',
    critical: true,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Read translucent reservoir tanks sideways with a phone torch (do NOT open hot radiator/coolant pressure caps).',
    redFlag:
      'Rust-colored coolant, crusty white/pink residue around hose clamps, or brake fluid near MIN.',
  },
  {
    id: 'eng-battery',
    category: 'Engine Bay Inspection',
    label: '12V Battery terminals tight, clean & fuse/relay box cover secured (or EV HV coolant check)',
    critical: false,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Gently wiggle battery terminal clamps by hand, check battery manufacturing date sticker, and confirm fuse box latches.',
    redFlag:
      'White/blue terminal corrosion, loose clamp, or deeply discharged battery needing jump-start at delivery.',
  },
  {
    id: 'eng-belts',
    category: 'Engine Bay Inspection',
    label: 'Drive belts, radiator hoses, wiring looms & under-engine sump free of leaks or rodent bites',
    critical: true,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Inspect serpentine belt ribs, wrapped wiring harnesses, and look below the engine/gearbox casing for wet oil film.',
    redFlag:
      'Chewed tape/insulation from stockyard rats, frayed belt edges, or fresh oil seepage on sump bolts.',
  },
  // 4. Tyre Inspection
  {
    id: 'tyre-tread',
    category: 'Tyre Inspection',
    label: 'All 4 tyres + spare match brand and recent 4-digit DOT manufacturing week/year',
    critical: true,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Find the 4-digit DOT oval (e.g., 1426 = Week 14 of 2026) on every tyre sidewall; verify spare wheel/puncture kit matches.',
    redFlag:
      'Mismatched tyre brands or tyres older than 12 months on a new car, or missing wheel-nut lock key.',
  },
  {
    id: 'tyre-sidewall',
    category: 'Tyre Inspection',
    label: 'Tyre sidewalls free of bulges, dry-rot cracks, or uneven wear; alloy wheels unscratched',
    critical: true,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Inspect outer and inner tyre sidewalls and diamond-cut alloy rims for kerb rash or flat-spotting.',
    redFlag:
      'Sidewall bubble/bulge, dry micro-cracks from long outdoor parking, or scraped alloy rims.',
  },
  {
    id: 'tyre-toolkit',
    category: 'Tyre Inspection',
    label: 'Spare wheel, scissor jack, lug spanner, warning triangle & tow hook present',
    critical: false,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Open boot storage tray; verify jack crank, spanner fits wheel lug nuts, and EV tyre mobility compressor (if applicable).',
    redFlag:
      'Missing tow eye hook, incomplete toolkit, or deflated spare tyre.',
  },
  // 5. Electrical Inspection
  {
    id: 'elec-lights',
    category: 'Electrical Inspection',
    label: 'Headlights (low/high beam), DRLs, fog lamps, indicators, brake & reverse lights',
    critical: true,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Switch on hazards, low/high beam, fog lights, and have someone press brake + reverse while you walk around.',
    redFlag:
      'Condensation fogging inside headlamp/taillamp lenses or dead LED DRL strips.',
  },
  {
    id: 'elec-wipers',
    category: 'Electrical Inspection',
    label: 'Wipers, washer spray jets, horn, sunroof, ORVM folding & all 4 power windows',
    critical: false,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Test one-touch auto up/down anti-pinch on driver window, rear wiper/defogger, sunroof tilt/slide, and mirror fold.',
    redFlag:
      'Grinding window motor noise, misaligned washer jets, or sunroof hesitation/creak.',
  },
  {
    id: 'elec-cluster',
    category: 'Electrical Inspection',
    label: 'Instrument cluster warning lights clear after start & odometer reading verified',
    critical: true,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Turn ignition ON (all lamps light up for self-test), then start engine—ABS, Airbag, Check Engine & EPS must turn OFF.',
    redFlag:
      'Warning lamp staying lit OR missing warning lamp during bulb check, or odometer over 100 km on a brand-new car.',
  },
  // 6. Road Test
  {
    id: 'road-start',
    category: 'Road Test',
    label: 'Cold cranking smoothness, steady idle & no abnormal knocking or smoke',
    critical: true,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Request a cold start before the dealer warms the engine; listen at idle with AC off and then AC switched on.',
    redFlag:
      'Extended cranking, belt chirps, metallic tappet rattle, or blue/white exhaust smoke.',
  },
  {
    id: 'road-gearbox',
    category: 'Road Test',
    label: 'Clutch bite / automatic transmission shifts smooth across all gears & reverse',
    critical: true,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Test crawl in D/R, smooth shifts through 1st–4th, hill-hold engagement, and listen for clutch release bearing noise.',
    redFlag:
      'Jerky/delayed shifts, high clutch bite point, or gear grinding.',
  },
  {
    id: 'road-brakes',
    category: 'Road Test',
    label: 'Braking linearity (no pulling or squeal) & steering wheel centered on straight road',
    critical: true,
    status: 'pass',
    remarks: '',
    howToCheck:
      'On an empty straight road at 40–50 km/h, check steering wheel centering and apply smooth braking.',
    redFlag:
      'Car drifts left/right, steering wheel sits crooked, brake pedal pulses/vibrates, or sharp metallic squeal.',
  },
  {
    id: 'road-suspension',
    category: 'Road Test',
    label: 'Suspension composure over speed bumps (no clunks, creaks, or cabin rattles)',
    critical: false,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Turn infotainment audio completely off and drive gently over speed breakers and mild rough patches.',
    redFlag:
      'Heavy thudding from front struts, dashboard buzz, or boot lid rattle.',
  },
  // 7. Document Verification
  {
    id: 'doc-vin',
    category: 'Document Verification',
    label: '17–21 char VIN / Chassis & Engine number match Form 22, Invoice, RC & Insurance',
    critical: true,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Use the VIN Decoder below to verify manufacturing month/year and physically match every character on the car frame vs Form 22.',
    redFlag:
      'Any 1-digit mismatch between chassis plate and invoice/insurance, or dealer refusing to share VIN/Form 22 before full payment.',
  },
  {
    id: 'doc-keys-manual',
    category: 'Document Verification',
    label: 'Both smart keys, owner manual, warranty, Zero-Dep insurance IDV, HSRP & Fastag verified',
    critical: false,
    status: 'pass',
    remarks: '',
    howToCheck:
      'Start the vehicle separately with BOTH keys, inspect insurance policy spelling/IDV/Zero-Dep add-on, HSRP plate & Fastag activation.',
    redFlag:
      'Missing spare key ("will courier later"), incorrect engine/chassis number on insurance, or missing extended warranty receipt.',
  },
];

export const DEMO_SERVICE_CENTRES: ServiceCentre[] = [
  {
    id: 'demo-centre-1',
    name: 'Apex AutoPDI & Multi-Brand Diagnostics',
    address: 'Plot 42, Jubilee Automotive Enclave, Road No. 12',
    phone: '+91 40 2355 8910',
    hours: 'Mon–Sat: 8:30 AM – 7:30 PM',
    rating: 4.8,
    reviewCount: 314,
    lat: 17.4326,
    lng: 78.4071,
    isDemo: true,
    services: ['New Car PDI', 'OBD-II Scan', 'Paint Thickness Gauge', '4-Wheel Alignment'],
  },
  {
    id: 'demo-centre-2',
    name: 'Precision Shield Pre-Delivery Inspection Hub',
    address: '118 Tech Park Service Lane, Madhapur',
    phone: '+91 40 4812 3304',
    hours: 'Daily: 9:00 AM – 8:00 PM',
    rating: 4.7,
    reviewCount: 229,
    lat: 17.4486,
    lng: 78.3908,
    isDemo: true,
    services: ['Used Car Audit', 'Compression Test', 'Brake & Tyre Bench', 'AC Performance'],
  },
  {
    id: 'demo-centre-3',
    name: 'MetroDrive Certified Service & PDI Bay',
    address: '74 Ring Road Industrial Estate, Somajiguda',
    phone: '+91 40 2331 7742',
    hours: 'Mon–Sun: 8:00 AM – 7:00 PM',
    rating: 4.6,
    reviewCount: 186,
    lat: 17.4239,
    lng: 78.4581,
    isDemo: true,
    services: ['Periodic Maintenance', 'Fluid Flush', 'Battery Load Test', 'Pre-Purchase Audit'],
  },
  {
    id: 'demo-centre-4',
    name: 'EV & Hybrid Diagnostic Care Centre',
    address: '19 Green Boulevard, Financial District',
    phone: '+91 40 6710 2290',
    hours: 'Mon–Sat: 9:00 AM – 6:30 PM',
    rating: 4.9,
    reviewCount: 142,
    lat: 17.4169,
    lng: 78.3424,
    isDemo: true,
    services: ['HV Battery SoH', 'ADAS Calibration', 'Hybrid Coolant Service', 'PDI Certification'],
  },
];

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'pdi-checklist-guide',
    category: 'PDI checklist guides',
    title: 'How to Conduct a Thorough Pre-Delivery Inspection Before Signing Delivery Papers',
    readTime: '6 min guide',
    summary:
      'Always inspect a new or used vehicle in bright outdoor daylight before making final registration or delivery sign-off.',
    points: [
      'Match the 17-character VIN stamped on the chassis/windscreen cowl against your invoice and Form 22.',
      'Check manufacturing month/year via VIN decoding and confirm all 5 tyres share a recent DOT week code.',
      'Inspect every panel at a 45-degree angle for orange-peel texture differences or fresh paint overspray.',
      'Verify odometer reading (typically under 80 km for new cars) and confirm trip meters were not tampered with.',
      'Test every electrical switch, power window, AC cooling, and reverse camera before leaving the stockyard.',
    ],
  },
  {
    id: 'vehicle-maintenance-guide',
    category: 'Vehicle maintenance guides',
    title: 'Essential Fluid & Filter Intervals That Prevent Costly Engine Wear',
    readTime: '5 min guide',
    summary:
      'Proactive fluid and filter servicing extends engine, transmission, and braking lifespan far beyond warranty limits.',
    points: [
      'Engine Oil & Filter: Change every 10,000 km or 12 months—even if the car runs short city trips.',
      'Brake Fluid (DOT 4): Absorbs moisture over time; flush every 24 months to prevent spongy pedals.',
      'Engine & Cabin Filters: Inspect every 5,000 km in dusty urban traffic to keep airflow and AC efficiency high.',
      'Coolant: Never top up with tap water; use OEM premixed ethylene-glycol coolant to avoid radiator corrosion.',
    ],
  },
  {
    id: 'warning-lights-explained',
    category: 'Warning lights explained',
    title: 'Dashboard Warning Lights: Red Critical Alerts vs Amber Advisories',
    readTime: '4 min guide',
    summary:
      'Knowing which dashboard symbols require immediate stopping protects engines and occupants from severe failure.',
    points: [
      'Red Oil Pressure / Temperature Lamp: Stop safely immediately and switch off the engine to prevent seizure.',
      'Red Battery Charging Lamp: Indicates alternator or belt failure—vehicle may stall once battery drains.',
      'Amber Check Engine Light (Steady vs Flashing): Steady suggests emissions/sensor fault; flashing means active misfire.',
      'ABS / Airbag SRS Warning: Primary brakes still work, but anti-lock or airbag deployment may be disabled.',
    ],
  },
  {
    id: 'tyre-maintenance',
    category: 'Tyre maintenance',
    title: 'Tyre Tread Depth, Alignment & DOT Date Code Inspection',
    readTime: '4 min guide',
    summary:
      'Tyres are the only contact patch with the road. Uneven wear reveals hidden suspension or alignment faults.',
    points: [
      'Legal & safe minimum tread depth: Replace tyres before reaching 1.6 mm wear bars (recommended at 2.5–3.0 mm).',
      'Read the 4-digit DOT stamp (e.g., 1826 = 18th week of 2026); rubber degrades after 5–6 years regardless of tread.',
      'Outer-edge wear signals under-inflation or toe misalignment; center wear indicates chronic over-inflation.',
      'Check cold tyre pressure monthly—including the spare tyre in the boot.',
    ],
  },
  {
    id: 'battery-maintenance',
    category: 'Battery maintenance',
    title: '12V Battery Health, Parasitic Drain & Terminal Corrosion Checks',
    readTime: '3 min guide',
    summary:
      'Most unexpected no-start breakdowns happen when a 12V battery drops below 12.2V or terminals loosen.',
    points: [
      'Healthy resting voltage (engine off): 12.5V–12.7V; below 12.2V indicates discharged or sulfated cells.',
      'Charging voltage (engine idling): 13.8V–14.4V confirms healthy alternator output.',
      'Clean white/blue powdery deposits around terminals using baking-soda solution and protect with petroleum jelly.',
    ],
  },
  {
    id: 'common-vehicle-problems',
    category: 'Common vehicle problems',
    title: 'Diagnosing Common Sounds: Brake Squeal, Suspension Clunks & Belt Chirps',
    readTime: '5 min guide',
    summary:
      'Unusual noises provide early warnings before a minor wear part becomes an expensive repair.',
    points: [
      'High-pitched metallic squeal on braking: Brake pad wear tab contacting the rotor—inspect pads promptly.',
      'Thudding or clunking over speed bumps: Worn stabilizer link rods, strut mounts, or lower arm bushings.',
      'Rhythmic chirp on cold start: Glazed or loose serpentine drive belt or idler pulley bearing.',
      'Steering wheel vibration at 80–100 km/h: Wheel balancing weight missing or bent alloy rim.',
    ],
  },
  {
    id: 'car-buying-tips',
    category: 'Car buying inspection tips',
    title: 'Used & New Car Buying Checklist: Spotting Flood Damage & Odometer Fraud',
    readTime: '6 min guide',
    summary:
      'Protect yourself from hidden accident repairs, water intrusion, and tampered service histories.',
    points: [
      'Lift boot carpets and inspect seat-rail bolts for rust lines or silt indicating past flood exposure.',
      'Compare pedal rubber wear, steering leather shine, and service sticker dates against the odometer reading.',
      'Verify zero structural welding marks on front apron beams, radiator support, and C-pillars.',
      'Always verify OEM authorized service history and insurance claim records prior to token payment.',
    ],
  },
];
