import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { useStudentAuth } from '@/contexts/StudentAuthContext';
import { studentAPI } from '@/lib/api';
import { Upload, FileText, Sparkles, User, Phone, MapPin, X } from 'lucide-react';

const StudentOnboarding = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, updateStudentProfile } = useStudentAuth();

  const [step, setStep] = useState<'upload' | 'form'>('upload');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStage, setUploadStage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.displayName || '',
    email: user?.email || '',
    phone: '',
    address: '',
    about: '',
    education: [] as Array<{ degree: string; institution: string; year: string; cgpa: string }>,
    skills: [] as string[],
    experience: [] as Array<{ title: string; company: string; duration: string; description: string }>,
  });

  const [newSkill, setNewSkill] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast({
          title: 'Invalid file type',
          description: 'Please upload a PDF file',
          variant: 'destructive',
        });
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: 'File too large',
          description: 'Please upload a file smaller than 5MB',
          variant: 'destructive',
        });
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleCVUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setUploadProgress(0);
    setUploadStage('Uploading CV...');

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) return prev;
          return prev + 10;
        });
      }, 300);

      setUploadStage('Analyzing document...');
      const response = await studentAPI.uploadCV(selectedFile);

      clearInterval(progressInterval);
      setUploadProgress(100);
      setUploadStage('Extracting information...');

      // Auto-fill form with extracted data
      const extractedData = response.extractedData;
      setFormData((prev) => ({
        ...prev,
        name: extractedData.name || prev.name,
        phone: extractedData.phone || prev.phone,
        address: extractedData.address || prev.address,
        about: extractedData.about || prev.about,
        education: extractedData.education || prev.education,
        skills: extractedData.skills || prev.skills,
        experience: extractedData.experience || prev.experience,
      }));

      setTimeout(() => {
        setStep('form');
        setIsUploading(false);
        toast({
          title: 'CV processed successfully',
          description: 'Please review and complete your profile',
        });
      }, 500);
    } catch (error: any) {
      console.error('CV upload error:', error);
      setIsUploading(false);
      toast({
        title: 'Upload failed',
        description: error.response?.data?.error || 'Failed to process CV',
        variant: 'destructive',
      });
    }
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()],
      }));
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const handleAddEducation = () => {
    setFormData((prev) => ({
      ...prev,
      education: [...prev.education, { degree: '', institution: '', year: '', cgpa: '' }],
    }));
  };

  const handleUpdateEducation = (index: number, field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      education: prev.education.map((edu, i) =>
        i === index ? { ...edu, [field]: value } : edu
      ),
    }));
  };

  const handleRemoveEducation = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.phone) {
      toast({
        title: 'Required fields missing',
        description: 'Please fill in name and phone number',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    try {
      await updateStudentProfile({
        ...formData,
        isProfileComplete: true,
      });

      toast({
        title: 'Profile created successfully',
        description: 'Welcome to BWU CareerHub!',
      });

      navigate('/student/dashboard');
    } catch (error: any) {
      console.error('Profile save error:', error);
      toast({
        title: 'Failed to save profile',
        description: error.response?.data?.error || 'Please try again',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold mb-2">Welcome to Brainware University!</h1>
          <p className="text-muted-foreground">Let's set up your profile to get started</p>
        </motion.div>

        <AnimatePresence mode="wait">
          {step === 'upload' && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <Card className="border-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    Upload Your CV
                  </CardTitle>
                  <CardDescription>
                    We'll use AI to extract information and pre-fill your profile
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {!isUploading ? (
                    <>
                      <div className="border-2 border-dashed rounded-lg p-12 text-center hover:border-primary transition-colors">
                        <input
                          type="file"
                          accept=".pdf"
                          onChange={handleFileSelect}
                          className="hidden"
                          id="cv-upload"
                        />
                        <label htmlFor="cv-upload" className="cursor-pointer">
                          {selectedFile ? (
                            <div className="space-y-2">
                              <FileText className="h-12 w-12 mx-auto text-primary" />
                              <p className="font-medium">{selectedFile.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <Upload className="h-12 w-12 mx-auto text-muted-foreground" />
                              <p className="font-medium">Click to upload CV</p>
                              <p className="text-sm text-muted-foreground">PDF format, max 5MB</p>
                            </div>
                          )}
                        </label>
                      </div>

                      <div className="flex gap-3">
                        <Button
                          onClick={handleCVUpload}
                          disabled={!selectedFile}
                          className="flex-1"
                          size="lg"
                        >
                          <Sparkles className="mr-2 h-4 w-4" />
                          Process with AI
                        </Button>
                        <Button
                          onClick={() => setStep('form')}
                          variant="outline"
                          size="lg"
                        >
                          Skip & Fill Manually
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-4 py-8">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="mx-auto w-16 h-16 flex items-center justify-center"
                      >
                        <Sparkles className="h-8 w-8 text-primary" />
                      </motion.div>
                      <p className="text-center font-medium">{uploadStage}</p>
                      <Progress value={uploadProgress} className="h-2" />
                      <p className="text-center text-sm text-muted-foreground">
                        {uploadProgress}% complete
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}

          {step === 'form' && (
            <motion.div
              key="form"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <form onSubmit={handleSubmit}>
                <Card className="border-2">
                  <CardHeader>
                    <CardTitle>Complete Your Profile</CardTitle>
                    <CardDescription>
                      Review and update the extracted information
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Basic Info */}
                    <div className="space-y-4">
                      <h3 className="font-semibold flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Basic Information
                      </h3>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">Full Name *</Label>
                          <Input
                            id="name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="email">Email</Label>
                          <Input
                            id="email"
                            type="email"
                            value={formData.email}
                            disabled
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="phone">
                            <Phone className="inline h-3 w-3 mr-1" />
                            Phone Number *
                          </Label>
                          <Input
                            id="phone"
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="address">
                            <MapPin className="inline h-3 w-3 mr-1" />
                            Address
                          </Label>
                          <Input
                            id="address"
                            value={formData.address}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="about">About</Label>
                        <Textarea
                          id="about"
                          value={formData.about}
                          onChange={(e) => setFormData({ ...formData, about: e.target.value })}
                          rows={3}
                          placeholder="Brief introduction about yourself..."
                        />
                      </div>
                    </div>

                    {/* Skills */}
                    <div className="space-y-4">
                      <h3 className="font-semibold">Skills</h3>

                      <div className="flex gap-2">
                        <Input
                          value={newSkill}
                          onChange={(e) => setNewSkill(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                          placeholder="Add a skill..."
                        />
                        <Button type="button" onClick={handleAddSkill}>Add</Button>
                      </div>

                      {formData.skills.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {formData.skills.map((skill) => (
                            <Badge key={skill} variant="secondary" className="gap-1">
                              {skill}
                              <X
                                className="h-3 w-3 cursor-pointer hover:text-destructive"
                                onClick={() => handleRemoveSkill(skill)}
                              />
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Education */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold">Education</h3>
                        <Button type="button" onClick={handleAddEducation} variant="outline" size="sm">
                          Add Education
                        </Button>
                      </div>

                      {formData.education.map((edu, index) => (
                        <Card key={index} className="p-4">
                          <div className="space-y-3">
                            <div className="flex justify-between items-start">
                              <h4 className="font-medium">Education {index + 1}</h4>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveEducation(index)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <Input
                                placeholder="Degree"
                                value={edu.degree}
                                onChange={(e) => handleUpdateEducation(index, 'degree', e.target.value)}
                              />
                              <Input
                                placeholder="Institution"
                                value={edu.institution}
                                onChange={(e) => handleUpdateEducation(index, 'institution', e.target.value)}
                              />
                              <Input
                                placeholder="Year"
                                value={edu.year}
                                onChange={(e) => handleUpdateEducation(index, 'year', e.target.value)}
                              />
                              <Input
                                placeholder="CGPA"
                                value={edu.cgpa}
                                onChange={(e) => handleUpdateEducation(index, 'cgpa', e.target.value)}
                              />
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setStep('upload')}
                        disabled={isSaving}
                      >
                        Back
                      </Button>
                      <Button type="submit" className="flex-1" disabled={isSaving}>
                        {isSaving ? 'Saving...' : 'Complete Profile'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default StudentOnboarding;
