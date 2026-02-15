
'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { subjects } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";
import { useRouter, useParams, notFound } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import { useEffect, useState } from "react";
import { Student } from "@/lib/types";
import { ArrowLeft } from "lucide-react";
import { students as defaultStudents } from "@/lib/initial-students";

const STORAGE_KEY = 'students_data';

const formSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  username: z.string().min(2, {
    message: "Username must be at least 2 characters.",
  }),
  password: z.string().optional(),
  email: z.string().email(),
  phone: z.string(),
  address: z.string(),
  course: z.string(),
  dateOfBirth: z.string(),
  profileImage: z.string().url(),
  feeDetails: z.object({
      total: z.coerce.number(),
      paid: z.coerce.number(),
  }),
  marks: z.array(z.object({
      subjectId: z.string(),
      ia1: z.coerce.number().min(0).max(100).nullable(),
      ia2: z.coerce.number().min(0).max(100).nullable(),
      semester: z.coerce.number().min(0).max(100).nullable(),
  })),
  attendance: z.array(z.object({
      subjectId: z.string(),
      percentage: z.coerce.number().min(0).max(100),
  }))
});

export default function EditStudentPage() {
  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const studentId = params.studentId as string;

  const [student, setStudent] = useState<Student | null>(null);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  
  useEffect(() => {
    let students: Student[] = [];
    try {
        const storedStudents = sessionStorage.getItem(STORAGE_KEY);
        if (storedStudents) {
            students = JSON.parse(storedStudents);
        } else {
            students = defaultStudents;
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(defaultStudents));
        }
    } catch (e) {
        console.error("Could not parse students from session storage", e);
        students = defaultStudents;
    }
    
    setAllStudents(students);
    const studentToEdit = students.find(s => s.id === studentId);
    
    if (studentToEdit) {
      setStudent(studentToEdit);
    } else {
      notFound();
    }
  }, [studentId]);


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {},
  });

  useEffect(() => {
    if (student) {
      // Ensure marks for all subjects exist, even if they are new
      const studentMarks = subjects.map(subject => {
        const existingMark = student.marks.find(m => m.subjectId === subject.id);
        return existingMark || { subjectId: subject.id, ia1: null, ia2: null, semester: null };
      });
      
      const studentAttendance = subjects.flatMap(s => {
          const baseId = s.id;
          const labId = `${s.id}_lab`;
          
          const existingAttendance = student.attendance.find(a => a.subjectId === baseId);
          const items = [existingAttendance || { subjectId: baseId, percentage: 0 }];

          if (s.hasLab) {
              const existingLabAttendance = student.attendance.find(a => a.subjectId === labId);
              items.push(existingLabAttendance || { subjectId: labId, percentage: 0 });
          }
          return items;
      });


      form.reset({
        name: student.name,
        username: student.username,
        password: '', // Leave password blank for security
        email: student.email,
        phone: student.phone,
        address: student.address,
        course: student.course,
        dateOfBirth: student.dateOfBirth,
        profileImage: student.profileImage,
        feeDetails: {
          total: student.feeDetails.total,
          paid: student.feeDetails.paid,
        },
        marks: studentMarks,
        attendance: studentAttendance,
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [student]);


  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!student) return;

    const updatedStudent: Student = {
      ...student,
      ...values,
      // Only update password if a new one was entered
      password: values.password ? values.password : student.password,
      marks: values.marks.map(m => ({
          ...m,
          ia1: m.ia1 ?? null,
          ia2: m.ia2 ?? null,
          semester: m.semester ?? null,
        })),
      feeDetails: {
        ...values.feeDetails,
        due: values.feeDetails.total - values.feeDetails.paid,
      },
      feeStatus: values.feeDetails.paid >= values.feeDetails.total ? 'Paid' : 'Due',
    };
    
    const updatedStudents = allStudents.map(s => s.id === studentId ? updatedStudent : s);
    
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(updatedStudents));
        toast({
            title: "Student Updated",
            description: `${values.name}'s details have been updated successfully.`,
        });
        router.push("/admin/dashboard");
    } catch (e) {
        console.error("Failed to update student in session storage", e);
        toast({
            title: "Error",
            description: "Could not save the updated student details.",
            variant: "destructive"
        });
    }
  }

  if (!student) {
    return (
        <div className="flex items-center justify-center h-screen">
            <p>Loading student data...</p>
        </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle>Edit Student: {student.name}</CardTitle>
                <CardDescription>Update the details for the student below.</CardDescription>
            </div>
            <Button variant="outline" onClick={() => router.back()}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
            </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="space-y-4">
                <h3 className="text-lg font-medium">Personal & Login Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={form.control} name="name" render={({ field }) => (
                        <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="John Doe" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="email" render={({ field }) => (
                        <FormItem><FormLabel>Email Address</FormLabel><FormControl><Input placeholder="john.d@university.edu" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="username" render={({ field }) => (
                        <FormItem><FormLabel>Username</FormLabel><FormControl><Input placeholder="johndoe" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="password" render={({ field }) => (
                        <FormItem>
                            <FormLabel>New Password</FormLabel>
                            <FormControl><Input type="password" placeholder="Leave blank to keep current password" {...field} value={field.value ?? ''} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )} />
                    <FormField control={form.control} name="phone" render={({ field }) => (
                        <FormItem><FormLabel>Phone Number</FormLabel><FormControl><Input placeholder="123-456-7890" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="address" render={({ field }) => (
                        <FormItem><FormLabel>Address</FormLabel><FormControl><Input placeholder="123 University Lane" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="course" render={({ field }) => (
                        <FormItem><FormLabel>Course</FormLabel><FormControl><Input placeholder="Computer Science" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="dateOfBirth" render={({ field }) => (
                        <FormItem><FormLabel>Date of Birth</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
            </div>

            <Separator />
            
            <div className="space-y-4">
                <h3 className="text-lg font-medium">Fee Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={form.control} name="feeDetails.total" render={({ field }) => (
                        <FormItem><FormLabel>Total Fees</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="feeDetails.paid" render={({ field }) => (
                        <FormItem><FormLabel>Fees Paid</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
            </div>

            <Separator />

             <div className="space-y-4">
                <h3 className="text-lg font-medium text-primary">Academic Marks</h3>
                <div className="space-y-6">
                    {subjects.map((subject, subjectIndex) => (
                        <div key={subject.id} className="p-4 border rounded-lg">
                            <h4 className="font-semibold mb-4 text-primary">{subject.name}</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <FormField control={form.control} name={`marks.${subjectIndex}.ia1`} render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>IA-1 Marks</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                min="0"
                                                max="100"
                                                placeholder="Pending"
                                                {...field}
                                                value={field.value ?? ''}
                                                onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                                <FormField control={form.control} name={`marks.${subjectIndex}.ia2`} render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>IA-2 Marks</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                min="0"
                                                max="100"
                                                placeholder="Pending"
                                                {...field}
                                                value={field.value ?? ''}
                                                onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                                <FormField control={form.control} name={`marks.${subjectIndex}.semester`} render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Semester Marks</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                min="0"
                                                max="100"
                                                placeholder="Pending"
                                                {...field}
                                                value={field.value ?? ''}
                                                onChange={e => field.onChange(e.target.value === '' ? null : Number(e.target.value))}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <Separator />

            <div className="space-y-4">
                <h3 className="text-lg font-medium">Attendance</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {form.getValues('attendance')?.map((att, index) => {
                         const isLab = att.subjectId.endsWith('_lab');
                         const baseId = isLab ? att.subjectId.slice(0, -4) : att.subjectId;
                         const subject = subjects.find(s => s.id === baseId);
                         if (!subject) return null;
                         const label = `${subject?.name}${isLab ? ' (Lab)' : ''}`;
                        return (
                        <FormField key={att.subjectId} control={form.control} name={`attendance.${index}.percentage`} render={({ field }) => (
                            <FormItem>
                                <FormLabel>{label}</FormLabel>
                                <FormControl><Input type="number" min="0" max="100" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        )
                    })}
                </div>
            </div>

            <Button type="submit" size="lg" className="w-full md:w-auto">Update Student</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

    