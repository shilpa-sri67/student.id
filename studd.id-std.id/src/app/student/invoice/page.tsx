
'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Student } from '@/lib/types';
import { Header } from '@/components/header';
import { Logo } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { IndianRupee, Printer } from 'lucide-react';
import { students as defaultStudents } from '@/lib/initial-students';

const STORAGE_KEY = 'students_data';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'decimal',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
};

function InvoicePageComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [student, setStudent] = useState<Student | null>(null);
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [invoiceDate] = useState(new Date());

  useEffect(() => {
    const studentId = searchParams.get('studentId');
    const amount = searchParams.get('paidAmount');

    if (!studentId || !amount) {
      // Redirect if params are missing, maybe to dashboard
      router.push('/student/dashboard');
      return;
    }
    
    setPaidAmount(parseFloat(amount));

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
    }
    
    const currentStudent = students.find(s => s.id === studentId);
    if (currentStudent) {
      setStudent(currentStudent);
    } else {
      // Handle student not found
      router.push('/student/dashboard');
    }
  }, [searchParams, router]);

  if (!student) {
    return (
      <div className="flex items-center justify-center h-screen w-full">
        <p>Loading invoice...</p>
      </div>
    );
  }

  const invoiceId = `INV-${invoiceDate.getFullYear()}${(invoiceDate.getMonth() + 1).toString().padStart(2, '0')}-${student.id}`;
  const previouslyPaid = student.feeDetails.paid - paidAmount;
  const newBalanceDue = student.feeDetails.total - student.feeDetails.paid;

  return (
    <>
      <Header userName={student.name} />
      <main className="container mx-auto p-4 md:p-8">
        <Card className="max-w-4xl mx-auto print:shadow-none print:border-none">
          <CardHeader className="flex flex-col md:flex-row justify-between items-start gap-4">
            <div>
              <Logo />
              <CardTitle className="mt-4">Invoice</CardTitle>
              <CardDescription>Your fee payment receipt.</CardDescription>
            </div>
            <div className="text-left md:text-right">
              <p className="font-bold text-lg">Invoice #{invoiceId}</p>
              <p className="text-muted-foreground">Date: {invoiceDate.toLocaleDateString()}</p>
              <Button onClick={() => window.print()} className="mt-4 print:hidden">
                <Printer className="mr-2" />
                Print Invoice
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Separator className="my-6" />
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-primary mb-2">Bill To</h3>
                <p className="font-bold">{student.name}</p>
                <p>Student ID: {student.id}</p>
                <p>{student.address}</p>
                <p>{student.email}</p>
              </div>
            </div>

            <Separator className="my-6" />

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>Tuition Fee Payment</TableCell>
                    <TableCell className="text-right font-mono flex items-center justify-end gap-1"><IndianRupee className="h-4 w-4"/>{formatCurrency(paidAmount)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            <Separator className="my-6" />

            <div className="flex justify-end">
              <div className="w-full md:w-1/2 lg:w-1/3 space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-mono flex items-center gap-1"><IndianRupee className="h-4 w-4"/>{formatCurrency(paidAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax (0%)</span>
                  <span className="font-mono flex items-center gap-1"><IndianRupee className="h-4 w-4"/>{formatCurrency(0)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>Amount Paid</span>
                  <span className="flex items-center gap-1"><IndianRupee className="h-4 w-4"/>{formatCurrency(paidAmount)}</span>
                </div>
                 <Separator />
                <div className="flex justify-between text-sm mt-4">
                  <span className="text-muted-foreground">Total Fees</span>
                  <span className="font-mono flex items-center gap-1"><IndianRupee className="h-4 w-4"/>{formatCurrency(student.feeDetails.total)}</span>
                </div>
                 <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Paid Before</span>
                  <span className="font-mono flex items-center gap-1"><IndianRupee className="h-4 w-4"/>{formatCurrency(previouslyPaid)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg text-yellow-500">
                  <span>Balance Due</span>
                  <span className="flex items-center gap-1"><IndianRupee className="h-4 w-4"/>{formatCurrency(newBalanceDue)}</span>
                </div>
              </div>
            </div>
            
            <Separator className="my-8" />
            
            <div className="text-center text-muted-foreground text-sm">
                <p>Thank you for your payment!</p>
                <p>stud.id - Modern Student Management</p>
            </div>

          </CardContent>
        </Card>
      </main>
    </>
  );
}


export default function InvoicePage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <InvoicePageComponent />
        </Suspense>
    )
}
