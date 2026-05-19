import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Upload, FileText, Sparkles, Loader2, CheckCircle2, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { placementAPI, aiAPI } from "@/lib/api";

const AddJob = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  // Manual form state
  const [formData, setFormData] = useState({
    companyName: "",
    position: "",
    location: "",
    jobType: "Full-time",
    deadline: "",
    description: "",
    requiredSkills: "",
    eligibleDepartments: "",
    minCGPA: "",
    graduationYear: "",
    salary: "",
    externalApplicationLink: "",
  });

  // AI-based state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [extractedData, setExtractedData] = useState<any>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [progressStage, setProgressStage] = useState("");

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Manual Job Creation
  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        companyName: formData.companyName,
        position: formData.position,
        description: formData.description,
        requirements: {
          minCGPA: parseFloat(formData.minCGPA) || 0,
          eligibleDepartments: formData.eligibleDepartments
            .split(',')
            .map(d => d.trim())
            .filter(Boolean),
          graduationYear: formData.graduationYear
            .split(',')
            .map(y => parseInt(y.trim()))
            .filter(Boolean),
          requiredSkills: formData.requiredSkills
            .split(',')
            .map(s => s.trim())
            .filter(Boolean),
        },
        salary: formData.salary,
        location: formData.location,
        jobType: formData.jobType,
        applicationDeadline: formData.deadline,
        externalApplicationLink: formData.externalApplicationLink,
        status: "active",
      };

      const response = await placementAPI.create(payload);

      if (response.success) {
        toast({
          title: "Job Posted Successfully",
          description: `${formData.position} at ${formData.companyName} has been added.`,
        });
        navigate("/jobs");
      }
    } catch (error: any) {
      console.error('Job creation error:', error);
      toast({
        title: "Failed to Create Job",
        description: error.response?.data?.message || "An error occurred while creating the job.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // AI Job Creation - Step 1: Upload JD
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain'
      ];

      if (!validTypes.includes(file.type)) {
        toast({
          title: "Invalid File Type",
          description: "Please upload a PDF, DOC, DOCX, or TXT file.",
          variant: "destructive",
        });
        return;
      }

      if (file.size > 5 * 1024 * 1024) { // 5MB
        toast({
          title: "File Too Large",
          description: "Please upload a file smaller than 5MB.",
          variant: "destructive",
        });
        return;
      }

      setSelectedFile(file);
      setExtractedData(null);
    }
  };

  const handleUploadJD = async () => {
    if (!selectedFile) {
      toast({
        title: "No File Selected",
        description: "Please select a JD file to upload.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setProgressStage("Uploading file...");

    try {
      // Simulate progress stages
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 300);

      // Stage 1: Uploading
      setTimeout(() => setProgressStage("Uploading to cloud storage..."), 300);

      // Stage 2: AI Processing
      setTimeout(() => {
        setProgressStage("AI analyzing document...");
        setUploadProgress(40);
      }, 1000);

      setTimeout(() => {
        setProgressStage("Extracting job details...");
        setUploadProgress(60);
      }, 2000);

      setTimeout(() => {
        setProgressStage("Identifying positions...");
        setUploadProgress(80);
      }, 3000);

      const response = await aiAPI.uploadJD(selectedFile);

      clearInterval(progressInterval);
      setUploadProgress(100);
      setProgressStage("Processing complete!");

      if (response.success) {
        setTimeout(() => {
          // Sanitize job types in response
          if (response.positions) {
            response.positions.forEach((pos: any) => {
              const type = pos.jobType?.toLowerCase() || '';
              if (type.includes('intern')) pos.jobType = 'Internship';
              else if (type.includes('part')) pos.jobType = 'Part-time';
              else if (type.includes('contract')) pos.jobType = 'Contract';
              else pos.jobType = 'Full-time';
            });
          }
          setExtractedData(response);
          toast({
            title: "JD Analyzed Successfully",
            description: `${response.totalPositions} position(s) detected. Please review and confirm.`,
          });
        }, 500);
      }
    } catch (error: any) {
      console.error('JD upload error:', error);
      setUploadProgress(0);
      setProgressStage("");
      toast({
        title: "Failed to Process JD",
        description: error.response?.data?.message || "An error occurred while processing the JD.",
        variant: "destructive",
      });
    } finally {
      setTimeout(() => {
        setIsUploading(false);
        setUploadProgress(0);
        setProgressStage("");
      }, 1000);
    }
  };

  // AI Job Creation - Step 2: Confirm Job
  const handleConfirmAIJob = async (positionData: any, index: number) => {
    setIsConfirming(true);

    try {
      const payload = {
        ...positionData,
        fileInfo: extractedData.fileInfo,
        currentStep: index + 1,
        totalSteps: extractedData.totalPositions,
      };

      const response = await aiAPI.confirmJD(payload);

      if (response.success) {
        toast({
          title: `Job ${index + 1}/${extractedData.totalPositions} Created`,
          description: response.message || "Job created successfully!",
        });

        // If all positions are done, navigate to jobs page
        if (index + 1 >= extractedData.totalPositions) {
          setTimeout(() => navigate("/jobs"), 1500);
        }
      }
    } catch (error: any) {
      console.error('Job confirmation error:', error);
      toast({
        title: "Failed to Create Job",
        description: error.response?.data?.message || "An error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/jobs")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Add New Job</h1>
          <p className="text-muted-foreground">Post a new placement opportunity</p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="max-w-4xl">
          <CardHeader>
            <CardTitle>Create Placement Opportunity</CardTitle>
            <CardDescription>
              Choose between manual entry or AI-powered job creation from JD file
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="manual" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="manual">
                  <FileText className="mr-2 h-4 w-4" />
                  Manual Entry
                </TabsTrigger>
                <TabsTrigger value="ai">
                  <Sparkles className="mr-2 h-4 w-4" />
                  AI-Powered (Upload JD)
                </TabsTrigger>
              </TabsList>

              {/* Manual Job Creation Tab */}
              <TabsContent value="manual" className="space-y-6 mt-6">
                <form onSubmit={handleManualSubmit} className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="position">Position/Job Title *</Label>
                      <Input
                        id="position"
                        placeholder="e.g., Software Engineer"
                        value={formData.position}
                        onChange={(e) => handleChange("position", e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="companyName">Company Name *</Label>
                      <Input
                        id="companyName"
                        placeholder="e.g., Google"
                        value={formData.companyName}
                        onChange={(e) => handleChange("companyName", e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="location">Location *</Label>
                      <Input
                        id="location"
                        placeholder="e.g., Bangalore"
                        value={formData.location}
                        onChange={(e) => handleChange("location", e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="jobType">Job Type *</Label>
                      <Select value={formData.jobType} onValueChange={(value) => handleChange("jobType", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select job type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Full-time">Full-time</SelectItem>
                          <SelectItem value="Part-time">Part-time</SelectItem>
                          <SelectItem value="Internship">Internship</SelectItem>
                          <SelectItem value="Contract">Contract</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="deadline">Application Deadline *</Label>
                      <Input
                        id="deadline"
                        type="date"
                        value={formData.deadline}
                        onChange={(e) => handleChange("deadline", e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="salary">Salary/CTC *</Label>
                      <Input
                        id="salary"
                        placeholder="e.g., 15-20 LPA"
                        value={formData.salary}
                        onChange={(e) => handleChange("salary", e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="minCGPA">Minimum CGPA *</Label>
                      <Input
                        id="minCGPA"
                        type="number"
                        step="0.1"
                        placeholder="e.g., 7.0"
                        value={formData.minCGPA}
                        onChange={(e) => handleChange("minCGPA", e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="graduationYear">Graduation Year(s) *</Label>
                      <Input
                        id="graduationYear"
                        placeholder="e.g., 2024, 2025 (comma-separated)"
                        value={formData.graduationYear}
                        onChange={(e) => handleChange("graduationYear", e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Job Description *</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe the role, responsibilities, and requirements..."
                      value={formData.description}
                      onChange={(e) => handleChange("description", e.target.value)}
                      rows={5}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="eligibleDepartments">Eligible Departments *</Label>
                    <Input
                      id="eligibleDepartments"
                      placeholder="e.g., Computer Science, IT (comma-separated)"
                      value={formData.eligibleDepartments}
                      onChange={(e) => handleChange("eligibleDepartments", e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="requiredSkills">Required Skills *</Label>
                    <Input
                      id="requiredSkills"
                      placeholder="e.g., JavaScript, Python, React (comma-separated)"
                      value={formData.requiredSkills}
                      onChange={(e) => handleChange("requiredSkills", e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="externalApplicationLink">Application Form Link *</Label>
                    <Input
                      id="externalApplicationLink"
                      type="url"
                      placeholder="e.g., https://forms.google.com/..."
                      value={formData.externalApplicationLink}
                      onChange={(e) => handleChange("externalApplicationLink", e.target.value)}
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      Google Form or external application link
                    </p>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button type="submit" className="flex-1" disabled={isSubmitting}>
                      {isSubmitting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Creating Job...
                        </>
                      ) : (
                        "Post Job"
                      )}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => navigate("/jobs")}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </TabsContent>

              {/* AI Job Creation Tab */}
              <TabsContent value="ai" className="space-y-6 mt-6">
                {!extractedData ? (
                  <div className="space-y-4">
                    <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                      <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                      <h3 className="text-lg font-semibold mb-2">Upload Job Description</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Upload a JD file (PDF, DOC, DOCX, TXT) and let AI extract all details
                      </p>
                      <Input
                        type="file"
                        accept=".pdf,.doc,.docx,.txt"
                        onChange={handleFileSelect}
                        className="max-w-md mx-auto"
                      />
                      {selectedFile && (
                        <div className="mt-4">
                          <Badge variant="secondary" className="text-sm">
                            <FileText className="mr-2 h-3 w-3" />
                            {selectedFile.name}
                          </Badge>
                        </div>
                      )}
                    </div>

                    {/* Enhanced Loading Animation */}
                    <AnimatePresence>
                      {isUploading && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-4 overflow-hidden"
                        >
                          <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
                            <CardContent className="pt-6">
                              <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                    <motion.div
                                      animate={{ rotate: 360 }}
                                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                      className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center"
                                    >
                                      <Sparkles className="h-5 w-5 text-primary" />
                                    </motion.div>
                                    <div>
                                      <h4 className="font-semibold">AI Processing in Progress</h4>
                                      <p className="text-sm text-muted-foreground">{progressStage}</p>
                                    </div>
                                  </div>
                                  <motion.div
                                    animate={{ scale: [1, 1.2, 1] }}
                                    transition={{ duration: 1.5, repeat: Infinity }}
                                  >
                                    <Zap className="h-6 w-6 text-primary" />
                                  </motion.div>
                                </div>

                                <div className="space-y-2">
                                  <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">Progress</span>
                                    <span className="font-semibold text-primary">{uploadProgress}%</span>
                                  </div>
                                  <Progress value={uploadProgress} className="h-2" />
                                </div>

                                <div className="flex gap-2 text-xs text-muted-foreground">
                                  <motion.div
                                    initial={{ opacity: 0.3 }}
                                    animate={{ opacity: uploadProgress > 20 ? 1 : 0.3 }}
                                    className="flex items-center gap-1"
                                  >
                                    <CheckCircle2 className="h-3 w-3" />
                                    <span>Upload</span>
                                  </motion.div>
                                  <span>→</span>
                                  <motion.div
                                    initial={{ opacity: 0.3 }}
                                    animate={{ opacity: uploadProgress > 50 ? 1 : 0.3 }}
                                    className="flex items-center gap-1"
                                  >
                                    <CheckCircle2 className="h-3 w-3" />
                                    <span>Analyze</span>
                                  </motion.div>
                                  <span>→</span>
                                  <motion.div
                                    initial={{ opacity: 0.3 }}
                                    animate={{ opacity: uploadProgress > 80 ? 1 : 0.3 }}
                                    className="flex items-center gap-1"
                                  >
                                    <CheckCircle2 className="h-3 w-3" />
                                    <span>Extract</span>
                                  </motion.div>
                                  <span>→</span>
                                  <motion.div
                                    initial={{ opacity: 0.3 }}
                                    animate={{ opacity: uploadProgress === 100 ? 1 : 0.3 }}
                                    className="flex items-center gap-1"
                                  >
                                    <CheckCircle2 className="h-3 w-3" />
                                    <span>Complete</span>
                                  </motion.div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <Button
                      onClick={handleUploadJD}
                      disabled={!selectedFile || isUploading}
                      className="w-full"
                      size="lg"
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-4 w-4" />
                          Extract Job Details with AI
                        </>
                      )}
                    </Button>

                    <div className="bg-muted/50 rounded-lg p-4">
                      <h4 className="font-semibold mb-2 flex items-center">
                        <Sparkles className="mr-2 h-4 w-4" />
                        How AI Job Creation Works
                      </h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Upload JD file - AI extracts ALL positions automatically</li>
                        <li>• Review extracted data for each position</li>
                        <li>• Add application deadline and form link</li>
                        <li>• Confirm to create job(s)</li>
                        <li>• For multiple positions, you'll go through each one step by step</li>
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5" />
                        <div>
                          <h4 className="font-semibold text-green-900 dark:text-green-100">
                            JD Analyzed Successfully!
                          </h4>
                          <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                            {extractedData.totalPositions} position(s) detected. Review and confirm each position below.
                          </p>
                        </div>
                      </div>
                    </div>

                    {extractedData.positions?.map((position: any, index: number) => (
                      <Card key={index} className="border-2">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-xl">
                              Position {index + 1} of {extractedData.totalPositions}
                            </CardTitle>
                            <Badge variant="outline">AI Extracted - Editable</Badge>
                          </div>
                          <CardDescription>Review and edit the extracted information before submitting</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                              <Label htmlFor={`company-${index}`}>Company *</Label>
                              <Input
                                id={`company-${index}`}
                                defaultValue={position.companyName}
                                onChange={(e) => { position.companyName = e.target.value; }}
                                required
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor={`position-${index}`}>Position *</Label>
                              <Input
                                id={`position-${index}`}
                                defaultValue={position.position}
                                onChange={(e) => { position.position = e.target.value; }}
                                required
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor={`location-${index}`}>Location</Label>
                              <Input
                                id={`location-${index}`}
                                defaultValue={position.location || ''}
                                onChange={(e) => { position.location = e.target.value; }}
                                placeholder="e.g., Bangalore, India"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor={`salary-${index}`}>Salary</Label>
                              <Input
                                id={`salary-${index}`}
                                defaultValue={position.salary || ''}
                                onChange={(e) => { position.salary = e.target.value; }}
                                placeholder="e.g., 8-10 LPA"
                              />
                            </div>
                          </div>

                          <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                              <Label htmlFor={`jobType-${index}`}>Job Type *</Label>
                              <Select
                                defaultValue={position.jobType}
                                onValueChange={(value) => { position.jobType = value; }}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select job type" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Full-time">Full-time</SelectItem>
                                  <SelectItem value="Part-time">Part-time</SelectItem>
                                  <SelectItem value="Internship">Internship</SelectItem>
                                  <SelectItem value="Contract">Contract</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor={`description-${index}`}>Description *</Label>
                            <Textarea
                              id={`description-${index}`}
                              rows={4}
                              defaultValue={position.description}
                              onChange={(e) => { position.description = e.target.value; }}
                              required
                            />
                          </div>

                          {position.requirements && (
                            <div className="grid gap-4 md:grid-cols-2">
                              <div className="space-y-2">
                                <Label htmlFor={`cgpa-${index}`}>Min CGPA</Label>
                                <Input
                                  id={`cgpa-${index}`}
                                  type="number"
                                  step="0.1"
                                  defaultValue={position.requirements.minCGPA || ''}
                                  onChange={(e) => { position.requirements.minCGPA = parseFloat(e.target.value) || null; }}
                                  placeholder="e.g., 7.0"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor={`experience-${index}`}>Experience</Label>
                                <Input
                                  id={`experience-${index}`}
                                  defaultValue={position.requirements.experience || 'Fresher'}
                                  onChange={(e) => { position.requirements.experience = e.target.value; }}
                                  placeholder="e.g., Fresher, 0-2 years"
                                />
                              </div>
                              <div className="space-y-2 md:col-span-2">
                                <Label htmlFor={`departments-${index}`}>Eligible Departments (comma-separated)</Label>
                                <Input
                                  id={`departments-${index}`}
                                  defaultValue={position.requirements.eligibleDepartments?.join(', ') || ''}
                                  onChange={(e) => {
                                    position.requirements.eligibleDepartments = e.target.value
                                      .split(',')
                                      .map((d: string) => d.trim())
                                      .filter(Boolean);
                                  }}
                                  placeholder="e.g., Computer Science, IT"
                                />
                              </div>
                              <div className="space-y-2 md:col-span-2">
                                <Label htmlFor={`skills-${index}`}>Required Skills (comma-separated)</Label>
                                <Textarea
                                  id={`skills-${index}`}
                                  rows={2}
                                  defaultValue={position.requirements.requiredSkills?.join(', ') || ''}
                                  onChange={(e) => {
                                    position.requirements.requiredSkills = e.target.value
                                      .split(',')
                                      .map((s: string) => s.trim())
                                      .filter(Boolean);
                                  }}
                                  placeholder="e.g., Java, Python, React"
                                />
                              </div>
                            </div>
                          )}

                          <div className="space-y-3 pt-4 border-t">
                            <div className="space-y-2">
                              <Label htmlFor={`deadline-${index}`}>Application Deadline *</Label>
                              <Input
                                id={`deadline-${index}`}
                                type="date"
                                required
                                onChange={(e) => {
                                  position.applicationDeadline = e.target.value;
                                }}
                              />
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor={`form-${index}`}>External Application Link *</Label>
                              <Input
                                id={`form-${index}`}
                                type="url"
                                placeholder="https://forms.google.com/..."
                                required
                                onChange={(e) => {
                                  position.externalApplicationLink = e.target.value;
                                }}
                              />
                            </div>

                            <Button
                              onClick={() => handleConfirmAIJob(position, index)}
                              disabled={isConfirming}
                              className="w-full"
                            >
                              {isConfirming ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Creating Job...
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="mr-2 h-4 w-4" />
                                  Confirm & Create Job {index + 1}
                                </>
                              )}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}

                    <Button variant="outline" onClick={() => {
                      setExtractedData(null);
                      setSelectedFile(null);
                    }}>
                      Start Over
                    </Button>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default AddJob;
