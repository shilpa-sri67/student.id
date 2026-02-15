
'use client';

import { Attendance, Subject } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface AttendanceChartProps {
  attendance: Attendance[];
  subjects: Subject[];
}

/**
 * ### Data Visualization: The Progress Ring
 * This component visualizes a numerical percentage as a circular progress bar, often called a progress ring or donut chart.
 * It's a powerful way to represent progress towards a goal (in this case, 100% attendance).
 *
 * It works by using two overlapping SVG circles:
 * 1.  A background circle (`stroke="hsl(var(--muted))"`) that represents the empty or total state.
 * 2.  A foreground circle (`stroke="currentColor"`) that represents the actual percentage.
 *
 * The magic happens with the `stroke-dasharray` and `stroke-dashoffset` SVG attributes.
 * By setting `stroke-dasharray` to the circle's circumference, we create a single "dash" that is the exact length of the circle's perimeter.
 * We then use `stroke-dashoffset` to create a gap at the start of that dash. By animating this offset, we can make it look like the circle is "drawing" itself.
 *
 * This is a fundamental technique in data visualization: mapping a numerical value (the percentage) to a visual property (the length of an arc).
 */
function AttendanceRing({ percentage }: { percentage: number }) {
  const radius = 60;
  const stroke = 10;
  const normalizedRadius = radius - stroke; // Radius from the center to the middle of the stroke.
  
  // Calculate the total circumference of the circle. This is our "100%" value.
  const circumference = normalizedRadius * 2 * Math.PI;
  
  // ### Data Analysis & Transformation
  // This is the core of the data-to-visual mapping.
  // We calculate how much of the circle should be "empty" based on the percentage.
  // If attendance is 100%, the offset is 0 (the circle is full).
  // If attendance is 0%, the offset is equal to the circumference (the circle is empty).
  // For any value in between, it's a linear interpolation.
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  /**
   * ### Data Analysis: Conditional Styling
   * This function analyzes the `percentage` value to determine the appropriate color for the ring.
   * This is a form of data-driven styling, making the visualization more intuitive.
   * Good attendance is green (via the 'secondary' theme color), average is yellow, and poor is red.
   */
  const getRingColor = () => {
    if (percentage >= 85) return "hsl(var(--secondary))"; // Good
    if (percentage >= 75) return "text-yellow-400";     // Warning
    return "text-red-500";                              // Danger
  };

  return (
    <div className="relative" style={{ width: radius * 2, height: radius * 2 }}>
      <svg
        height={radius * 2}
        width={radius * 2}
        className="transform -rotate-90" // Rotate to start the circle from the top (12 o'clock).
      >
        {/* The background circle */}
        <circle
          stroke="hsl(var(--muted))"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        {/* The foreground progress circle */}
        <circle
          className={cn("transition-all duration-1000 ease-out", getRingColor())}
          stroke="currentColor" // The color is determined by the `getRingColor` function.
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={circumference + ' ' + circumference} // Set the dash pattern.
          style={{ strokeDashoffset }} // Apply the calculated offset to "draw" the percentage.
          strokeLinecap="round" // Creates rounded ends for the progress line.
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      {/* The text percentage displayed in the center of the ring. */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-3xl font-bold">{percentage}%</span>
      </div>
    </div>
  );
}

/**
 * Displays a grid of attendance records, with each subject's attendance
 * represented by a circular progress chart (the `AttendanceRing` component).
 */
export function AttendanceChart({ attendance, subjects }: AttendanceChartProps) {
  
  /**
   * Helper function to get subject details from a subjectId, which might include a '_lab' suffix.
   * @param {string} subjectId - The ID of the subject, e.g., 'dadv' or 'dadv_lab'.
   * @returns {{ name: string, isLab: boolean }} An object with the subject's name and whether it's a lab.
   */
  const getSubjectDetails = (subjectId: string) => {
    const isLab = subjectId.endsWith('_lab');
    const baseId = isLab ? subjectId.slice(0, -4) : subjectId;
    const subject = subjects.find(s => s.id === baseId);
    return {
      name: subject?.name || 'Unknown Subject',
      isLab: isLab,
    };
  };

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader>
        <CardTitle>Attendance Record</CardTitle>
        <CardDescription>
          A visualization of class and lab attendance percentages.
          This section demonstrates how numerical data can be represented graphically for quick analysis.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        {/* Map over the student's attendance data to render a chart for each subject. */}
        {attendance.map((att) => {
          const { name, isLab } = getSubjectDetails(att.subjectId);
          return (
            <div key={att.subjectId} className="flex flex-col items-center justify-center gap-4 text-center p-4 rounded-lg bg-card-foreground/5">
                {/* The `AttendanceRing` is the core data visualization component. */}
                <AttendanceRing percentage={att.percentage} />
                <div className="text-md font-medium flex items-center gap-2">
                    <span>{name}</span>
                    {/* A badge is used to provide extra categorical information (is it a lab?). */}
                    {isLab && <Badge variant="secondary">Lab</Badge>}
                </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
