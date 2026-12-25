
export interface Student {
  id: string;
  name: string;
  grade: string;
  subjects: string[];
  mastery: number | null;
  status: 'active' | 'inactive';
}
