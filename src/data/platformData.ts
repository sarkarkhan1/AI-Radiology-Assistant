import type {
  ModalityImageAsset,
  ModalityInfo,
  ResearchPillar,
  WorkflowStep,
} from '../types/radiology';

export const PLATFORM_PRINCIPLE = 'AI assists. Radiologists decide.';
export const HERO_HEADLINE = 'AI-assisted insight for medical imaging.';

export const RADIOLOGY_IMAGES: Record<string, ModalityImageAsset> = {
  wristXray: {
    id: 'wrist-xray',
    modalityId: 'xray',
    modalityName: 'X-ray',
    title: 'Posteroanterior (PA) Wrist Radiograph',
    viewLabel: 'Distal Radius & Carpal Alignment',
    src: '/images/radiology/wrist-xray.png',
    alt: 'De-identified posteroanterior wrist X-ray radiograph showing distal radius, ulna, carpal bones, and metacarpal bases',
    clinicalContext:
      'Representative musculoskeletal radiograph illustrating cortical bone borders and carpal joint spacing relevant to initial fracture-detection prototype research.',
    attribution: 'Michael D. Wirt, M.D. (Tripler Army Medical Center) via NIH MedPix / Open-i',
    sourceId: 'MPX2663',
    sourceUrl: 'https://openi.nlm.nih.gov/detailedresult?img=MPX2663_synpic959',
    licenseNote: 'De-identified open educational medical image (NIH NLM MedPix / Open-i)',
  },
  chestXray: {
    id: 'chest-xray',
    modalityId: 'xray',
    modalityName: 'X-ray',
    title: 'Posteroanterior (PA) Chest Radiograph',
    viewLabel: 'Thoracic Projection',
    src: '/images/radiology/chest-xray.png',
    alt: 'De-identified posteroanterior chest X-ray showing lung fields, ribs, clavicles, and mediastinal silhouette',
    clinicalContext:
      'Standard thoracic projection demonstrating lung parenchyma, rib cage, and cardiomediastinal contours.',
    attribution: 'Jeremiah R. Long, M.D. via NIH MedPix / Open-i',
    sourceId: 'MPX1271',
    sourceUrl: 'https://openi.nlm.nih.gov/detailedresult?img=MPX1271_synpic37120',
    licenseNote: 'De-identified open educational medical image (NIH NLM MedPix / Open-i)',
  },
  thoraxCt: {
    id: 'thorax-ct',
    modalityId: 'ct',
    modalityName: 'CT',
    title: 'Axial Thoracic Computed Tomography (Lung Window)',
    viewLabel: 'Cross-Sectional Axial Slice',
    src: '/images/radiology/thorax-ct.png',
    alt: 'De-identified axial chest CT slice in lung window displaying bronchial architecture, pulmonary parenchyma, and vertebral body',
    clinicalContext:
      'Cross-sectional CT slice demonstrating pulmonary parenchymal detail, airway cross-sections, and thoracic osseous structures.',
    attribution: 'Paul J. Shogan, M.D. via NIH MedPix / Open-i',
    sourceId: 'MPX1957',
    sourceUrl: 'https://openi.nlm.nih.gov/detailedresult?img=MPX1957_synpic41669',
    licenseNote: 'De-identified open educational medical image (NIH NLM MedPix / Open-i)',
  },
  brainMri: {
    id: 'brain-mri',
    modalityId: 'mri',
    modalityName: 'MRI',
    title: 'Midline Sagittal Brain MRI',
    viewLabel: 'T1-Weighted Soft-Tissue Contrast',
    src: '/images/radiology/brain-mri.png',
    alt: 'De-identified sagittal brain MRI scan showing cerebral cortex gyri, corpus callosum, brainstem, and cerebellum',
    clinicalContext:
      'High-resolution soft-tissue neuro-imaging demonstrating cortical sulci, corpus callosum, brainstem, and cerebellar anatomy.',
    attribution: 'Andrew Kung, M.D. via NIH MedPix / Open-i',
    sourceId: 'MPX1595',
    sourceUrl: 'https://openi.nlm.nih.gov/detailedresult?img=MPX1595_synpic52698',
    licenseNote: 'De-identified open educational medical image (NIH NLM MedPix / Open-i)',
  },
  mammogramMlo: {
    id: 'mammogram-mlo',
    modalityId: 'mammography',
    modalityName: 'Mammography',
    title: 'Mediolateral Oblique (MLO) Mammogram',
    viewLabel: 'Dedicated Breast Imaging Projection',
    src: '/images/radiology/mammogram-mlo.png',
    alt: 'De-identified mediolateral oblique mammography scan showing pectoral margin and fibroglandular breast tissue',
    clinicalContext:
      'Dedicated digital mammography view illustrating fibroglandular parenchyma and axillary pectoral margin evaluated in breast imaging.',
    attribution: 'Michelle D. Jardon-Aites, M.D. via NIH MedPix / Open-i',
    sourceId: 'MPX2172',
    sourceUrl: 'https://openi.nlm.nih.gov/detailedresult?img=MPX2172_synpic52744',
    licenseNote: 'De-identified open educational medical image (NIH NLM MedPix / Open-i)',
  },
  ultrasoundNeck: {
    id: 'ultrasound-neck',
    modalityId: 'ultrasound',
    modalityName: 'Ultrasound',
    title: 'Longitudinal Soft-Tissue Ultrasound',
    viewLabel: 'High-Frequency Linear Sonography',
    src: '/images/radiology/ultrasound-neck.png',
    alt: 'De-identified longitudinal diagnostic ultrasound scan showing layered soft-tissue echogenicity',
    clinicalContext:
      'Longitudinal acoustic scan demonstrating layered soft-tissue planes and depth scale calibration typical of clinical sonography.',
    attribution: 'Michael Krasnokutsky, M.D. via NIH MedPix / Open-i',
    sourceId: 'MPX2044',
    sourceUrl: 'https://openi.nlm.nih.gov/detailedresult?img=MPX2044_synpic20018',
    licenseNote: 'De-identified open educational medical image (NIH NLM MedPix / Open-i)',
  },
};

