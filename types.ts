
export interface DataItem {
  label: string;
  value: string;
  isRtl?: boolean;
}

export interface DocumentItem {
  name: string;
  url: string;
}

export interface Section {
  id: string;
  title: string;
  subtitle: string;
  items: DataItem[];
  type: 'rows' | 'pills';
}

export interface ValueItem {
  title: string;
  description: string;
}

export interface BusinessService {
  name: string;
  description: string;
}

export interface BusinessSector {
  title: string;
  description: string;
  services: BusinessService[];
}

export interface CompanyData {
  registry: Section;
  contact: Section;
  subscriptions: Section;
  social: Section;
  activities: Section;
  documents: {
    title: string;
    items: DocumentItem[];
  };
  profile: {
    name: string;
    tagline: string;
    description: string;
    goal: string;
    vision: string;
    message: string;
    mission: string;
    story: string;
    values?: ValueItem[];
    philosophy?: string;
    ambition?: string;
    vision2030?: string;
    founderWord?: string;
    businessSectors?: BusinessSector[];
  };
  ecommerce?: Section;
  nationalAddress?: Section;
  bankAccount?: Section;
}

export interface ToastMessage {
  id: number;
  message: string;
}
