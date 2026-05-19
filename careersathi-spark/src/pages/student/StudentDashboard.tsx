import { useEffect, useState } from 'react';
import { useStudentAuth } from '@/contexts/StudentAuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Search,
  ChevronDown,
  Clock,
  Briefcase,
  MapPin,
  Banknote,
  GraduationCap,
  Sparkles,
  ArrowRight,
  LogOut,
  Bookmark
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useQuery } from '@tanstack/react-query';
import { placementAPI, studentAPI } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  signInWithPopup,
  User as FirebaseUser
} from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';

interface Job {
  _id: string;
  position: string;
  companyName: string;
  location: string;
  salary: string;
  jobType: string;
  requirements: {
    requiredSkills: string[];
    experience: string;
  };
  description: string;
  status: string;
  applicationDeadline: string;
  externalApplicationLink?: string;
}

const StudentDashboard = () => {
  const { user, studentData, loading, refreshStudentData, logout } = useStudentAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null);
  const [bookmarkedJobs, setBookmarkedJobs] = useState<string[]>([]);

  // Update bookmarks from student data
  useEffect(() => {
    if (studentData?.bookmarks) {
      // Handle both array of strings and array of objects (if populated)
      const bookmarkIds = studentData.bookmarks.map((b: any) =>
        typeof b === 'string' ? b : b._id
      );
      setBookmarkedJobs(bookmarkIds);
    }
  }, [studentData]);

  // Filter States
  const [selectedJobTypes, setSelectedJobTypes] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string[]>(['active']);
  const [sortBy, setSortBy] = useState('relevance');

  // Fetch jobs
  const { data: jobsResponse, isLoading } = useQuery({
    queryKey: ['student-placements'],
    queryFn: () => placementAPI.getAll(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const jobs = (jobsResponse as any)?.placements || [];

  // Filter Logic
  const activeJobs = jobs.filter((job: Job) => {
    // Status Filter
    // Determine job status: active or closed
    const isJobExpired = new Date(job.applicationDeadline) < new Date();
    const jobStatus = (job.status === 'active' && !isJobExpired) ? 'active' : 'closed';

    const matchesStatus = selectedStatus.length === 0 || selectedStatus.includes(jobStatus);
    if (!matchesStatus) return false;

    // Search Query
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      job.position.toLowerCase().includes(query) ||
      job.companyName.toLowerCase().includes(query) ||
      job.location.toLowerCase().includes(query);

    // Job Type Filter
    const matchesType = selectedJobTypes.length === 0 ||
      (job.jobType && selectedJobTypes.includes(job.jobType));

    // Location Filter (Simplified)
    const matchesLocation = selectedLocations.length === 0 ||
      selectedLocations.some(loc => job.location.toLowerCase().includes(loc.toLowerCase()));

    return matchesSearch && matchesType && matchesLocation;
  });

  const isJobActive = (job: Job) => {
    return job.status === 'active' && new Date(job.applicationDeadline) > new Date();
  };

  const handleApply = (job: Job) => {
    if (job.externalApplicationLink) {
      window.open(job.externalApplicationLink, '_blank', 'noopener,noreferrer');
    } else {
      toast({
        title: "Internal Application",
        description: "This feature is coming soon.",
      });
    }
  };

  const handleBookmark = async (jobId: string) => {
    if (!user) return;

    try {
      // Optimistic update
      const isBookmarked = bookmarkedJobs.includes(jobId);
      setBookmarkedJobs(prev =>
        isBookmarked ? prev.filter(id => id !== jobId) : [...prev, jobId]
      );

      const response = await studentAPI.toggleBookmark(jobId, user.uid);

      if (!response.success) {
        // Revert on failure
        setBookmarkedJobs(prev =>
          isBookmarked ? [...prev, jobId] : prev.filter(id => id !== jobId)
        );
        toast({
          title: "Error",
          description: "Failed to update bookmark",
          variant: "destructive"
        });
      } else {
        toast({
          title: response.isBookmarked ? "Saved" : "Removed",
          description: response.isBookmarked ? "Job saved to bookmarks" : "Job removed from bookmarks",
        });
        // Background refresh to keep data in sync
        refreshStudentData();
      }
    } catch (error) {
      console.error('Bookmark error:', error);
      toast({
        title: "Error",
        description: "Something went wrong",
        variant: "destructive"
      });
    }
  };

  const toggleJobType = (type: string) => {
    setSelectedJobTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const toggleStatus = (status: string) => {
    setSelectedStatus(prev =>
      prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status]
    );
  };

  if (loading || isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 dark:from-gray-900 dark:to-gray-950 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 bg-white rounded-xl shadow-sm flex items-center justify-center border border-gray-100 p-1">
              <img src="/brainware-logo.png" alt="Brainware University" className="h-full w-full object-contain" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                Brainware University
              </h1>
              <p className="text-sm text-gray-500 font-medium">Student Placement Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button
              className="bg-[#004D80] hover:bg-[#003d66] text-white gap-2"
              onClick={() => navigate('/student/performance')}
            >
              <Briefcase className="h-4 w-4" />
              Your Performance
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger className="outline-none">
                <div className="flex items-center gap-3 pl-4 border-l border-gray-200 cursor-pointer">
                  <div className="h-10 w-10 rounded-lg bg-gray-500 flex items-center justify-center text-white font-medium">
                    {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className="hidden md:block text-sm text-left">
                    <p className="font-semibold text-gray-900 dark:text-gray-100">
                      {user?.displayName || 'Student'}
                    </p>
                  </div>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={async () => {
                  await logout();
                  navigate('/student/login');
                }} className="text-red-600 focus:text-red-600">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="hidden lg:block space-y-6">
            <div className="bg-[#FFF8F0] dark:bg-gray-800 p-6 rounded-2xl border border-[#E8DED5] dark:border-gray-700">
              <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search jobs or companies..."
                  className="pl-9 bg-white dark:bg-gray-900 border-gray-200"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Status Filter */}
              <div className="space-y-4">
                <div className="flex items-center justify-between cursor-pointer">
                  <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100">Application Status</h3>
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                </div>
                <div className="space-y-3">
                  {['active', 'closed'].map((status) => (
                    <div key={status} className="flex items-center space-x-2">
                      <Checkbox
                        id={status}
                        checked={selectedStatus.includes(status)}
                        onCheckedChange={() => toggleStatus(status)}
                        className="border-gray-300"
                      />
                      <label
                        htmlFor={status}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-gray-700 dark:text-gray-300 capitalize"
                      >
                        {status}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="h-px bg-[#E8DED5] dark:bg-gray-700 my-6" />
              <div className="space-y-4">
                <div className="flex items-center justify-between cursor-pointer">
                  <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100">Job Type</h3>
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                </div>
                <div className="space-y-3">
                  {['Internship', 'Full-time', 'Part-time', 'Contract'].map((type) => (
                    <div key={type} className="flex items-center space-x-2">
                      <Checkbox
                        id={type}
                        checked={selectedJobTypes.includes(type)}
                        onCheckedChange={() => toggleJobType(type)}
                        className="border-gray-300"
                      />
                      <label
                        htmlFor={type}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-gray-700 dark:text-gray-300"
                      >
                        {type}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="h-px bg-[#E8DED5] dark:bg-gray-700 my-6" />

              {/* Location Filter (Mock) */}
              <div className="space-y-4">
                <div className="flex items-center justify-between cursor-pointer">
                  <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100">Location</h3>
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                </div>
                <div className="space-y-3">
                  {['Remote', 'On-site', 'Hybrid'].map((loc) => (
                    <div key={loc} className="flex items-center space-x-2">
                      <Checkbox id={`loc-${loc}`} className="border-gray-300" />
                      <label htmlFor={`loc-${loc}`} className="text-sm font-medium leading-none text-gray-700 dark:text-gray-300">
                        {loc}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="h-px bg-[#E8DED5] dark:bg-gray-700 my-6" />

              <Button
                className="w-full bg-[#004D80] hover:bg-[#003d66] text-white"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedJobTypes([]);
                  setSelectedStatus(['active']);
                }}>
                Apply Filters
              </Button>
              <Button variant="ghost" className="w-full mt-2 text-gray-500 hover:bg-transparent hover:text-gray-700" onClick={() => {
                setSearchQuery('');
                setSelectedJobTypes([]);
                setSelectedStatus(['active']);
              }}>
                Clear All
              </Button>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-4">
            {/* Job List */}
            <div className="space-y-4">
              {activeJobs.length > 0 ? (
                activeJobs.map((job: Job) => (
                  <motion.div
                    key={job._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card className="hover:shadow-md transition-all duration-200 border-none shadow-sm bg-white dark:bg-gray-800 rounded-xl overflow-hidden">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex gap-4">
                            {/* Company Logo / Icon */}
                            <div className="h-12 w-12 rounded-full bg-white border border-gray-100 shadow-sm flex items-center justify-center overflow-hidden shrink-0">
                              {/* Placeholder Google Logo style or Generic */}
                              <div className="font-bold text-xl text-blue-600">G</div>
                            </div>

                            <div className="flex-1">
                              <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 mb-1">
                                {job.position}
                              </h3>
                              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mb-3">
                                {job.companyName}
                              </p>

                              <div className="flex flex-wrap gap-2 mb-4">
                                {job.jobType && (
                                  <Badge className="font-normal bg-[#FFEDD5] text-[#9A3412] hover:bg-[#FFEDD5] border-none px-3 py-0.5 rounded-full">
                                    {job.jobType}
                                  </Badge>
                                )}
                                <Badge className="font-normal bg-gray-100 text-gray-600 hover:bg-gray-100 border-none px-3 py-0.5 rounded-full">
                                  {job.location}
                                </Badge>
                                {job.salary && (
                                  <Badge className="font-normal bg-green-100 text-green-700 hover:bg-green-100 border-none px-3 py-0.5 rounded-full flex items-center gap-1">
                                    <Banknote className="h-3 w-3" />
                                    {job.jobType === 'Internship' ? 'Stipend: ' : 'Salary: '}
                                    {job.salary}
                                  </Badge>
                                )}
                              </div>

                              <div className="h-px bg-gray-100 w-full my-4"></div>

                              <div className="flex items-center justify-between">
                                <p className="text-xs text-gray-400">
                                  Application Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-3">
                            <Button
                              variant="ghost"
                              size="icon"
                              className={`rounded-full h-8 w-8 transition-colors ${bookmarkedJobs.includes(job._id)
                                  ? "text-yellow-500 bg-yellow-50 hover:bg-yellow-100 hover:text-yellow-600"
                                  : "text-gray-400 hover:text-rose-500 hover:bg-rose-50"
                                }`}
                              onClick={() => handleBookmark(job._id)}
                            >
                              <Bookmark className={`h-4 w-4 ${bookmarkedJobs.includes(job._id) ? "fill-current" : ""}`} />
                            </Button>
                          </div>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <p className="text-xs text-gray-400 mt-1">
                            Posted recently
                          </p>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              className="rounded-full px-4 h-9 text-sm font-medium border-blue-200 text-blue-700 hover:bg-blue-50"
                              onClick={() => navigate('/student/interview-prep', { state: { jobId: job._id } })}
                            >
                              <Sparkles className="h-3 w-3 mr-2" />
                              Prepare
                            </Button>
                            <Button
                              className="bg-[#AD8B73] hover:bg-[#8c6b56] text-white rounded-full px-6 h-9 text-sm font-medium"
                              onClick={() => navigate(`/student/jobs/${job._id}`)}
                            >
                              View Details
                              <div className="ml-2 bg-white/20 rounded-full p-0.5">
                                <ArrowRight className="h-3 w-3" />
                              </div>
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-20 bg-white/50 dark:bg-gray-800 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
                  <div className="mx-auto h-16 w-16 bg-gray-50 dark:bg-gray-900 rounded-full flex items-center justify-center mb-4">
                    <Search className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">No jobs found</h3>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