export const GALLERY_IMAGES: ModalityImageAsset[] = [
  RADIOLOGY_IMAGES.wristXray,
  RADIOLOGY_IMAGES.chestXray,
  RADIOLOGY_IMAGES.thoraxCt,
  RADIOLOGY_IMAGES.brainMri,
  RADIOLOGY_IMAGES.mammogramMlo,
  RADIOLOGY_IMAGES.ultrasoundNeck,
];

export const MODALITIES: ModalityInfo[] = [
  {
    id: 'xray',
    name: 'X-ray',
    fullName: 'Projection Radiography (X-ray)',
    status: 'Initial Prototype Target',
    shortDescription:
      'Commonly used to examine bones, joints, and the chest. Planned as the starting point for narrow, clearly defined research.',
    clinicalUse:
      'Projection radiography captures two-dimensional attenuation images of dense and soft anatomical structures, supporting initial trauma assessment, skeletal evaluation, and thoracic review.',
    potentialTasks: [
      'Initial research prototype target: flagging suspected fractures in a selected anatomical region',
      'Possible future separate project: identifying selected chest X-ray abnormalities',
      'Highlighting localized regions of interest for radiologist verification',
    ],
    validationRequirements:
      'Requires legally usable, properly labeled multi-view datasets, anatomical-region specificity, and independent evaluation on unseen cases before any clinical consideration.',
    scopeNote:
      'The first planned research prototype focuses narrowly on X-ray fracture detection for educational and research evaluation only — not for clinical diagnosis.',
    primaryImage: RADIOLOGY_IMAGES.wristXray,
    secondaryImage: RADIOLOGY_IMAGES.chestXray,
  },
  {
    id: 'ct',
    name: 'CT',
    fullName: 'Computed Tomography (CT)',
    status: 'Proposed Research',
    shortDescription:
      'Cross-sectional volumetric imaging used to examine internal organs, vessels, bone detail, and acute injuries.',
    clinicalUse:
      'CT reconstructs axial and multi-planar slices from X-ray projections, providing detailed anatomical geometry across the head, chest, abdomen, and musculoskeletal system.',
    potentialTasks: [
      'Proposed future task: identifying selected findings in specific body regions (such as selected brain CT findings)',
      'Proposed structured volumetric region highlighting across slice series',
      'Consistent quantitative measurements for narrowly scoped, validated tasks',
    ],
    validationRequirements:
      'Requires 3D/slice-level expert annotation, evaluation across varied scanner protocols and slice thicknesses, and separate multi-center validation.',
    scopeNote:
      'Not yet implemented. Any CT module will be developed and validated independently of X-ray models.',
    primaryImage: RADIOLOGY_IMAGES.thoraxCt,
  },
  {
    id: 'mri',
    name: 'MRI',
    fullName: 'Magnetic Resonance Imaging (MRI)',
    status: 'Proposed Research',
    shortDescription:
      'High-contrast imaging of soft tissues, brain, spine, joints, and neurovascular structures without ionizing radiation.',
    clinicalUse:
      'MRI utilizes magnetic fields and radiofrequency pulses across sequences (such as T1, T2, and FLAIR) to differentiate soft-tissue pathology.',
    potentialTasks: [
      'Proposed future task: flagging selected abnormalities in validated MRI workflows',
      'Proposed sequence-aware region highlighting for radiologist inspection',
      'Supporting structured preliminary measurement documentation where validated',
    ],
    validationRequirements:
      'Must account for sequence heterogeneity, vendor-specific signal characteristics, motion artifacts, and strict cohort validation.',
    scopeNote:
      'Proposed research direction only. Sequence-specific models cannot be generalized from other modalities.',
    primaryImage: RADIOLOGY_IMAGES.brainMri,
  },
  {
    id: 'mammography',
    name: 'Mammography',
    fullName: 'Digital Mammography',
    status: 'Proposed Research',
    shortDescription:
      'Specialized low-dose X-ray imaging dedicated to breast cancer screening and diagnostic breast assessment.',
    clinicalUse:
      'High-resolution craniocaudal (CC) and mediolateral oblique (MLO) views are reviewed by specialized radiologists to detect subtle calcifications and soft-tissue densities.',
    potentialTasks: [
      'Proposed future task: flagging suspicious regions for dedicated radiologist review',
      'Proposed bilateral and prior-study comparison support',
      'Structured preliminary annotation for screening workflow research',
    ],
    validationRequirements:
      'Demands rigorous sensitivity/specificity calibration across breast density subgroups, multi-reader clinical evaluation, and strict regulatory review.',
    scopeNote:
      'Proposed future research project. Requires dedicated clinical collaboration and separate validation.',
    primaryImage: RADIOLOGY_IMAGES.mammogramMlo,
  },
  {
    id: 'ultrasound',
    name: 'Ultrasound',
    fullName: 'Diagnostic Ultrasound (Sonography)',
    status: 'Future Exploration',
    shortDescription:
      'Real-time acoustic imaging considered as a possible future research area for carefully selected use cases.',
    clinicalUse:
      'Ultrasound uses high-frequency sound waves for dynamic soft-tissue, vascular, abdominal, and point-of-care evaluation without ionizing radiation.',
    potentialTasks: [
      'Possible future exploration: standardized image-quality and view-completeness checks',
      'Possible future exploration: targeted measurement assistance in selected validated protocols',
    ],
    validationRequirements:
      'High operator dependency and probe-orientation variability require prospective workflow studies and strict frame-quality criteria.',
    scopeNote:
      'Long-term exploratory area only; no ultrasound model development is scheduled in initial phases.',
    primaryImage: RADIOLOGY_IMAGES.ultrasoundNeck,
  },
];

