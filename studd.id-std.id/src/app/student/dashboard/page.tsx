
'use client';

import { subjects } from "@/lib/data";
import { IdCard } from "@/components/student/id-card";
import { Marksheet } from "@/components/student/marksheet";
import { FeeStatusCard } from "@/components/student/fee-status-card";
import { AttendanceChart } from "@/components/student/attendance-chart";
import { motion } from "framer-motion";
import { useEffect, useState, useMemo } from "react";
import { Student } from "@/lib/types";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { Header } from "@/components/header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { students as defaultStudents } from "@/lib/initial-students";

const LOGGED_IN_STUDENT_KEY = 'loggedInStudent';
const STORAGE_KEY = 'students_data';

export default function StudentDashboardPage() {
  const [student, setStudent] = useState<Student | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  const loadStudentData = () => {
    const loggedInUsername = sessionStorage.getItem(LOGGED_IN_STUDENT_KEY);
    if (!loggedInUsername) {
      router.push('/login');
      return;
    }
    
    let students: Student[] = [];
    const storedData = sessionStorage.getItem(STORAGE_KEY);
    if (storedData) {
      try {
        students = JSON.parse(storedData);
      } catch (e) {
        console.error("Could not parse students from session storage", e);
        students = defaultStudents;
      }
    } else {
      students = defaultStudents;
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(defaultStudents));
    }
    
    const currentStudent = students.find(s => s.username === loggedInUsername);
    if (currentStudent) {
      setStudent(currentStudent);
    } else {
      toast({
        title: "Error",
        description: "Could not find your student data.",
        variant: "destructive"
      });
      sessionStorage.removeItem(LOGGED_IN_STUDENT_KEY);
      router.push('/login');
    }
  };

  useEffect(() => {
    loadStudentData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lowAttendanceSubjects = useMemo(() => {
    if (!student) return [];
    return student.attendance
      .filter(att => att.percentage < 75)
      .map(att => {
        const isLab = att.subjectId.endsWith('_lab');
        const baseId = isLab ? att.subjectId.slice(0, -4) : att.subjectId;
        const subjectDetails = subjects.find(s => s.id === baseId);
        return {
            name: `${subjectDetails?.name || 'Unknown Subject'}${isLab ? ' (Lab)' : ''}`,
            percentage: att.percentage,
        }
      });
  }, [student]);

  const handleFeeUpdate = (newPaidAmount: number) => {
    if (!student) return;

    const updatedStudent: Student = {
      ...student,
      feeDetails: {
        ...student.feeDetails,
        paid: newPaidAmount,
        due: student.feeDetails.total - newPaidAmount,
      },
      feeStatus: newPaidAmount >= student.feeDetails.total ? 'Paid' : 'Due'
    };

    const storedData = sessionStorage.getItem(STORAGE_KEY);
    if (storedData) {
      let students: Student[] = JSON.parse(storedData);
      const studentIndex = students.findIndex(s => s.id === student.id);
      if (studentIndex !== -1) {
        students[studentIndex] = updatedStudent;
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(students));
        setStudent(updatedStudent); // Update local state to reflect change immediately
      }
    }
  };


  if (!student) {
    return (
        <div className="flex items-center justify-center h-screen w-full">
            <p>Loading student data...</p>
        </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.3,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <>
      <Header userName={student.name || "Student"} />
       <main className="container mx-auto p-4 md:p-8 space-y-8">
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-8">
          {lowAttendanceSubjects.length > 0 && (
            <motion.div variants={itemVariants}>
                <Alert variant="destructive" className="max-w-4xl mx-auto animate-pulse">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Low Attendance Warning!</AlertTitle>
                  <AlertDescription>
                    Your attendance is below 75% in: {lowAttendanceSubjects.map(s => s.name).join(', ')}. Please consult with your advisor.
                  </AlertDescription>
              </Alert>
            </motion.div>
          )}
          
          <motion.div variants={itemVariants}>
            <IdCard student={student} />
          </motion.div>

          <motion.div variants={itemVariants} className="w-full max-w-4xl mx-auto">
            <FeeStatusCard student={student} onFeeUpdate={handleFeeUpdate} />
          </motion.div>

          <motion.div variants={itemVariants} className="w-full max-w-4xl mx-auto">
            <Marksheet marks={student.marks} subjects={subjects} />
          </motion.div>
          
          <motion.div variants={itemVariants} className="w-full max-w-4xl mx-auto">
            <AttendanceChart attendance={student.attendance} subjects={subjects} />
          </motion.div>
        </motion.div>
      </main>
    </>
  );
}
