
'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

const STORAGE_KEY = 'students_data';

export default function SettingsPage() {
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const { toast } = useToast();

  const handleResetData = async () => {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
      toast({
        title: 'Data Reset Successful',
        description: 'All student data has been cleared. The app will use default data on next load.',
      });
       // Force a reload to clear state and re-initialize with default data
      window.location.reload();
    } catch (error) {
      console.error('Failed to reset data:', error);
      toast({
        title: 'Error',
        description: 'Could not reset student data.',
        variant: 'destructive',
      });
    }
    setIsResetDialogOpen(false);
  };

  return (
    <>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Application Settings</CardTitle>
            <CardDescription>
              Manage application-wide settings and data.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-foreground">Data Management</h3>
              <p className="text-sm text-muted-foreground">
                Manage the application&apos;s data stored in the browser session.
              </p>
            </div>
            <Separator />
            <div className="flex items-center justify-between rounded-lg border border-destructive/50 p-4">
              <div className="space-y-1">
                <h4 className="font-semibold">Reset Student Data</h4>
                <p className="text-sm text-muted-foreground">
                  This will permanently delete all student records from the current browser session. This action cannot be undone.
                </p>
              </div>
              <Button
                variant="destructive"
                onClick={() => setIsResetDialogOpen(true)}
              >
                Reset Data
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <AlertDialog
        open={isResetDialogOpen}
        onOpenChange={setIsResetDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action will permanently delete all student data from the browser session. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleResetData}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Yes, reset data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