export const TECHNICAL_PIPELINE_STEPS: WorkflowStep[] = [
  {
    stepNumber: 1,
    id: 'image-input',
    title: 'Medical Image Input',
    shortLabel: 'Input',
    summary:
      'An authorized healthcare user submits a supported medical imaging study or single-modality scan within an access-controlled environment.',
    inputs: 'Supported medical imaging format (e.g., standardized radiological study metadata and pixel data).',
    safeguards: 'Role-based authorization check, encrypted transit, and modality scope verification.',
    output: 'Ingested study queued for automated pre-analysis compatibility screening.',
    clinicalResponsibility: 'Authorized clinical or research staff initiate study submission.',
  },
  {
    stepNumber: 2,
    id: 'quality-checks',
    title: 'Image Quality & Compatibility Checks',
    shortLabel: 'Quality Check',
    summary:
      'Before any model runs, the pipeline checks file integrity, modality match, anatomical orientation, and minimum image quality.',
    inputs: 'Ingested study headers, resolution parameters, and pixel distribution.',
    safeguards: 'Incomplete, corrupted, unsupported, or out-of-scope studies are flagged and withheld from inference.',
    output: 'Compatibility status pass/fail notice with explicit reason codes if unsuitable.',
    clinicalResponsibility: 'Prevents silent model failures on degraded or mismatched scans.',
  },
  {
    stepNumber: 3,
    id: 'task-analysis',
    title: 'Task-Specific AI Analysis',
    shortLabel: 'Model Analysis',
    summary:
      'The verified study is routed exclusively to the specialized model trained and validated for that exact modality and clinical task.',
    inputs: 'Pre-checked image study matching the target model’s validated input specification.',
    safeguards: 'Strict separation between modality models; no single model attempts general diagnosis.',
    output: 'Raw task-specific model predictions paired with model version identifier.',
    clinicalResponsibility: 'System tracks exact model version and operating parameters.',
  },
  {
    stepNumber: 4,
    id: 'abnormality-id',
    title: 'Potential Abnormality Identification',
    shortLabel: 'Localization',
    summary:
      'Where supported and validated, the model classifies selected findings, localizes suspicious regions, or computes structured measurements.',
    inputs: 'Model feature maps and task-specific decision thresholds.',
    safeguards: 'Outputs are explicitly framed as candidate findings rather than confirmed diagnoses.',
    output: 'Candidate region coordinates, classification flags, or structured measurements.',
    clinicalResponsibility: 'Subtle or unlisted conditions outside model scope remain under radiologist review.',
  },
  {
    stepNumber: 5,
    id: 'visualization',
    title: 'Visualization of Model Output',
    shortLabel: 'Overlay View',
    summary:
      'Where validated, visual overlays or region markers highlight the image areas that contributed most strongly to the model output.',
    inputs: 'Candidate localization coordinates or saliency attribution overlays.',
    safeguards: 'Overlays remain toggleable so the original unobstructed medical image is always primary.',
    output: 'Non-destructive visual layer rendered over the reference scan.',
    clinicalResponsibility: 'Radiologists inspect the unmodified original scan alongside visual markers.',
  },
  {
    stepNumber: 6,
    id: 'preliminary-review',
    title: 'Preliminary Findings for Professional Review',
    shortLabel: 'Clinical Review',
    summary:
      'Preliminary structured findings, calibrated uncertainty indicators (where available), and model limitations are presented to a qualified radiologist.',
    inputs: 'Structured candidate findings, uncertainty bounds, and scope limitations.',
    safeguards: 'Mandatory human-in-the-loop review; final clinical report requires professional sign-off.',
    output: 'Auditable preliminary summary ready for radiologist correction, acceptance, or rejection.',
    clinicalResponsibility: 'Qualified radiologists retain full diagnostic and clinical authority.',
  },
];

