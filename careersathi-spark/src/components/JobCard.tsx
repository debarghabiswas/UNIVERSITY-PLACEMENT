import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building2, MapPin, Calendar, Edit, Trash2, IndianRupee, Briefcase } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { placementAPI } from "@/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface JobCardProps {
  job: any;
  onEdit?: (job: any) => void;
}

const JobCard = ({ job, onEdit }: JobCardProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const deleteMutation = useMutation({
    mutationFn: (id: string) => placementAPI.delete(id),
    onSuccess: async () => {
      // Immediately refetch the data
      await queryClient.refetchQueries({ queryKey: ['placements'] });
      toast({
        title: "Job Deleted",
        description: "The job has been successfully deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "Failed to delete the job. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleEdit = () => {
    if (onEdit) {
      onEdit(job);
    } else {
      navigate('/jobs/edit/' + job._id, { state: { job } });
    }
  };

  const handleDelete = () => {
    deleteMutation.mutate(job._id);
  };

  // Format date
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <Card className="transition-smooth hover:shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-foreground">{job.position || job.jobTitle}</h3>
            <div className="flex items-center gap-2 mt-1 text-muted-foreground">
              <Building2 className="h-4 w-4" />
              <span className="text-sm">{job.companyName}</span>
            </div>
          </div>
          <Badge variant="outline">{job.jobType || 'Full-time'}</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            <span className="capitalize">{job.location}</span>
          </div>
          {job.applicationDeadline && (
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <span>Due: {formatDate(job.applicationDeadline)}</span>
            </div>
          )}
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2">
          {job.description || job.jobDescription}
        </p>

        {job.requirements?.requiredSkills && job.requirements.requiredSkills.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {job.requirements.requiredSkills.slice(0, 5).map((skill: string, index: number) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {skill}
              </Badge>
            ))}
            {job.requirements.requiredSkills.length > 5 && (
              <Badge variant="secondary" className="text-xs">
                +{job.requirements.requiredSkills.length - 5} more
              </Badge>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          {job.salary && (
            <div className="flex items-center gap-1 text-sm">
              <IndianRupee className="h-4 w-4 text-primary" />
              <span className="font-medium text-muted-foreground mr-1">
                {job.jobType === 'Internship' ? 'Stipend:' : 'Salary:'}
              </span>
              <span className="font-semibold text-primary">{job.salary}</span>
            </div>
          )}
          {job.requirements?.experience && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Briefcase className="h-4 w-4" />
              <span>{job.requirements.experience}</span>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="gap-2 pt-3 border-t">
        <Button variant="outline" size="sm" onClick={handleEdit} className="flex-1">
          <Edit className="h-4 w-4 mr-1" />
          Edit
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" size="sm" className="flex-1">
              <Trash2 className="h-4 w-4 mr-1" />
              Delete
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the job posting for "{job.jobTitle}" at {job.companyName}.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  );
};

export default JobCard;
