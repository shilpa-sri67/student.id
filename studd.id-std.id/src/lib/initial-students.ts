
import type { Student } from './types';

export const students: Student[] = [
  {
    id: "STU001",
    name: "Alice Johnson",
    username: "alicej",
    password: "password",
    profileImage: "https://images.unsplash.com/photo-1619431667975-e93b820cde63?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw5fHxzdHVkZW50JTIwcG9ydHJhaXR8ZW58MHx8fHwxNzY0NDEzMjU5fDA&ixlib=rb-4.1.0&q=80&w=1080",
    course: "Computer Science",
    dateOfBirth: "2003-05-15",
    email: "alice.j@university.edu",
    phone: "123-456-7890",
    address: "123 Maple Street, Anytown",
    marks: [
      { subjectId: "dadv", ia1: 85, ia2: 90, semester: 88 },
      { subjectId: "daa", ia1: 78, ia2: 82, semester: 80 },
      { subjectId: "dbms", ia1: 92, ia2: 88, semester: 90 },
      { subjectId: "os", ia1: 75, ia2: 80, semester: 77 },
      { subjectId: "cn", ia1: 88, ia2: 92, semester: 90 },
      { subjectId: "oop", ia1: 95, ia2: 91, semester: 93 },
      { subjectId: "psm", ia1: 82, ia2: 85, semester: 83 },
    ],
    attendance: [
        { subjectId: "dadv", percentage: 95 },
        { subjectId: "dadv_lab", percentage: 71 },
        { subjectId: "daa", percentage: 85 },
        { subjectId: "dbms", percentage: 92 },
        { subjectId: "dbms_lab", percentage: 88 },
        { subjectId: "os", percentage: 68 },
        { subjectId: "cn", percentage: 91 },
        { subjectId: "oop", percentage: 96 },
        { subjectId: "oop_lab", percentage: 100 },
        { subjectId: "psm", percentage: 82 },
    ],
    feeStatus: "Due",
    feeDetails: {
      total: 200000,
      paid: 0,
      due: 200000,
    },
  }
];
