
import { Objective, Capability, ExcellenceCertificate, TrackLevel, TrackType, WorkerLevel, CapabilityCategory } from './types';

// --- OBJECTIVES (parsed from CSV) ---
export const OBJECTIVES: Objective[] = [
  { 
    id: 'OBJ_1', 
    name: 'Focus on selling integrated products and services that deliver value in use', 
    victoryPointsMain: 15, 
    victoryPointsSecondary: 8, 
    requiredCertificatesMain: ['CERT_SVO'], 
    requiredCertificatesSecondary: ['CERT_VIR', 'CERT_SMP'], 
    tags: ['Service'],
    realLifeApplication: "Rolls-Royce – Power by the Hour: engines sold as availability and uptime, not ownership",
    description: "In “Power by the Hour,” the manufacturer no longer sells an engine as a standalone product but guarantees availability and performance during operation. Sensors continuously monitor engine health, enabling proactive maintenance. This directly aligns value creation with actual use rather than ownership."
  },
  { 
    id: 'OBJ_2', 
    name: 'Offer customers results without ownership of certain costs and risks', 
    victoryPointsMain: 17, 
    victoryPointsSecondary: 7, 
    requiredCertificatesMain: ['CERT_SVO'], 
    requiredCertificatesSecondary: ['CERT_DEC', 'CERT_VIR'], 
    tags: ['Service', 'Risk'],
    realLifeApplication: "Compressed Air as a Service (Atlas Copco)",
    description: "In compressed air as a service, customers pay for compressed air output instead of owning compressors. The provider retains responsibility for energy efficiency, downtime, and maintenance. This shifts operational risk away from the customer while ensuring consistent results."
  },
  { 
    id: 'OBJ_3', 
    name: 'Improve the use of equipment and industrial structure through their sharing as a service for creating new business opportunities', 
    victoryPointsMain: 15, 
    victoryPointsSecondary: 9, 
    requiredCertificatesMain: ['CERT_SVO'], 
    requiredCertificatesSecondary: ['CERT_INT', 'CERT_DEC'], 
    tags: ['Efficiency'],
    realLifeApplication: "Shared robotic cells for SMEs",
    description: "Shared robotic cells allow multiple firms to access advanced automation without individual capital investment. Scheduling and digital coordination maximize utilization of otherwise idle assets. This creates new business opportunities while improving infrastructure efficiency."
  },
  { 
    id: 'OBJ_4', 
    name: 'Focus on customer satisfaction by offering integrated products and services, aided by the use of Big Data Analytics', 
    victoryPointsMain: 18, 
    victoryPointsSecondary: 6, 
    requiredCertificatesMain: ['CERT_SVO'], 
    requiredCertificatesSecondary: ['CERT_VIR', 'CERT_RTC'], 
    tags: ['Data', 'Satisfaction'],
    realLifeApplication: "KONE smart elevators (usage analytics, predictive services)",
    description: "Smart elevators collect usage, load, and fault data continuously. Analytics identify performance bottlenecks and predict failures, improving uptime and passenger experience. Customer satisfaction improves through fewer disruptions and faster service response."
  },
  { 
    id: 'OBJ_5', 
    name: 'Focus on increasing responsiveness to external needs and stimuli, accelerating the decision-making process and adapting to these changes', 
    victoryPointsMain: 19, 
    victoryPointsSecondary: 6, 
    requiredCertificatesMain: ['CERT_RTC'], 
    requiredCertificatesSecondary: ['CERT_DEC', 'CERT_SMF', 'CERT_MOD'], 
    tags: ['Agility'],
    realLifeApplication: "Rapid reconfiguration during COVID-19 (ventilator production)",
    description: "During sudden demand changes, digitally supported factories can reconfigure production lines using modular layouts and digital planning tools. Data-driven awareness reduces reaction time to market or regulatory shocks. This improves organizational agility under uncertainty."
  },
  { 
    id: 'OBJ_6', 
    name: 'Facilitate and accelerate the incorporation of customer and user feedback, comments and suggestions into the production process', 
    victoryPointsMain: 16, 
    victoryPointsSecondary: 7, 
    requiredCertificatesMain: ['CERT_RTC'], 
    requiredCertificatesSecondary: ['CERT_SVO', 'CERT_SMF'], 
    tags: ['Feedback'],
    realLifeApplication: "Nike By You / mass customization platforms",
    description: "Digital customization platforms capture user preferences directly at the ordering stage. This data feeds production planning and design updates with minimal delay. Feedback becomes a live input to the production system rather than a post-hoc evaluation."
  },
  { 
    id: 'OBJ_7', 
    name: 'Enable greater responsiveness to dysfunctions and unexpected problems', 
    victoryPointsMain: 15, 
    victoryPointsSecondary: 8, 
    requiredCertificatesMain: ['CERT_RTC'], 
    requiredCertificatesSecondary: ['CERT_MOD', 'CERT_DEC', 'CERT_VIR'], 
    tags: ['Resilience'],
    realLifeApplication: "Predictive maintenance in CNC machines",
    description: "Predictive maintenance systems analyze vibration, temperature, and acoustic data to detect early fault signatures. Maintenance actions are triggered before failures occur. This reduces downtime and prevents cascading production disruptions."
  },
  { 
    id: 'OBJ_8', 
    name: 'Enable virtually instant data acquisition and processing to accelerate decision making', 
    victoryPointsMain: 16, 
    victoryPointsSecondary: 8, 
    requiredCertificatesMain: ['CERT_RTC'], 
    requiredCertificatesSecondary: ['CERT_DEC', 'CERT_SMF', 'CERT_VIR'], 
    tags: ['Data'],
    realLifeApplication: "In-line vision inspection systems",
    description: "In-line vision systems inspect products in real time during production. Defects are detected immediately, allowing corrective action before further value is added. Decision-making is accelerated by eliminating delayed inspection loops."
  },
  { 
    id: 'OBJ_9', 
    name: 'Increase the capacity of man-machine collaboration by implementing new interaction and communication possibilities', 
    victoryPointsMain: 15, 
    victoryPointsSecondary: 9, 
    requiredCertificatesMain: ['CERT_VIR'], 
    requiredCertificatesSecondary: ['CERT_INT', 'CERT_CPS'], 
    tags: ['Collaboration'],
    realLifeApplication: "Collaborative robots (cobots)",
    description: "Collaborative robots operate alongside workers and respond to gestures, vision, or touch interfaces. This reduces programming effort and enhances task sharing. Machines augment human capabilities rather than replacing them."
  },
  { 
    id: 'OBJ_10', 
    name: 'Focus on using virtualized data for decision support and solution replication', 
    victoryPointsMain: 17, 
    victoryPointsSecondary: 6, 
    requiredCertificatesMain: ['CERT_VIR'], 
    requiredCertificatesSecondary: ['CERT_DEC', 'CERT_SMF'], 
    tags: ['Data'],
    realLifeApplication: "Production line digital twins",
    description: "Digital twins simulate production behavior using real operational data. Improvements tested virtually can be deployed across multiple sites with minimal risk. Knowledge and solutions become replicable assets."
  },
  { 
    id: 'OBJ_11', 
    name: 'Focus on increasing machine life through integration with new models (or machines from different manufacturers)', 
    victoryPointsMain: 19, 
    victoryPointsSecondary: 6, 
    requiredCertificatesMain: ['CERT_INT'], 
    requiredCertificatesSecondary: ['CERT_VIR', 'CERT_MOD', 'CERT_DEC'], 
    tags: ['Sustainability'],
    realLifeApplication: "IoT retrofit of legacy machines",
    description: "Legacy machines are retrofitted with sensors and connected to modern control systems. They can then participate in predictive maintenance and digital monitoring. This extends useful life and delays costly replacements."
  },
  { 
    id: 'OBJ_12', 
    name: 'Enable the interchangeable and/or cooperative operation of workers and machines in jobs', 
    victoryPointsMain: 16, 
    victoryPointsSecondary: 8, 
    requiredCertificatesMain: ['CERT_INT'], 
    requiredCertificatesSecondary: ['CERT_RTC', 'CERT_DEC'], 
    tags: ['Flexibility'],
    realLifeApplication: "Human-robot shared assembly stations",
    description: "In shared assembly stations, robots perform repetitive or heavy tasks while workers handle dexterous or judgment-based tasks. Workload is dynamically balanced. This increases flexibility and improves ergonomics."
  },
  { 
    id: 'OBJ_13', 
    name: 'Increase the range of equipment and machines available by facilitating the use and integration of equipment from different suppliers', 
    victoryPointsMain: 19, 
    victoryPointsSecondary: 6, 
    requiredCertificatesMain: ['CERT_INT'], 
    requiredCertificatesSecondary: ['CERT_MOD', 'CERT_DEC'], 
    tags: ['Integration'],
    realLifeApplication: "OPC UA-enabled multi-vendor factories",
    description: "Standardized communication protocols allow machines from different manufacturers to interoperate. New equipment can be added without reengineering the entire system. This reduces vendor lock-in and improves system resilience."
  },
  { 
    id: 'OBJ_14', 
    name: 'Increase the range of data-driven, customizable products to attract new consumers', 
    victoryPointsMain: 16, 
    victoryPointsSecondary: 9, 
    requiredCertificatesMain: ['CERT_MOD'], 
    requiredCertificatesSecondary: ['CERT_SVO', 'CERT_SMF', 'CERT_SMP'], 
    tags: ['Customization'],
    realLifeApplication: "Smart home / smart energy systems",
    description: "Smart products collect usage data that informs feature adjustments and personalization. Customization continues after purchase through software and service updates. Products evolve with user behavior."
  },
  { 
    id: 'OBJ_15', 
    name: 'Focus on reducing the costs of adding new processes through modular product / production design', 
    victoryPointsMain: 17, 
    victoryPointsSecondary: 7, 
    requiredCertificatesMain: ['CERT_MOD'], 
    requiredCertificatesSecondary: ['CERT_INT', 'CERT_DEC'], 
    tags: ['Cost'],
    realLifeApplication: "Modular battery assembly lines",
    description: "Modular production systems allow new process steps to be added as independent modules. Existing processes remain untouched. This lowers cost, risk, and downtime when introducing changes."
  },
  { 
    id: 'OBJ_16', 
    name: 'Facilitate product customization by independently incorporating processes into production', 
    victoryPointsMain: 15, 
    victoryPointsSecondary: 7, 
    requiredCertificatesMain: ['CERT_MOD'], 
    requiredCertificatesSecondary: ['CERT_VIR', 'CERT_DEC'], 
    tags: ['Customization'],
    realLifeApplication: "Modular automotive assembly",
    description: "Custom options are implemented through separate process modules activated only when needed. This avoids full line reconfiguration. High variety is achieved without proportional complexity growth."
  },
  { 
    id: 'OBJ_17', 
    name: 'Enable local decision making by machines and equipment on the shop floor', 
    victoryPointsMain: 16, 
    victoryPointsSecondary: 5, 
    requiredCertificatesMain: ['CERT_DEC'], 
    requiredCertificatesSecondary: ['CERT_MOD', 'CERT_RTC'], 
    tags: ['Autonomy'],
    realLifeApplication: "Autonomous AGVs optimizing routes",
    description: "Autonomous AGVs choose routes based on local congestion and task priority. Decisions are made on the shop floor rather than centrally. This improves responsiveness and scalability."
  },
  { 
    id: 'OBJ_18', 
    name: 'Create a more flexible and responsive environment that favors local information delivery and decision making', 
    victoryPointsMain: 16, 
    victoryPointsSecondary: 6, 
    requiredCertificatesMain: ['CERT_DEC'], 
    requiredCertificatesSecondary: ['CERT_RTC'], 
    tags: ['Flexibility'],
    realLifeApplication: "Digital shop-floor dashboards",
    description: "Operators receive real-time, context-specific instructions via local dashboards or HMIs. Information is filtered to match the task and location. Decision quality improves while cognitive load decreases."
  },
  { 
    id: 'OBJ_19', 
    name: 'Focus on improving resource management from autonomous local decision making', 
    victoryPointsMain: 18, 
    victoryPointsSecondary: 7, 
    requiredCertificatesMain: ['CERT_DEC'], 
    requiredCertificatesSecondary: ['CERT_INT', 'CERT_RTC'], 
    tags: ['Management'],
    realLifeApplication: "Energy-aware machines responding to price signals",
    description: "Machines monitor energy prices and operational states to optimize consumption locally. Non-critical tasks are rescheduled automatically. Resource efficiency improves without central micromanagement."
  },
  { 
    id: 'OBJ_20', 
    name: 'Collect data and assist users directly throughout the product life cycle', 
    victoryPointsMain: 16, 
    victoryPointsSecondary: 6, 
    requiredCertificatesMain: ['CERT_SMP'], 
    requiredCertificatesSecondary: ['CERT_RTC'], 
    tags: ['Lifecycle'],
    realLifeApplication: "Connected medical devices (usage + maintenance)",
    description: "Connected products provide feedback during use, maintenance, and end-of-life stages. Users receive guidance, updates, and alerts. The manufacturer supports the product beyond initial delivery."
  },
  { 
    id: 'OBJ_21', 
    name: 'Enable new business models, including differentiated pricing, by collecting data on individual product usage', 
    victoryPointsMain: 16, 
    victoryPointsSecondary: 5, 
    requiredCertificatesMain: ['CERT_SMP'], 
    requiredCertificatesSecondary: ['CERT_SVO', 'CERT_RTC', 'CERT_IOT'], 
    tags: ['Business Model'],
    realLifeApplication: "Pay-per-use industrial tools",
    description: "Usage data allows pricing based on intensity, duration, or outcomes rather than flat fees. Customers pay for value received. This enables differentiated and outcome-based business models."
  },
  { 
    id: 'OBJ_22', 
    name: 'Enable remote traceability and monitoring of processes and products from a "virtual twin" of the factory', 
    victoryPointsMain: 17, 
    victoryPointsSecondary: 7, 
    requiredCertificatesMain: ['CERT_VIR'], 
    requiredCertificatesSecondary: ['CERT_MOD', 'CERT_RTC'], 
    tags: ['Monitoring'],
    realLifeApplication: "Pharma digital twins for batch tracking",
    description: "A virtual twin mirrors real-time production states and batch histories. Stakeholders can monitor quality, compliance, and performance remotely. Traceability and transparency are significantly enhanced."
  },
];

