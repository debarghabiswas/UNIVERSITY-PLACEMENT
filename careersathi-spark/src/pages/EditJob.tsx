import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { placementAPI } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Save, Loader2, X, Plus } from "lucide-react";

const EditJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get job from location state or fetch from API
  const initialJob = location.state?.job;

  const { data: fetchedJob, isLoading: isFetching } = useQuery({
    queryKey: ['placement', id],
    queryFn: async () => {
      const response = await placementAPI.getById(id!);
      return response.placement;
    },
    enabled: !initialJob && !!id,
  });

  const job = initialJob || fetchedJob;

  const [formData, setFormData] = useState({
    companyName: "",
    position: "",
    description: "",
    salary: "",
    location: "",
    jobType: "Full-time",
    applicationDeadline: "",
    minCGPA: "",
    eligibleDepartments: [] as string[],
    graduationYear: [] as number[],
    requiredSkills: [] as string[],
    experience: "Fresher",
    externalApplicationLink: "",
  });

  const [newSkill, setNewSkill] = useState("");
  const [newDepartment, setNewDepartment] = useState("");
  const [newYear, setNewYear] = useState("");

  useEffect(() => {
    if (job) {
      setFormData({
        companyName: job.companyName || "",
        position: job.position || job.jobTitle || "",
        description: job.description || "",
        salary: job.salary || "",
        location: job.location || "",
        jobType: job.jobType || "Full-time",
        applicationDeadline: job.applicationDeadline ? new Date(job.applicationDeadline).toISOString().split('T')[0] : "",
        minCGPA: job.requirements?.minCGPA || "",
        eligibleDepartments: job.requirements?.eligibleDepartments || [],
        graduationYear: job.requirements?.graduationYear || [],
        requiredSkills: job.requirements?.requiredSkills || [],
        experience: job.requirements?.experience || "Fresher",
        externalApplicationLink: job.externalApplicationLink || "",
      });
    }
  }, [job]);

  const updateMutation = useMutation({
    mutationFn: (data: any) => placementAPI.update(id!, data),
    onSuccess: async () => {
      await queryClient.refetchQueries({ queryKey: ['placements'] });
      toast({
        title: "Job Updated",
        description: "The job has been successfully updated.",
      });
      navigate('/jobs');
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.response?.data?.message || "Failed to update the job.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = {
      companyName: formData.companyName,
      position: formData.position,
      description: formData.description,
      salary: formData.salary,
      location: formData.location,
      jobType: formData.jobType,
      applicationDeadline: formData.applicationDeadline,
      externalApplicationLink: formData.externalApplicationLink,
      requirements: {
        minCGPA: formData.minCGPA ? parseFloat(formData.minCGPA) : null,
        eligibleDepartments: formData.eligibleDepartments,
        graduationYear: formData.graduationYear,
        requiredSkills: formData.requiredSkills,
        experience: formData.experience,
      },
    };

    updateMutation.mutate(payload);
  };

  const addSkill = () => {
    if (newSkill.trim() && !formData.requiredSkills.includes(newSkill.trim())) {
      setFormData({ ...formData, requiredSkills: [...formData.requiredSkills, newSkill.trim()] });
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) => {
    setFormData({ ...formData, requiredSkills: formData.requiredSkills.filter(s => s !== skill) });
  };

  const addDepartment = () => {
    if (newDepartment.trim() && !formData.eligibleDepartments.includes(newDepartment.trim())) {
      setFormData({ ...formData, eligibleDepartments: [...formData.eligibleDepartments, newDepartment.trim()] });
      setNewDepartment("");
    }
  };

  const removeDepartment = (dept: string) => {
    setFormData({ ...formData, eligibleDepartments: formData.eligibleDepartments.filter(d => d !== dept) });
  };

  const addYear = () => {
    const year = parseInt(newYear);
    if (year && !formData.graduationYear.includes(year)) {
      setFormData({ ...formData, graduationYear: [...formData.graduationYear, year] });
      setNewYear("");
    }
  };

  const removeYear = (year: number) => {
    setFormData({ ...formData, graduationYear: formData.graduationYear.filter(y => y !== year) });
  };

  if (isFetching) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!job && !isFetching) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-muted-foreground mb-4">Job not found</p>
        <Button onClick={() => navigate('/jobs')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Jobs
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/jobs')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Edit Job</h1>
          <p className="text-muted-foreground">Update job posting details</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Job Information</CardTitle>
            <CardDescription>Update the details for this job posting</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Basic Information */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name *</Label>
                <Input
                  id="companyName"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="position">Position *</Label>
                <Input
                  id="position"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="salary">Salary</Label>
                <Input
                  id="salary"
                  placeholder="e.g., 8-10 LPA"
                  value={formData.salary}
                  onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="jobType">Job Type *</Label>
                <Select value={formData.jobType} onValueChange={(value) => setFormData({ ...formData, jobType: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Full-time">Full-time</SelectItem>
                    <SelectItem value="Internship">Internship</SelectItem>
                    <SelectItem value="Part-time">Part-time</SelectItem>
                    <SelectItem value="Contract">Contract</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="applicationDeadline">Application Deadline *</Label>
                <Input
                  id="applicationDeadline"
                  type="date"
                  value={formData.applicationDeadline}
                  onChange={(e) => setFormData({ ...formData, applicationDeadline: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Job Description *</Label>
              <Textarea
                id="description"
                rows={5}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              />
            </div>

            {/* Requirements Section */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="font-semibold">Requirements</h3>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="minCGPA">Minimum CGPA</Label>
                  <Input
                    id="minCGPA"
                    type="number"
                    step="0.1"
                    placeholder="e.g., 7.0"
                    value={formData.minCGPA}
                    onChange={(e) => setFormData({ ...formData, minCGPA: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="experience">Experience</Label>
                  <Select value={formData.experience} onValueChange={(value) => setFormData({ ...formData, experience: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Fresher">Fresher</SelectItem>
                      <SelectItem value="0-1 years">0-1 years</SelectItem>
                      <SelectItem value="1-2 years">1-2 years</SelectItem>
                      <SelectItem value="2-3 years">2-3 years</SelectItem>
                      <SelectItem value="3+ years">3+ years</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Skills */}
              <div className="space-y-2">
                <Label>Required Skills</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add a skill"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  />
                  <Button type="button" onClick={addSkill} size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.requiredSkills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="gap-1">
                      {skill}
                      <X className="h-3 w-3 cursor-pointer" onClick={() => removeSkill(skill)} />
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Departments */}
              <div className="space-y-2">
                <Label>Eligible Departments</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add a department"
                    value={newDepartment}
                    onChange={(e) => setNewDepartment(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addDepartment())}
                  />
                  <Button type="button" onClick={addDepartment} size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.eligibleDepartments.map((dept) => (
                    <Badge key={dept} variant="secondary" className="gap-1">
                      {dept}
                      <X className="h-3 w-3 cursor-pointer" onClick={() => removeDepartment(dept)} />
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Graduation Years */}
              <div className="space-y-2">
                <Label>Graduation Years</Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="Add year (e.g., 2025)"
                    value={newYear}
                    onChange={(e) => setNewYear(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addYear())}
                  />
                  <Button type="button" onClick={addYear} size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.graduationYear.map((year) => (
                    <Badge key={year} variant="secondary" className="gap-1">
                      {year}
                      <X className="h-3 w-3 cursor-pointer" onClick={() => removeYear(year)} />
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="externalApplicationLink">External Application Link</Label>
                <Input
                  id="externalApplicationLink"
                  type="url"
                  placeholder="https://company.com/apply"
                  value={formData.externalApplicationLink}
                  onChange={(e) => setFormData({ ...formData, externalApplicationLink: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Update Job
                  </>
                )}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate('/jobs')}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
};

export default EditJob;
