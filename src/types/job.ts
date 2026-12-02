export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract' | 'Internship';

export type ExperienceLevel = 'Entry' | 'Mid' | 'Senior' | 'Staff' | 'Lead';

export type WorkplaceType = 'Remote' | 'Hybrid' | 'Onsite';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'SGD';

export interface Job {
  id: string;
  title: string;
  company: string;
  companyInitials: string;
  companyColor: string;
  location: string;
  employmentType: EmploymentType;
  experienceLevel: ExperienceLevel;
  experienceYears: string;
  salaryMin: number;
  salaryMax: number;
  currency: CurrencyCode;
  skills: string[];
  description: string;
  responsibilities: string[];
  requirements: string[];
  postedAt: string;
  workplaceType: WorkplaceType;
}

export interface SavedJobRecord {
  jobId: string;
  savedAt: string;
  job: Job;
}

export type PendingActionType = 'SAVE_JOB' | 'UNSAVE_JOB';

export interface PendingAction {
  id: string;
  type: PendingActionType;
  jobId: string;
  job?: Job;
  createdAt: string;
  retryCount: number;
}