// --- CERTIFICATES (parsed from CSV) ---
export const CERTIFICATES: ExcellenceCertificate[] = [
  { 
    id: 'CERT_VIR', name: 'Virtualization (VIR)', cost: 20, victoryPoints: 11, 
    requiresCapabilities: ['CAP_QUAL_40', 'CAP_AR', 'CAP_BIG_DATA', 'CAP_CLOUD'],
    requiresTrackLevels: { TECHNOLOGY: 6 },
    requiresCapabilitiesText: 'Quality 4.0 + Augmented Reality + Big Data Analytics + Cloud', requiresTracksText: 'Track T6', gridPos: {x:3, y:0},
    description: "Capturing, modeling, and representing real-world production-process and product data in a virtual environment can support planning, control, and monitoring of production systems and the handling of data from stakeholders."
  },
  { 
    id: 'CERT_MOD', name: 'Modularity (MOD)', cost: 16, victoryPoints: 9, 
    requiresCapabilities: ['CAP_QUAL_40', 'CAP_3D_PROD', 'CAP_INTEL_CELL'],
    requiresTrackLevels: { TECHNOLOGY: 7 },
    requiresCapabilitiesText: 'Quality 4.0 + 3D Printing (Prod.) + Intelligent Production Cell', requiresTracksText: 'Track T7', gridPos: {x:3, y:1},
    description: "The principle of modularity ensures flexibility and adaptability of production systems, enabling less disruptive process changes, since production is composed of modules (e.g., ease of adding/removing/adjusting processes)."
  },
  { 
    id: 'CERT_INT', name: 'Interoperability (INT)', cost: 16, victoryPoints: 9, 
    requiresCapabilities: ['CAP_QUAL_40', 'CAP_AR', 'CAP_IAV', 'CAP_COBOT', 'CAP_INTEL_MACH'],
    requiresTrackLevels: { PEOPLE: 6 },
    requiresCapabilitiesText: 'Quality 4.0 + AR + Intel. Auton. Vehic. + Cobot + Intell. Machines', requiresTracksText: 'Track P6', gridPos: {x:3, y:2},
    description: "The ability of a production system to swap and integrate different machines and equipment that perform similar functions or support the execution of a function. In the context of interoperability, equipment can communicate with each other, which is fundamental for developing Industry 4.0 capabilities."
  },
  { 
    id: 'CERT_DEC', name: 'Decentralization (DEC)', cost: 20, victoryPoints: 10, 
    requiresCapabilities: ['CAP_QUAL_40', 'CAP_RETROFIT', 'CAP_BIG_DATA', 'CAP_IAV', 'CAP_INTEL_MACH'],
    requiresTrackLevels: { OPERATIONS: 6 },
    requiresCapabilitiesText: 'Quality 4.0 + M. Retrofit + Big Data + Intel. Auton. Vehic. + Intel. Mach.', requiresTracksText: 'Track O6', gridPos: {x:3, y:3},
    description: "Embedded systems integrated into the production process enable decentralized decision-making by machines and provide operators with access to information. Factory-floor machines and systems can adapt autonomously, and workers can respond in an informed way to unforeseen changes, accelerating incident response and increasing productivity."
  },
  { 
    id: 'CERT_RTC', name: 'Real-Time Capability (RTC)', cost: 18, victoryPoints: 11, 
    requiresCapabilities: ['CAP_SALES_40', 'CAP_BIG_DATA', 'CAP_INTEL_CELL'],
    requiresTrackLevels: { PEOPLE: 7 },
    requiresCapabilitiesText: 'Sales 4.0 + Big Data Analytics + Intelligent Production Cell', requiresTracksText: 'Track P7', gridPos: {x:4, y:0},
    description: "As a direct consequence of interconnectivity and data sharing among value-chain stakeholders, real-time capability allows the production system to rearrange itself as soon as new inputs are received and processed. The time required to change product designs, customizations, and corrections is also reduced, requiring less human intervention and validation of decisions."
  },
  { 
    id: 'CERT_SVO', name: 'Service Orientation (SVO)', cost: 20, victoryPoints: 9, 
    requiresCapabilities: ['CAP_LEGAL_40', 'CAP_BIG_DATA', 'CAP_3D_PROD', 'CAP_CLOUD'],
    requiresTrackLevels: { OPERATIONS: 7 },
    requiresCapabilitiesText: 'Legal 4.0 + Big Data Analytics + 3D Printing (Production) + Cloud', requiresTracksText: 'Track O7', gridPos: {x:4, y:1},
    description: "Service orientation aligns with current PSS strategies, enabling agile and flexible organizational responses to changes in customer preferences and needs through integrated products and solutions, making products and services available to stakeholders via digital means."
  },
  { 
    id: 'CERT_SMP', name: 'Smart Products (SMP)', cost: 25, victoryPoints: 8, 
    requiresCapabilities: ['CAP_SALES_40', 'CAP_BIG_DATA', 'CAP_CLOUD'],
    requiresTrackLevels: { TECHNOLOGY: 8 },
    requiresCapabilitiesText: 'Sales 4.0 + Big Data Analytics + Cloud', requiresTracksText: 'Track T8', gridPos: {x:4, y:2},
    description: "Smart products have a wide range of sensors and embedded systems, RFID (radio-frequency identification) tags, are customizable, and can connect to the internet."
  },
  { 
    id: 'CERT_SMF', name: 'Smart Factory (SMF)', cost: 15, victoryPoints: 15, 
    requiresCapabilities: ['CAP_EMS', 'CAP_DIG_TWIN', 'CAP_INTEL_CELL'],
    requiresTrackLevels: { OPERATIONS: 6 },
    requiresCapabilitiesText: 'Energy Manag. System + Digital Twin + Intelligent Production Cell', requiresTracksText: 'Track O6', gridPos: {x:4, y:3},
    description: "A smart factory is a fully connected and flexible system that uses the digitalization of information from numerous industrial collaborators to improve the planning, control, and execution of operations."
  },
  { 
    id: 'CERT_IOT', name: 'Internet of Things (IoT)', cost: 25, victoryPoints: 7, 
    requiresCapabilities: ['CAP_SALES_40', 'CAP_LEGAL_40', 'CAP_AI', 'CAP_CLOUD'],
    requiresTrackLevels: { TECHNOLOGY: 8 },
    requiresCapabilitiesText: 'Sales 4.0 + Legal 4.0 + Artificial Intelligence + Cloud', requiresTracksText: 'Track T8', gridPos: {x:5, y:0},
    description: "A network of products, machines, and equipment connected through embedded technologies and sensors enables advanced data collection and interpretation."
  },
  { 
    id: 'CERT_CPS', name: 'Cyber-Physical Systems (CPS)', cost: 30, victoryPoints: 7, 
    requiresCapabilities: ['CAP_LEGAL_40', 'CAP_AI', 'CAP_CLOUD'],
    requiresTrackLevels: { TECHNOLOGY: 8 },
    requiresCapabilitiesText: 'Legal 4.0 + Artificial Intelligence + Cloud', requiresTracksText: 'Track T8', gridPos: {x:5, y:1},
    description: "Systems with physical and virtual components that monitor and act on the environment in which they are embedded (both physical and virtual)."
  },
];

