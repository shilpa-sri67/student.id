'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Logo } from '@/components/icons';
import { motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import { StudentDataEntry } from '@/lib/types';
import { ThemeToggle } from '@/components/theme-toggle';
import { students as initialStudents } from '@/lib/initial-students';

const STORAGE_KEY = 'students_data';
const LOGGED_IN_STUDENT_KEY = 'loggedInStudent';

export default function LoginPage() {
  const [studentUser, setStudentUser] = useState('alicej');
  const [studentPass, setStudentPass] = useState('password');
  const [adminUser, setAdminUser] = useState('admin');
  const [adminPass, setAdminPass] = useState('password');
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    // On first load, check if we have data in session storage. If not, seed it.
    if (!sessionStorage.getItem(STORAGE_KEY)) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(initialStudents));
    }
  }, []);


  const handleStudentLogin = () => {
    const storedStudents = sessionStorage.getItem(STORAGE_KEY);
    if (!storedStudents) {
      toast({
        title: 'Login Failed',
        description: 'Student data not found. Please contact an admin.',
        variant: 'destructive',
      });
      return;
    }
    
    const students: StudentDataEntry[] = JSON.parse(storedStudents);
    const foundStudent = students.find(
      (s) => s.username === studentUser && s.password === studentPass
    );
    
    if (foundStudent) {
      sessionStorage.setItem(LOGGED_IN_STUDENT_KEY, foundStudent.username);
      router.push('/student/dashboard');
    } else {
      toast({
        title: 'Login Failed',
        description: 'Invalid username or password.',
        variant: 'destructive',
      });
    }
  };
  
  return (
    <main className="relative flex flex-col items-center justify-center min-h-screen w-full bg-background p-4 overflow-hidden">
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>
       <div className="absolute inset-[-100%] animate-[spin_20s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,hsl(var(--primary))_0%,hsl(var(--background))_50%,hsl(var(--primary))_100%)] opacity-20 dark:opacity-10" />
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />

      <motion.div
        initial={{ opacity: 0, y: -50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.1, duration: 0.5, ease: 'easeOut' }}
        className="relative z-10"
      >
        <Tabs defaultValue="student" className="w-full max-w-md">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="student">Student</TabsTrigger>
            <TabsTrigger value="admin">Admin</TabsTrigger>
          </TabsList>
          <TabsContent value="student">
            <Card>
              <CardHeader className='items-center text-center'>
                 <Logo />
                <CardTitle className="pt-4">Student Login</CardTitle>
                <CardDescription>
                  Enter your credentials to access your dashboard.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="student-username">Username</Label>
                  <Input id="student-username" defaultValue="alicej" onChange={(e) => setStudentUser(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="student-password">Password</Label>
                  <Input id="student-password" type="password" defaultValue="password" onChange={(e) => setStudentPass(e.target.value)} />
                </div>
                 <Button className="w-full" onClick={handleStudentLogin}>Login</Button>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="admin">
            <Card>
              <CardHeader className='items-center text-center'>
                <Logo />
                <CardTitle className="pt-4">Admin Login</CardTitle>
                <CardDescription>
                  Enter your credentials to access the admin panel.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="admin-username">Username</Label>
                  <Input id="admin-username" defaultValue="admin" onChange={(e) => setAdminUser(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-password">Password</Label>
                  <Input id="admin-password" type="password" defaultValue="password" onChange={(e) => setAdminPass(e.target.value)} />
                </div>
                <Link href="/admin/dashboard" passHref>
                  <Button className="w-full" disabled={adminUser !== 'admin' || adminPass !== 'password'}>Login</Button>
                </Link>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>
    </main>
  );
}