export const END_TO_END_WORKFLOW: WorkflowStep[] = [
  {
    stepNumber: 1,
    id: 'authorized-upload',
    title: 'Authorized User Uploads Supported Study',
    shortLabel: 'Authorized Upload',
    summary:
      'In the future clinical-support application, an authenticated radiology professional or authorized technologist uploads a supported study.',
    inputs: 'Supported imaging study within a role-based access session.',
    safeguards: 'Authentication, access control, and privacy/data-retention enforcement.',
    output: 'Study registered in an auditable session queue.',
    clinicalResponsibility: 'Only authorized healthcare or research personnel may submit studies.',
  },
  {
    stepNumber: 2,
    id: 'suitability-check',
    title: 'System Verifies Suitability & Quality',
    shortLabel: 'Suitability Check',
    summary:
      'The platform verifies file compatibility, anatomical region, image quality, and whether a validated task-specific model exists for the study.',
    inputs: 'Study metadata and image quality metrics.',
    safeguards: 'Automatic rejection/flagging of incomplete or unsupported imaging modalities.',
    output: 'Verified study readiness or clear rejection notice.',
    clinicalResponsibility: 'Users are notified immediately when a scan falls outside supported parameters.',
  },
  {
    stepNumber: 3,
    id: 'specialized-inference',
    title: 'Relevant Task-Specific Model Analyzes Scan',
    shortLabel: 'Task-Specific AI',
    summary:
      'The appropriate modality- and task-specific model analyzes the image under logged version control.',
    inputs: 'Validated input image matching model training constraints.',
    safeguards: 'Isolated single-task scope; versioned execution log.',
    output: 'Model inference record tied to exact model version.',
    clinicalResponsibility: 'Transparent model scope prevents over-claiming across unrelated diseases.',
  },
  {
    stepNumber: 4,
    id: 'highlight-findings',
    title: 'Potential Findings & Regions Highlighted',
    shortLabel: 'Region Markers',
    summary:
      'Where supported and validated, potential abnormalities are flagged, localized with markers or overlays, and accompanied by relevant measurements.',
    inputs: 'Model localization and classification outputs.',
    safeguards: 'Visualizations can be toggled on and off without altering source pixels.',
    output: 'Non-destructive overlay markers for rapid attention guidance.',
    clinicalResponsibility: 'Visual overlays guide attention; they do not replace systematic image reading.',
  },
  {
    stepNumber: 5,
    id: 'preliminary-result',
    title: 'Preliminary Result Presented with Limitations',
    shortLabel: 'Preliminary Summary',
    summary:
      'A preliminary finding summary is generated alongside appropriately calibrated uncertainty information and explicit model limitations.',
    inputs: 'Structured candidate outputs and documented scope boundaries.',
    safeguards: 'Explicit non-diagnostic labeling on all preliminary AI outputs.',
    output: 'Structured draft summary prepared for clinical assessment.',
    clinicalResponsibility: 'Clear presentation of uncertainty helps prevent automation bias.',
  },
  {
    stepNumber: 6,
    id: 'radiologist-review',
    title: 'Qualified Radiologist Reviews Images & Output',
    shortLabel: 'Radiologist Review',
    summary:
      'A qualified radiologist inspects the original medical images, compares any AI highlights, and evaluates findings in clinical context.',
    inputs: 'Original study, patient clinical history (in clinical systems), and preliminary AI output.',
    safeguards: 'Unmodified primary images always remain accessible for independent reading.',
    output: 'Professional clinical assessment.',
    clinicalResponsibility: 'Clinical judgment rests entirely with the qualified healthcare professional.',
  },
  {
    stepNumber: 7,
    id: 'clinical-approval',
    title: 'Professional Makes & Approves Interpretation',
    shortLabel: 'Clinical Decision',
    summary:
      'The radiologist accepts, modifies, or dismisses preliminary AI notes and authorizes the final clinical interpretation.',
    inputs: 'Radiologist edits, annotations, and clinical decision.',
    safeguards: 'No report can be finalized automatically by the software.',
    output: 'Clinically approved radiology report.',
    clinicalResponsibility: 'AI assists. Radiologists decide.',
  },
  {
    stepNumber: 8,
    id: 'record-audit',
    title: 'Auditable Record Management',
    shortLabel: 'Audit & Archive',
    summary:
      'Authorized users save and retrieve studies, reviewed reports, and model version audit trails under institutional privacy and retention rules.',
    inputs: 'Finalized report, model version metadata, and timestamped action log.',
    safeguards: 'Encryption, role-based access, and immutable audit history.',
    output: 'Traceable institutional study record.',
    clinicalResponsibility: 'Supports clinical governance, safety monitoring, and regulatory traceability.',
  },
];

