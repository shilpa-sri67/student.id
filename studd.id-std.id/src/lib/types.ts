export interface Subject {
  id: string;
  name: string;
  hasLab: boolean;
  handwritingFont?: boolean;
}

export interface Mark {
  subjectId: string;
  ia1: number | null;
  ia2: number | null;
  semester: number | null;
}

export interface Attendance {
  subjectId:string;
  percentage: number;
}

export interface Student {
  docId?: string; // Kept for potential future database use
  id: string;
  name: string;
  username: string;
  password?: string;
  profileImage: string;
  course: string;
  dateOfBirth: string;
  email: string;
  phone: string;
  address: string;
  marks: Mark[];
  attendance: Attendance[];
  feeStatus: 'Paid' | 'Due' | 'Overdue';
  feeDetails: {
    total: number;
    paid: number;
    due: number;
  };
}

export type StudentDataEntry = Student;

export interface Admin {
  id: string;
  username: string;
  password?: string;
}
