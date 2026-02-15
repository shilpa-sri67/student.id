
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { StudentDataEntry } from '@/lib/types';
import { students as initialStudents } from '@/lib/initial-students';
import { MoreHorizontal, Loader2 } from 'lucide-react';

const STORAGE_KEY = 'students_data';

export default function AdminDashboardPage() {
  const [allStudents, setAllStudents] = useState<StudentDataEntry[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<StudentDataEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [studentToDelete, setStudentToDelete] = useState<StudentDataEntry | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedStudents = sessionStorage.getItem(STORAGE_KEY);
      if (storedStudents) {
        setAllStudents(JSON.parse(storedStudents));
      } else {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(initialStudents));
        setAllStudents(initialStudents);
      }
    } catch (error) {
      console.error("Failed to load students from sessionStorage", error);
      setAllStudents(initialStudents);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const lowercasedFilter = filter.toLowerCase();
    const filtered = allStudents.filter(student => 
      student.name.toLowerCase().includes(lowercasedFilter)
    );
    setFilteredStudents(filtered);
  }, [filter, allStudents]);

  const handleDeleteRequest = useCallback((student: StudentDataEntry) => {
    setStudentToDelete(student);
  }, []);

  const handleDeleteConfirm = () => {
    if (studentToDelete) {
      const updatedStudents = allStudents.filter(s => s.id !== studentToDelete.id);
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(updatedStudents));
        setAllStudents(updatedStudents);
        toast({
          title: 'Student Deleted',
          description: `${studentToDelete.name} has been removed from the system.`,
          variant: 'destructive',
        });
      } catch (error) {
        console.error("Failed to update sessionStorage", error);
        toast({
          title: 'Error',
          description: 'Could not delete the student.',
          variant: 'destructive',
        });
      }
      setStudentToDelete(null);
    }
  };
  
  return (
    <>
      <div className="space-y-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Student Management</CardTitle>
                <CardDescription>
                  An overview of all students in the system.
                </CardDescription>
              </div>
              <Button asChild>
                <Link href="/admin/dashboard/add-student">Add Student</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="flex items-center py-4">
                <Input
                  placeholder="Filter by student name..."
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                  className="max-w-sm"
                />
              </div>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student ID</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Course</TableHead>
                      <TableHead>Fee Status</TableHead>
                      <TableHead><span className="sr-only">Actions</span></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                           <div className="flex justify-center items-center">
                            <Loader2 className="mr-2 h-8 w-8 animate-spin" />
                            <span>Loading students...</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : filteredStudents.length > 0 ? (
                      filteredStudents.map((student) => (
                        <TableRow key={student.id}>
                          <TableCell>{student.id}</TableCell>
                          <TableCell className="font-medium">{student.name}</TableCell>
                          <TableCell>{student.course}</TableCell>
                          <TableCell>
                            <Badge variant={student.feeStatus === 'Paid' ? 'success' : 'warning'}>
                              {student.feeStatus}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                             <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <span className="sr-only">Open menu</span>
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem asChild>
                                  <Link href={`/admin/dashboard/edit-student/${student.id}`}>View/Edit student</Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onClick={() => handleDeleteRequest(student)}
                                >
                                  Delete student
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                          No results.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
      </div>

      <AlertDialog
        open={!!studentToDelete}
        onOpenChange={(open) => !open && setStudentToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              student&apos;s data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