export const CAPABILITIES: Capability[] = [
  // --- STARTING CAPABILITIES (Base) ---
  { 
    id: 'CAP_START_MANUAL', name: 'Manual Machines', category: 'PRODUCTION', phaseAvailable: 1, 
    cost: 0, victoryPoints: 0, productionCapacity: 3, maintenanceCost: 3, 
    workerSlots: [{ minLevel: WorkerLevel.W1 }],
    isStartingCapability: true, gridPos: { x: 0, y: 0 },
    description: "Manual machines are widely used in various production processes to transform raw materials."
  },
  { 
    id: 'CAP_START_CELL', name: 'Production Cell', category: 'PRODUCTION', phaseAvailable: 1, 
    cost: 0, victoryPoints: 1, productionCapacity: 5, maintenanceCost: 4, 
    workerSlots: [{ minLevel: WorkerLevel.W1 }, { minLevel: WorkerLevel.W1 }],
    isStartingCapability: true, gridPos: { x: 0, y: 1 },
    description: "Production cells are manufacturing arrangements that bring together different machines and equipment, capable of producing a family of parts or products."
  },
  { 
    id: 'CAP_START_HANDLING', name: 'Manual Handling Equipment', category: 'PRODUCTION', phaseAvailable: 1, 
    cost: 0, victoryPoints: 0, productionCapacity: 2, maintenanceCost: 2, 
    workerSlots: [{ minLevel: WorkerLevel.W1 }],
    isStartingCapability: true, gridPos: { x: 0, y: 2 },
    description: "Manual handling equipment assists and supports manufacturing processes in the handling of raw materials and products during production."
  },
  {
    id: 'DEP_SALES_START', name: 'Sales Department', category: 'DEPARTMENT', phaseAvailable: 1,
    cost: 0, victoryPoints: 0, productionCapacity: 0, maintenanceCost: 1,
    workerSlots: [{ minLevel: WorkerLevel.W1 }, { minLevel: WorkerLevel.W1 }],
    isStartingCapability: true, customColor: '#E7A023',
    description: 'The sales department is responsible for distributing the company’s production. Benefit (with 2 workers): 3x dice roll bonus as $ from extra sales',
    gridPos: { x: 0, y: 4 }
  },
  {
    id: 'DEP_QUALITY_START', name: 'Quality Department', category: 'DEPARTMENT', phaseAvailable: 1,
    cost: 0, victoryPoints: 4, productionCapacity: 0, maintenanceCost: 1,
    workerSlots: [{ minLevel: WorkerLevel.W1 }, { minLevel: WorkerLevel.W1 }],
    isStartingCapability: true, customColor: '#58B3E5',
    description: 'The quality department is responsible for controlling and assuring the quality of the company’s products and processes. Benefit (with 2 workers): 3x dice roll bonus as maintenance discount',
    gridPos: { x: 1, y: 4 }
  },
  {
    id: 'DEP_LEGAL_START', name: 'Legal Department', category: 'DEPARTMENT', phaseAvailable: 1,
    cost: 0, victoryPoints: 0, productionCapacity: 0, maintenanceCost: 1,
    workerSlots: [{ minLevel: WorkerLevel.W1 }, { minLevel: WorkerLevel.W2 }],
    isStartingCapability: true, customColor: '#CC79A8',
    description: 'The legal department is responsible for providing the legal support necessary for the company’s operation. Benefit (with 2 workers): advance two steps in one of the tracks',
    gridPos: { x: 2, y: 4 }
  },
  {
    id: 'DEP_HR_START', name: 'HR Department', category: 'DEPARTMENT', phaseAvailable: 1,
    cost: 0, victoryPoints: 0, productionCapacity: 0, maintenanceCost: 1,
    workerSlots: [{ minLevel: WorkerLevel.W1 }, { minLevel: WorkerLevel.W1 }, { minLevel: WorkerLevel.W1 }, { minLevel: WorkerLevel.W1 }],
    isStartingCapability: true, customColor: '#A0AEC0',
    description: 'The HR department is responsible for facilitating hiring and training workers and creating programs for skills development.',
    gridPos: { x: 3, y: 4 }
  },

  // --- MARKET CAPABILITIES (Phase 1) ---
  { 
    id: 'CAP_DATA_REL', name: 'Data Reliability', category: 'ICT', phaseAvailable: 1, cost: 2, victoryPoints: 0, productionCapacity: 0, maintenanceCost: 1, workerSlots: [{ minLevel: WorkerLevel.W1 }], gridPos: {x:1, y:0},
    description: "The reliability of data and information captured by the company in its production processes and products through sensors and measurements is essential to ensure that subsequent analyses, simulations, and predictions are trustworthy (garbage in/garbage out)."
  },
  { 
    id: 'CAP_CYBERSEC', name: 'Cybersecurity', category: 'ICT', phaseAvailable: 1, cost: 2, victoryPoints: 0, productionCapacity: 0, maintenanceCost: 1, workerSlots: [{ minLevel: WorkerLevel.W2 }], gridPos: {x:1, y:1},
    description: "The greater the number of devices and services connected to the internet, the greater the need to implement measures to ensure the security of industrial data and activities."
  },
  { 
    id: 'CAP_DB', name: 'Centralized Database', category: 'ICT', phaseAvailable: 1, cost: 3, victoryPoints: 0, productionCapacity: 0, maintenanceCost: 1, workerSlots: [{ minLevel: WorkerLevel.W2 }], 
    requiresCapabilities: ['CAP_DATA_REL'], requiresCapabilitiesText: 'Data Reliability', gridPos: {x:1, y:2},
    description: "A centralized database is a repository that stores a large volume of data (a data lake), structured or unstructured, that is easily accessible and hosted on relatively inexpensive hardware. This requires standardization of collected data and of routines for data cleaning and storage."
  },
  { 
    id: 'CAP_HMI', name: 'Human-Machine Interfaces', category: 'ICT', phaseAvailable: 1, cost: 3, victoryPoints: 1, productionCapacity: 0, maintenanceCost: 1, workerSlots: [{ minLevel: WorkerLevel.W1 }], 
    requiresTrackLevels: { TECHNOLOGY: 1 }, requiresTracksText: 'Track T1', gridPos: {x:1, y:3},
    description: "Advanced human–machine interfaces enable the development of innovative interaction modes through the use of cameras and various sensors, allowing greater control and safety of processes. The design of these new interfaces and interactions has a strong foundation in User Experience (UX), focusing on the workers and users who will use these systems."
  },
  { 
    id: 'CAP_M2M', name: 'Machine-to-Machine Networks', category: 'ICT', phaseAvailable: 1, cost: 2, victoryPoints: 1, productionCapacity: 0, maintenanceCost: 1, workerSlots: [{ minLevel: WorkerLevel.W2 }], 
    requiresTrackLevels: { OPERATIONS: 1 }, requiresTracksText: 'Track O1', gridPos: {x:1, y:4},
    description: "Machine-to-machine networks allow information exchange between devices, enabling the development of decentralized decision-making strategies. To enable these networks, communication and data-exchange protocols must be standardized, via local networks or the internet."
  },
  { 
    id: 'CAP_RETROFIT', name: 'Machines Retrofit', category: 'ICT', phaseAvailable: 1, cost: 2, victoryPoints: 0, productionCapacity: 1, maintenanceCost: 1, workerSlots: [{ minLevel: WorkerLevel.W1 }, { minLevel: WorkerLevel.W2 }], gridPos: {x:1, y:5},
    description: "Retrofitting machines and equipment consists of updating and modernizing them by installing sensors and actuators that add new functionalities."
  },
  { 
    id: 'CAP_3D_PROTO', name: '3D Printing (prototyping)', category: 'PRODUCTION', phaseAvailable: 1, cost: 3, victoryPoints: 0, productionCapacity: 4, maintenanceCost: 3, workerSlots: [{ minLevel: WorkerLevel.W1 }], gridPos: {x:2, y:0},
    description: "The use of additive manufacturing for rapid prototyping is a technique that enables faster and cheaper prototype development than traditional prototyping processes. 3D design of objects and parts in CAD systems enables the creation of organic shapes that are difficult to manufacture using traditional methods."
  },
  { 
    id: 'CAP_AGV', name: 'Automated Guided Vehicles', category: 'PRODUCTION', phaseAvailable: 1, cost: 3, victoryPoints: 0, productionCapacity: 5, maintenanceCost: 3, workerSlots: [{ minLevel: WorkerLevel.W2 }], gridPos: {x:2, y:1},
    description: "Automated Guided Vehicles are generally used to transport materials and products without the direct control of a worker, following preprogrammed routes. These movers use sensors and actuators to control their navigation systems."
  },
  { 
    id: 'CAP_ROBOTS', name: 'Industrial Robots', category: 'PRODUCTION', phaseAvailable: 1, cost: 4, victoryPoints: 0, productionCapacity: 6, maintenanceCost: 4, workerSlots: [{ minLevel: WorkerLevel.W1 }, { minLevel: WorkerLevel.W2 }], gridPos: {x:2, y:2},
    description: "Industrial robots are programmable and are generally employed in situations that require a high degree of repetition and precision."
  },
  { 
    id: 'CAP_AUTO_MACH', name: 'Automated Machines', category: 'PRODUCTION', phaseAvailable: 1, cost: 3, victoryPoints: 0, productionCapacity: 5, maintenanceCost: 3, workerSlots: [{ minLevel: WorkerLevel.W2 }], 
    requiresCapabilities: ['CAP_RETROFIT'], requiresCapabilitiesText: 'Machines Retrofit', gridPos: {x:2, y:3},
    description: "Programmable automated machines have some degree of automation to carry out processes and may use sensors and actuators, for example, for tool changes."
  },
  { 
    id: 'CAP_AUTO_CELL', name: 'Automated Production Cell', category: 'PRODUCTION', phaseAvailable: 1, cost: 8, victoryPoints: 0, productionCapacity: 7, maintenanceCost: 5, workerSlots: [{ minLevel: WorkerLevel.W2 }], 
    requiresCapabilities: ['CAP_M2M', 'CAP_ROBOTS', 'CAP_AUTO_MACH'], requiresTrackLevels: { OPERATIONS: 3 },
    requiresCapabilitiesText: 'Machine-to-Machine Net. + Indust. Robots + Automated Machines', requiresTracksText: 'Track O3', gridPos: {x:2, y:4},
    description: "Automated production cells have automated systems for material movement within them, generally using sensors, actuators, automated machines, and programmable logic controllers (PLCs), enabling reduced lead times and waste."
  },
  { 
    id: 'CAP_QUAL_40', name: 'Quality 4.0', category: 'DEPARTMENT', phaseAvailable: 1, cost: 5, victoryPoints: 4, productionCapacity: 0, maintenanceCost: 3, workerSlots: [{ minLevel: WorkerLevel.W2 }, { minLevel: WorkerLevel.W3 }], 
    requiresTrackLevels: { OPERATIONS: 2 }, requiresTracksText: 'Track O2', customColor: '#58B3E5', gridPos: {x:0, y:5},
    description: "In the transition to Industry 4.0, new strategies for quality management and control are required, such as real-time monitoring of environmental conditions and processes that can affect product quality. Benefit (with 2 workers): 3x dice roll bonus as maintenance discount."
  },
  { 
    id: 'CAP_SALES_40', name: 'Sales 4.0', category: 'DEPARTMENT', phaseAvailable: 1, cost: 5, victoryPoints: 4, productionCapacity: 0, maintenanceCost: 3, workerSlots: [{ minLevel: WorkerLevel.W2 }, { minLevel: WorkerLevel.W3 }], 
    requiresTrackLevels: { TECHNOLOGY: 2 }, requiresTracksText: 'Track T2', customColor: '#E7A023', gridPos: {x:0, y:6},
    description: "In the Industry 4.0 paradigm, the sales department becomes responsible for customer relationships, and it becomes essential to seize opportunities for value creation for customers through the collection and analysis of real-time data, for example. Benefit (with 2 workers): 3x dice roll bonus as $ from extra sales."
  },
  { 
    id: 'CAP_LEGAL_40', name: 'Legal 4.0', category: 'DEPARTMENT', phaseAvailable: 1, cost: 6, victoryPoints: 4, productionCapacity: 0, maintenanceCost: 3, workerSlots: [{ minLevel: WorkerLevel.W2 }, { minLevel: WorkerLevel.W3 }], 
    requiresTrackLevels: { PEOPLE: 2 }, requiresTracksText: 'Track P2', customColor: '#CC79A8', gridPos: {x:0, y:7},
    description: "Data-collection technologies and new service-based business paradigms (PSS/as-a-service) require a solid legal and regulatory foundation to maximize the company’s value-creation capability. Benefit (with 2 workers): advance two steps in one of the tracks."
  },

  // --- MARKET CAPABILITIES (Phase 2) ---
  { 
    id: 'CAP_ADV_CYBER', name: 'Advanced Cybersecurity', category: 'ICT', phaseAvailable: 2, cost: 5, victoryPoints: 2, productionCapacity: 0, maintenanceCost: 1, workerSlots: [{ minLevel: WorkerLevel.W2 }, { minLevel: WorkerLevel.W3 }], 
    requiresCapabilities: ['CAP_CYBERSEC'], requiresTrackLevels: { PEOPLE: 3 },
    requiresCapabilitiesText: 'Cybersecurity', requiresTracksText: 'Track P3', gridPos: {x:1, y:6},
    description: "New strategies for data and information security and protection are necessary as the number of devices and services connected to the internet increases. Approaches such as blockchain can help ensure that data are secure, traceable, and auditable."
  },
  { 
    id: 'CAP_PRED_ALGO', name: 'Predictive Algorithms and Simulation', category: 'ICT', phaseAvailable: 2, cost: 4, victoryPoints: 1, productionCapacity: 0, maintenanceCost: 1, workerSlots: [{ minLevel: WorkerLevel.W3 }], 
    requiresCapabilities: ['CAP_DATA_REL', 'CAP_DB'],
    requiresCapabilitiesText: 'Data Reliability + Centralized Database', gridPos: {x:1, y:7},
    description: "The ability to develop and apply predictive algorithms and perform simulations is essential to extract useful information from the large volume of data collected by the company, supporting decision-making processes and improvements."
  },
  { 
    id: 'CAP_AR', name: 'Augmented Reality (AR)', category: 'ICT', phaseAvailable: 2, cost: 4, victoryPoints: 1, productionCapacity: 0, maintenanceCost: 1, workerSlots: [{ minLevel: WorkerLevel.W2 }], 
    requiresCapabilities: ['CAP_HMI'],
    requiresCapabilitiesText: 'Human-Machine Interfaces', gridPos: {x:1, y:8},
    description: "Augmented reality technology integrates information and virtual elements of processes into the visualization of machines and equipment in the real world through mobile devices (tablets, smartphones) or special glasses. In the context of Industry 4.0, it can be used in various areas, such as maintenance and machine interaction."
  },
  { 
    id: 'CAP_AI', name: 'Artificial Intelligence', category: 'ICT', phaseAvailable: 2, cost: 5, victoryPoints: 2, productionCapacity: 0, maintenanceCost: 1, workerSlots: [{ minLevel: WorkerLevel.W3 }], 
    requiresCapabilities: ['CAP_ADV_CYBER', 'CAP_PRED_ALGO'],
    requiresCapabilitiesText: 'Advanced Cybersecurity + Predictive Algorithms', gridPos: {x:1, y:9},
    description: "Artificial intelligence is an approach that applies advanced algorithms and statistical methods to large databases to develop better ways of solving changes and/or emerging problems automatically, based on learning (machine learning)."
  },
  { 
    id: 'CAP_EMS', name: 'Energy Management System', category: 'ICT', phaseAvailable: 2, cost: 6, victoryPoints: 3, productionCapacity: 0, maintenanceCost: 2, workerSlots: [{ minLevel: WorkerLevel.W2 }, { minLevel: WorkerLevel.W3 }], 
    requiresCapabilities: ['CAP_PRED_ALGO'], requiresTrackLevels: { TECHNOLOGY: 4 },
    requiresCapabilitiesText: 'Predictive Algorithms', requiresTracksText: 'Track T4', gridPos: {x:1, y:10},
    description: "Intelligent energy-consumption management systems use data collected by sensors on machines and equipment to optimize and minimize energy consumption, reducing costs and environmental impact."
  },
  { 
    id: 'CAP_PRED_MAINT', name: 'Predictive Maintenance', category: 'ICT', phaseAvailable: 2, cost: 5, victoryPoints: 2, productionCapacity: 0, maintenanceCost: 1, workerSlots: [{ minLevel: WorkerLevel.W2 }, { minLevel: WorkerLevel.W3 }, { minLevel: WorkerLevel.W3 }], 
    requiresCapabilities: ['CAP_QUAL_40', 'CAP_PRED_ALGO'], requiresTrackLevels: { OPERATIONS: 4 },
    requiresCapabilitiesText: 'Quality 4.0 + Predictive Algorithms', requiresTracksText: 'Track O4', gridPos: {x:1, y:11},
    description: "Predictive maintenance, based on collecting and analyzing data from connected sensors on factory machines and equipment, allows the prediction of potential failures by detecting early signs of faults, thereby facilitating maintenance."
  },
  { 
    id: 'CAP_BIG_DATA', name: 'Big Data Analytics', category: 'ICT', phaseAvailable: 2, cost: 6, victoryPoints: 3, productionCapacity: 0, maintenanceCost: 2, workerSlots: [{ minLevel: WorkerLevel.W3 }, { minLevel: WorkerLevel.W3 }], 
    requiresCapabilities: ['CAP_ADV_CYBER', 'CAP_AI'], requiresTrackLevels: { PEOPLE: 4 },
    requiresCapabilitiesText: 'Advanced Cybersecurity + AI', requiresTracksText: 'Track P4', gridPos: {x:1, y:12},
    description: "Big data analytics is an approach to analyzing large volumes of data (generally collected by multiple sensors from various products and equipment) using advanced algorithms and artificial intelligence techniques."
  },
  { 
    id: 'CAP_DIG_TWIN', name: 'Digital Twin', category: 'ICT', phaseAvailable: 2, cost: 6, victoryPoints: 4, productionCapacity: 0, maintenanceCost: 2, workerSlots: [{ minLevel: WorkerLevel.W3 }], 
    requiresCapabilities: ['CAP_AUTO_CELL', 'CAP_BIG_DATA'],
    requiresCapabilitiesText: 'Automated Prod Cell + Big Data', gridPos: {x:1, y:13},
    description: "A digital twin (virtual twin) is a virtual representation of an object, system, or process, including all relevant information captured in real time. This technology enables real-time and remote control, monitoring, simulation, and decision-making regarding the production process. Its operation generally requires cloud computing services and high-speed internet access (fiber optics/5G)."
  },
  { 
    id: 'CAP_CLOUD', name: 'Cloud', category: 'ICT', phaseAvailable: 2, cost: 6, victoryPoints: 1, productionCapacity: 0, maintenanceCost: 2, workerSlots: [], 
    requiresCapabilities: ['CAP_ADV_CYBER'], requiresTrackLevels: { TECHNOLOGY: 5 },
    requiresCapabilitiesText: 'Advanced Cybersecurity', requiresTracksText: 'Track T5', gridPos: {x:1, y:14},
    description: "Expansion of the ICT sector: some capabilities can run in the cloud, not occupying physical space in the ICT department."
  },
  { 
    id: 'CAP_3D_PROD', name: '3D Printing (production)', category: 'PRODUCTION', phaseAvailable: 2, cost: 5, victoryPoints: 1, productionCapacity: 6, maintenanceCost: 4, workerSlots: [{ minLevel: WorkerLevel.W3 }], 
    requiresCapabilities: ['CAP_3D_PROTO'],
    requiresCapabilitiesText: '3D Printing (prototyping)', gridPos: {x:2, y:5},
    description: "Using additive manufacturing integrated into the production process enables the faster and cheaper development of components and spare parts than traditional processes. 3D design of objects and parts in CAD systems enables the creation of organic shapes that are difficult to manufacture using traditional methods."
  },
  { 
    id: 'CAP_IAV', name: 'Intelligent Autonomous Vehicles', category: 'PRODUCTION', phaseAvailable: 2, cost: 7, victoryPoints: 1, productionCapacity: 7, maintenanceCost: 3, workerSlots: [{ minLevel: WorkerLevel.W3 }], 
    requiresCapabilities: ['CAP_AI'],
    requiresCapabilitiesText: 'Artificial Intelligence', gridPos: {x:2, y:6},
    description: "Intelligent autonomous movers are generally used to transport materials and products intelligently, autonomously deciding what to pick up and where to deliver materials."
  },
  { 
    id: 'CAP_COBOT', name: 'Cobot', category: 'PRODUCTION', phaseAvailable: 2, cost: 8, victoryPoints: 2, productionCapacity: 8, maintenanceCost: 4, workerSlots: [{ minLevel: WorkerLevel.W2 }, { minLevel: WorkerLevel.W3 }], 
    requiresCapabilities: ['CAP_HMI'],
    requiresCapabilitiesText: 'Human-Machine Interfaces', gridPos: {x:2, y:7},
    description: "Cobots–collaborative industrial robots–are employed in situations that require interaction and shared workspace with other workers to perform tasks involving effort and support."
  },
  { 
    id: 'CAP_INTEL_MACH', name: 'Intelligent Machines', category: 'PRODUCTION', phaseAvailable: 2, cost: 10, victoryPoints: 1, productionCapacity: 8, maintenanceCost: 3, workerSlots: [{ minLevel: WorkerLevel.W3 }], 
    requiresCapabilities: ['CAP_M2M', 'CAP_AI'],
    requiresCapabilitiesText: 'M2M Networks + AI', gridPos: {x:2, y:8},
    description: "Intelligent machines have a high degree of automation to carry out processes and, based on their sensors and actuators, can recognize and decide which actions should be performed on the product."
  },
  { 
    id: 'CAP_INTEL_CELL', name: 'Intelligent Production Cell', category: 'PRODUCTION', phaseAvailable: 2, cost: 12, victoryPoints: 2, productionCapacity: 10, maintenanceCost: 4, workerSlots: [{ minLevel: WorkerLevel.W3 }], 
    requiresCapabilities: ['CAP_M2M', 'CAP_IAV', 'CAP_INTEL_MACH'], requiresTrackLevels: { OPERATIONS: 5 },
    requiresCapabilitiesText: 'M2M + IAV + Intel. Machines', requiresTracksText: 'Track O5', gridPos: {x:2, y:9},
    description: "Automated production cells have intelligent systems for internal material movement; using sensors, actuators, and intelligent machines, they can reorganize order and process sequences according to real-time demand, reducing lead times and waste."
  },
];

