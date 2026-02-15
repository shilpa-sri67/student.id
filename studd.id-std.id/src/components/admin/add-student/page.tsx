'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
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
import { subjects, students as initialStudents } from "@/lib/data";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import { StudentDataEntry } from "@/lib/types";

const STORAGE_KEY = 'students_data';

const formSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  username: z.string().min(2, {
    message: "Username must be at least 2 characters.",
  }),
  password: z.string().min(6, {
      message: "Password must be at least 6 characters.",
  }),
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
      score: z.coerce.number().min(0).max(100),
  })),
  attendance: z.array(z.object({
      subjectId: z.string(),
      percentage: z.coerce.number().min(0).max(100),
  }))
});

export default function AddStudentPage() {
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      username: "",
      password: "",
      email: "",
      phone: "",
      address: "",
      course: "Computer Science",
      dateOfBirth: "",
      profileImage: "https://picsum.photos/seed/newstudent/400/400",
      feeDetails: {
        total: 5000,
        paid: 0,
      },
      marks: subjects.map(s => ({ subjectId: s.id, score: 0})),
      attendance: subjects.flatMap(s => {
        const items = [{subjectId: s.id, percentage: 0}];
        if (s.hasLab) {
            items.push({subjectId: `${s.id}_lab`, percentage: 0});
        }
        return items;
      }),
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    let currentStudents: StudentDataEntry[] = [];
    try {
        const storedStudents = sessionStorage.getItem(STORAGE_KEY);
        if (storedStudents) {
            currentStudents = JSON.parse(storedStudents);
        } else {
            currentStudents = initialStudents;
        }
    } catch (error) {
        console.error("Failed to read students from sessionStorage", error);
        currentStudents = initialStudents;
    }


    const newStudent = {
        id: `STU${(currentStudents.length + 1).toString().padStart(3, '0')}`,
        ...values,
        feeDetails: {
            ...values.feeDetails,
            due: values.feeDetails.total - values.feeDetails.paid,
        },
        feeStatus: values.feeDetails.paid >= values.feeDetails.total ? 'Paid' : 'Due',
    }

    const updatedStudents = [...currentStudents, newStudent];

    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(updatedStudents));
        toast({
            title: "Student Added",
            description: `${values.name} has been added to the system.`,
        });
        router.push("/admin/dashboard");
    } catch (error) {
        console.error("Failed to save students to sessionStorage", error);
        toast({
            title: "Error",
            description: "Could not save the new student.",
            variant: "destructive"
        });
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New Student</CardTitle>
        <CardDescription>Fill out the form below to add a new student to the system.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="space-y-4">
                <h3 className="text-lg font-medium text-primary">Personal & Login Information</h3>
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
                        <FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl><FormMessage /></FormItem>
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
                <h3 className="text-lg font-medium text-primary">Fee Details</h3>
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
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {form.getValues('marks').map((mark, index) => {
                        const subject = subjects.find(s => s.id === mark.subjectId);
                        return (
                        <FormField key={mark.subjectId} control={form.control} name={`marks.${index}.score`} render={({ field }) => (
                            <FormItem>
                                <FormLabel>{subject?.name}</FormLabel>
                                <FormControl><Input type="number" min="0" max="100" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        )
                    })}
                </div>
            </div>

            <Separator />

            <div className="space-y-4">
                <h3 className="text-lg font-medium text-primary">Attendance</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {form.getValues('attendance').map((att, index) => {
                         const isLab = att.subjectId.endsWith('_lab');
                         const baseId = isLab ? att.subjectId.slice(0, -4) : att.subjectId;
                         const subject = subjects.find(s => s.id === baseId);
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

            <Button type="submit" size="lg" className="w-full md:w-auto">Add Student</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
