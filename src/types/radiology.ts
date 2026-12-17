export type CapabilityStatus =
  | 'Initial Prototype Target'
  | 'Proposed Research'
  | 'Future Exploration'
  | 'Planned Architecture';

export type ModalityId = 'xray' | 'ct' | 'mri' | 'mammography' | 'ultrasound';

export interface ModalityImageAsset {
  id: string;
  modalityId: ModalityId;
  modalityName: string;
  title: string;
  viewLabel: string;
  src: string;
  alt: string;
  clinicalContext: string;
  attribution: string;
  sourceId: string;
  sourceUrl: string;
  licenseNote: string;
}

export interface ModalityInfo {
  id: ModalityId;
  name: string;
  fullName: string;
  status: CapabilityStatus;
  shortDescription: string;
  clinicalUse: string;
  potentialTasks: string[];
  validationRequirements: string;
  scopeNote: string;
  primaryImage: ModalityImageAsset;
  secondaryImage?: ModalityImageAsset;
}

export interface WorkflowStep {
  stepNumber: number;
  id: string;
  title: string;
  shortLabel: string;
  summary: string;
  inputs: string;
  safeguards: string;
  output: string;
  clinicalResponsibility: string;
}

export interface ResearchPillar {
  id: string;
  code: string;
  title: string;
  summary: string;
  criteria: string[];
  evidenceStatus: string;
}