export const TRACKS: Record<TrackType, TrackLevel[]> = {
  PEOPLE: [
    { track: 'PEOPLE', level: 0, cost: 0, benefits: '-' },
    { track: 'PEOPLE', level: 1, cost: 2, benefits: '-' },
    { track: 'PEOPLE', level: 2, cost: 2, benefits: '1x Worker W1', workerChange: { add: { 'W1_TECHNICAL': 1 } } },
    { track: 'PEOPLE', level: 3, cost: 3, courseTitle: 'IT Security Education', benefits: '1x Worker W1 --> W2\n1x Worker W1 --> W3', isCourseOrTool: true, wikiDescription: 'Employee training and awareness, from all organizational levels, regarding data and information security are extremely necessary for ensuring the efficacy of the companys\' cybersecurity process.', workerChange: { remove: { 'W1_TECHNICAL': 2 }, add: { 'W2_GRADUATED': 1, 'W3_EXPERT': 1 } } },
    { track: 'PEOPLE', level: 4, cost: 2, benefits: '1x Worker W2', workerChange: { add: { 'W2_GRADUATED': 1 } } },
    { track: 'PEOPLE', level: 5, cost: 2, benefits: '1x Worker W2 --> W3', workerChange: { remove: { 'W2_GRADUATED': 1 }, add: { 'W3_EXPERT': 1 } } },
    { track: 'PEOPLE', level: 6, cost: 4, courseTitle: 'Specialization in Data Analytics', benefits: '1x Worker W3', victoryPointsBonus: 1, isCourseOrTool: true, wikiDescription: 'The development of analytical skills and abilities such as unstructured problem solving, data analysis, information synthesis, and identification of important variables is fundamental to support the decision making processes.', workerChange: { add: { 'W3_EXPERT': 1 } } },
    { track: 'PEOPLE', level: 7, cost: 2, benefits: '2x Worker W1 --> W3', workerChange: { remove: { 'W1_TECHNICAL': 2 }, add: { 'W3_EXPERT': 2 } } },
    { track: 'PEOPLE', level: 8, cost: 3, benefits: '2x Worker W2 --> W3', workerChange: { remove: { 'W2_GRADUATED': 2 }, add: { 'W3_EXPERT': 2 } } },
    { track: 'PEOPLE', level: 9, cost: 5, courseTitle: 'Specialization in Industry 4.0', benefits: '2x Worker W3', victoryPointsBonus: 3, isCourseOrTool: true, wikiDescription: 'Aiming at developing the competencies of the company\'s managers, the organization decided to invest in an in-company specialization course on Industry 4.0.', workerChange: { add: { 'W3_EXPERT': 2 } } },
  ],
  TECHNOLOGY: [
    { track: 'TECHNOLOGY', level: 0, cost: 0, benefits: '-' },
    { track: 'TECHNOLOGY', level: 1, cost: 2, benefits: '-' },
    { track: 'TECHNOLOGY', level: 2, cost: 2, benefits: '1x ICT Phase 1 Capability' },
    { track: 'TECHNOLOGY', level: 3, cost: 3, courseTitle: 'Communication and Collaboration Tools', benefits: '+1 production capacity', productionCapacityBonus: 1, isCourseOrTool: true, wikiDescription: 'Communication and information sharing tools such as Intranet, corporate social networks, and collaboration software enable the rapid exchange of information, promoting innovation and enabling knowledge sharing within the organization.' },
    { track: 'TECHNOLOGY', level: 4, cost: 2, benefits: '$3 discount in maintenance costs', maintenanceDiscount: 3 },
    { track: 'TECHNOLOGY', level: 5, cost: 2, benefits: '-' },
    { track: 'TECHNOLOGY', level: 6, cost: 4, courseTitle: 'Data Mining Tools', benefits: '+1 production capacity', productionCapacityBonus: 1, victoryPointsBonus: 1, isCourseOrTool: true, wikiDescription: 'Data mining approaches allow you to explore, synthesize, and discover patterns and correlations among the various data captured and stored by the company in an exploratory manner, identifying previously hidden opportunities and problems.' },
    { track: 'TECHNOLOGY', level: 7, cost: 2, benefits: '1x ICT Phase 2 Capability' },
    { track: 'TECHNOLOGY', level: 8, cost: 3, benefits: '$4 discount in maintenance costs', maintenanceDiscount: 4 },
    { track: 'TECHNOLOGY', level: 9, cost: 5, courseTitle: 'Data Visualization Systems', benefits: '+2 production capacity', productionCapacityBonus: 2, victoryPointsBonus: 3, isCourseOrTool: true, wikiDescription: 'Advanced Data Visualization systems assist in the processes of understanding data and information, facilitating communication and decision-making for managers and other stakeholders.' },
  ],
  OPERATIONS: [
    { track: 'OPERATIONS', level: 0, cost: 0, benefits: '-' },
    { track: 'OPERATIONS', level: 1, cost: 2, benefits: '-' },
    { track: 'OPERATIONS', level: 2, cost: 2, benefits: '1x PROD Phase 1 Capability' },
    { track: 'OPERATIONS', level: 3, cost: 3, courseTitle: 'e-Kanban Implementation', benefits: '+1 production capacity', productionCapacityBonus: 1, isCourseOrTool: true, wikiDescription: 'The implementation of an autonomous, virtual Kanban system, through sensors and direct connection with the other machines and sectors enables an automatic inventory management, reducing costs and increasing productivity.' },
    { track: 'OPERATIONS', level: 4, cost: 2, benefits: '$3 discount in maintenance costs', maintenanceDiscount: 3 },
    { track: 'OPERATIONS', level: 5, cost: 2, benefits: '-' },
    { track: 'OPERATIONS', level: 6, cost: 4, courseTitle: 'Real-Time VSM', benefits: '$4 discount in maintenance costs', maintenanceDiscount: 4, victoryPointsBonus: 1, isCourseOrTool: true, wikiDescription: 'The development of a Value Stream Map (VSM) updated in real time with the company\'s information allows the identification of bottlenecks and waste that can be eliminated, based on data that is always up-to-date.' },
    { track: 'OPERATIONS', level: 7, cost: 2, benefits: '1x PROD Phase 2 Capability' },
    { track: 'OPERATIONS', level: 8, cost: 3, benefits: '$4 discount in maintenance costs', maintenanceDiscount: 4 },
    { track: 'OPERATIONS', level: 9, cost: 5, courseTitle: 'Big-data powered TPM', benefits: '+2 production capacity', productionCapacityBonus: 2, victoryPointsBonus: 1, isCourseOrTool: true, wikiDescription: 'The implementation of a Total Productive Maintenance (TPM) system supported by data and information from Big Data minimizes downtime by optimizing breaks for predictive maintenance, generating productivity gains.' },
  ]
};

export const TEAM_COLORS = [
  { name: 'Red Team', value: '#ef4444' },
  { name: 'Blue Team', value: '#3b82f6' },
  { name: 'Green Team', value: '#22c55e' },
  { name: 'Yellow Team', value: '#eab308' },
  { name: 'Black Team', value: '#1A202C' },
];
