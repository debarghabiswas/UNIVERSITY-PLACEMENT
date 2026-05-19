import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mail, GraduationCap, Star, FileText } from "lucide-react";
import { Student } from "@/data/students";

interface StudentCardProps {
  student: Student;
}

const StudentCard = ({ student }: StudentCardProps) => {
  const getStatusColor = (status: Student["placementStatus"]) => {
    switch (status) {
      case "Placed":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "Active":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
      case "Not Interested":
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
      default:
        return "";
    }
  };

  return (
    <Card className="transition-smooth hover:shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-foreground">{student.name}</h3>
            <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
              <Mail className="h-3.5 w-3.5" />
              <span>{student.email}</span>
            </div>
          </div>
          <Badge className={getStatusColor(student.placementStatus)}>
            {student.placementStatus}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-muted-foreground text-xs">Branch</p>
              <p className="font-medium">{student.branch}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-muted-foreground text-xs">CGPA</p>
              <p className="font-medium">{student.cgpa}</p>
            </div>
          </div>
        </div>

        <div>
          <p className="text-xs text-muted-foreground mb-2">Skills</p>
          <div className="flex flex-wrap gap-1">
            {student.skills.map((skill) => (
              <Badge key={skill} variant="secondary" className="text-xs">
                {skill}
              </Badge>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2 text-sm text-muted-foreground">
          <FileText className="h-4 w-4" />
          <span>{student.appliedJobs} applications submitted</span>
        </div>

        <Button variant="outline" size="sm" className="w-full">
          View Profile
        </Button>
      </CardContent>
    </Card>
  );
};

export default StudentCard;