export const RESEARCH_PILLARS: ResearchPillar[] = [
  {
    id: 'provenance',
    code: 'RV-01',
    title: 'Dataset Provenance & Permitted Use',
    summary:
      'Models are only developed using datasets whose licensing, institutional permissions, ethical governance, and patient privacy protections explicitly permit the intended research or clinical use.',
    criteria: [
      'Documented dataset origin, acquisition period, and institutional approval status',
      'Verification of de-identification and compliance with applicable data-protection frameworks',
      'Explicit licensing checks distinguishing academic/research prototypes from commercial or clinical use',
    ],
    evidenceStatus: 'Placeholder — Dataset Registry Pending Prototype Selection',
  },
  {
    id: 'annotation',
    code: 'RV-02',
    title: 'Data Preparation & Reference Annotation',
    summary:
      'High-quality reference labels are essential to reliable supervision. Labels should reflect verified radiological truth rather than noisy automated text extraction alone.',
    criteria: [
      'Defined clinical inclusion/exclusion criteria and artifact screening',
      'Reference-standard labeling protocols involving qualified radiology readers where applicable',
      'Strict patient-level splitting so images from the same individual never cross train/test boundaries',
    ],
    evidenceStatus: 'Placeholder — Annotation Protocol Under Design',
  },
  {
    id: 'development',
    code: 'RV-03',
    title: 'Task-Specific Model Development',
    summary:
      'Each imaging modality and clinical question requires a dedicated model scoped to defined anatomical views and acquisition parameters.',
    criteria: [
      'Narrow initial prototype scope (e.g., selected X-ray fracture detection) prior to expansion',
      'Reproducible training configurations, random seeds, and hyperparameter logs',
      'Separate, dedicated training and validation splits held strictly isolated from test cohorts',
    ],
    evidenceStatus: 'Placeholder — Initial Prototype Architecture In Planning',
  },
  {
    id: 'internal-eval',
    code: 'RV-04',
    title: 'Internal Evaluation on Unseen Data',
    summary:
      'Models are first evaluated on held-out internal test sets not touched during training or threshold tuning, stratified across key clinical subgroups.',
    criteria: [
      'Evaluation across age groups, sex, anatomical sub-regions, and image-quality strata',
      'Failure-case analysis examining false negatives and false positives with clinical reviewers',
      'Baseline comparison against documented reference standards without selective reporting',
    ],
    evidenceStatus: 'Placeholder — No Internal Empirical Metrics Available Yet',
  },
  {
    id: 'external-val',
    code: 'RV-05',
    title: 'Independent External Validation',
    summary:
      'Before any clinical-support claim can be made, models must undergo external validation on independent cohorts from separate institutions, populations, and scanner vendors.',
    criteria: [
      'Multi-site evaluation testing generalization across different X-ray/CT/MRI hardware',
      'Prospective workflow testing where appropriate before clinical deployment',
      'Independent clinical safety and regulatory assessment per target jurisdiction',
    ],
    evidenceStatus: 'Placeholder — External Multi-Site Studies Not Yet Initiated',
  },
  {
    id: 'limitations',
    code: 'RV-06',
    title: 'Known Limitations & Intended Use Boundaries',
    summary:
      'Transparent reporting of what a model cannot do is as important as reporting where it performs well.',
    criteria: [
      'Explicitly defined supported views, patient populations, and excluded edge cases',
      'Clear communication that absent flags do not rule out pathology',
      'Visible uncertainty indicators and documented failure modes (motion, implants, low contrast)',
    ],
    evidenceStatus: 'Active Design Requirement Across All Planned Phases',
  },
  {
    id: 'monitoring',
    code: 'RV-07',
    title: 'Model Versioning & Post-Deployment Monitoring',
    summary:
      'Every model inference must be traceable to an immutable version record, supported by ongoing drift detection and clinical feedback monitoring.',
    criteria: [
      'Immutable model version identifiers stored alongside every preliminary summary',
      'Monitoring for input distribution shift when scanner software or protocols change',
      'Structured safety reporting and change-control governance for model updates',
    ],
    evidenceStatus: 'Planned Architecture for Authenticated Clinical Phase',
  },
];

export const SAFETY_PRINCIPLES = [
  {
    title: 'Clinical Support, Never Autonomous Diagnosis',
    description:
      'AI Radiology Assistant is designed exclusively to support qualified healthcare professionals. Outputs are preliminary aids and are never presented as confirmed diagnoses.',
  },
  {
    title: 'Narrow, Validated Scope Per Model',
    description:
      'No single model interprets every imaging modality or disease. Each model is strictly limited to its specified, tested anatomical task and input requirements.',
  },
  {
    title: 'Evidence Before Clinical Claims',
    description:
      'Proposed capabilities remain hypotheses until developed, internally evaluated, externally validated, and reviewed against applicable medical-device regulations.',
  },
  {
    title: 'Privacy, Security & Auditability',
    description:
      'Future clinical workflows require consent verification, encryption, role-based access control, data-retention governance, and complete audit trails.',
  },
];
