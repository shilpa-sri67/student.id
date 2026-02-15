
'use client';

import { Mark, Subject } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface MarksheetProps {
  marks: Mark[];
  subjects: Subject[];
}

/**
 * Renders a table displaying a student's assessment marks.
 * It calculates total marks and determines a pass/fail status for each subject.
 */
export function Marksheet({ marks, subjects }: MarksheetProps) {
  
  /**
   * A helper function to find the name of a subject based on its ID.
   * This is a simple form of data joining on the client side.
   * @param {string} subjectId - The ID of the subject to find.
   * @returns {string} The name of the subject or a default string if not found.
   */
  const getSubjectName = (subjectId: string) => {
    return subjects.find(s => s.id === subjectId)?.name || 'Unknown Subject';
  };

  /**
   * Calculates the weighted total for a subject's marks.
   * Null values for marks are treated as 0 for the calculation.
   * @param {Mark} mark - The mark object for a single subject.
   * @returns {number} The calculated total percentage, rounded to the nearest whole number.
   */
  const calculateTotal = (mark: Mark) => {
    const ia1 = mark.ia1 ?? 0;
    const ia2 = mark.ia2 ?? 0;
    const semester = mark.semester ?? 0;
    // Example weighting: Internal Assessments (IA) are 20% each, Semester exam is 60%.
    return Math.round(ia1 * 0.2 + ia2 * 0.2 + semester * 0.6);
  }

  /**
   * Determines the academic status for a subject based on its marks.
   * @param {Mark} mark - The mark object for a single subject.
   * @returns {'Pass' | 'Fail' | 'In Progress' | 'Pending'} The calculated status.
   */
  const getStatus = (mark: Mark) => {
    // If a semester mark exists, we can determine a final Pass/Fail status.
    if (mark.semester !== null) {
      return calculateTotal(mark) >= 40 ? 'Pass' : 'Fail';
    }
    // If there are any internal assessment marks but no semester mark, the subject is in progress.
    if (mark.ia1 !== null || mark.ia2 !== null) {
      return 'In Progress';
    }
    // If no marks have been entered, the status is pending.
    return 'Pending';
  }

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader>
        <CardTitle>Assessment Marks</CardTitle>
        <CardDescription>Official scores for the current semester.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="font-bold">Subject</TableHead>
                <TableHead className="text-center">IA-1</TableHead>
                <TableHead className="text-center">IA-2</TableHead>
                <TableHead className="text-center">Semester</TableHead>
                <TableHead className="text-center">Total (%)</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {/* Loop through each mark object to create a row in the table. */}
              {marks.map((mark) => {
                const total = calculateTotal(mark);
                const status = getStatus(mark);
                return (
                  <TableRow key={mark.subjectId}>
                    <TableCell className="font-medium">{getSubjectName(mark.subjectId)}</TableCell>
                    {/* Display the mark or a dash '–' if the mark is null. */}
                    <TableCell className="text-center">{mark.ia1 ?? '–'}</TableCell>
                    <TableCell className="text-center">{mark.ia2 ?? '–'}</TableCell>
                    <TableCell className="text-center">{mark.semester ?? '–'}</TableCell>
                    <TableCell className="text-center font-bold">{mark.semester !== null ? total : '–'}</TableCell>
                    <TableCell className="text-right">
                      {/* The Badge component's appearance changes based on the status. */}
                      <Badge variant={
                        status === 'Pass' ? 'success' :
                        status === 'Fail' ? 'destructive' :
                        'secondary'
                      }>
                        {status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
