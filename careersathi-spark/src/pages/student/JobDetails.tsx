import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { placementAPI } from '@/lib/api';
import {
    Building2,
    MapPin,
    Banknote,
    Calendar,
    Briefcase,
    GraduationCap,
    CheckCircle2,
    ArrowLeft,
    Sparkles,
    ExternalLink
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Loader2 } from 'lucide-react';

const JobDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { toast } = useToast();
    const [job, setJob] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchJob = async () => {
            try {
                setLoading(true);
                if (!id) return;
                const data = await placementAPI.getById(id);
                setJob(data.placement);
            } catch (error) {
                console.error("Error fetching job:", error);
                toast({
                    title: "Error",
                    description: "Failed to load job details.",
                    variant: "destructive"
                });
            } finally {
                setLoading(false);
            }
        };

        fetchJob();
    }, [id, toast]);

    const handleApply = () => {
        if (job?.externalApplicationLink) {
            window.open(job.externalApplicationLink, '_blank', 'noopener,noreferrer');
        } else {
            toast({
                title: "Internal Application",
                description: "This feature is coming soon.",
            });
        }
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        );
    }

    if (!job) {
        return (
            <div className="flex flex-col h-screen items-center justify-center bg-gray-50 dark:bg-gray-950 space-y-4">
                <h2 className="text-2xl font-bold text-gray-800">Job Not Found</h2>
                <Button onClick={() => navigate('/student/dashboard')}>Back to Dashboard</Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6 md:p-12 font-sans">
            <div className="max-w-5xl mx-auto space-y-8">

                {/* Back Button */}
                <Button
                    variant="ghost"
                    onClick={() => navigate('/student/dashboard')}
                    className="pl-0 hover:bg-transparent hover:text-primary mb-4"
                >
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back to Jobs
                </Button>

                {/* Header Section */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 border border-gray-100 dark:border-gray-800 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                        <Briefcase className="h-48 w-48" />
                    </div>

                    <div className="relative z-10">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="h-16 w-16 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-2xl border border-blue-100 dark:border-blue-800">
                                        {job.companyName.charAt(0)}
                                    </div>
                                    <div>
                                        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{job.position}</h1>
                                        <div className="flex items-center text-gray-600 dark:text-gray-400 mt-1">
                                            <Building2 className="h-4 w-4 mr-2" />
                                            <span className="font-medium">{job.companyName}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-3 mt-4">
                                    <Badge variant="secondary" className="px-3 py-1 flex items-center gap-1">
                                        <MapPin className="h-3 w-3" /> {job.location}
                                    </Badge>
                                    <Badge variant="secondary" className="px-3 py-1 flex items-center gap-1">
                                        <Banknote className="h-3 w-3" /> {job.salary}
                                    </Badge>
                                    <Badge variant="secondary" className="px-3 py-1 flex items-center gap-1">
                                        <Briefcase className="h-3 w-3" /> {job.jobType}
                                    </Badge>
                                    <Badge variant="outline" className={`px-3 py-1 flex items-center gap-1 ${new Date(job.applicationDeadline) < new Date() ? 'text-red-500 border-red-200 bg-red-50' : 'text-green-600 border-green-200 bg-green-50'
                                        }`}>
                                        <Calendar className="h-3 w-3" /> Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}
                                    </Badge>
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3 min-w-[200px]">
                                <Button
                                    onClick={handleApply}
                                    className="w-full bg-[#AD8B73] hover:bg-[#8c6b56] text-white"
                                    size="lg"
                                >
                                    Apply Now <ExternalLink className="h-4 w-4 ml-2" />
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => navigate('/student/interview-prep', { state: { jobId: job._id } })}
                                    className="w-full border-blue-200 text-blue-700 hover:bg-blue-50"
                                    size="lg"
                                >
                                    <Sparkles className="h-4 w-4 mr-2" /> Prepare for Interview
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        <Card className="border-none shadow-sm bg-white dark:bg-gray-900">
                            <CardHeader>
                                <CardTitle className="text-xl">Job Description</CardTitle>
                            </CardHeader>
                            <CardContent className="prose dark:prose-invert max-w-none text-gray-600 dark:text-gray-300">
                                <ReactMarkdown>
                                    {job.description}
                                </ReactMarkdown>
                            </CardContent>
                        </Card>

                        <Card className="border-none shadow-sm bg-white dark:bg-gray-900">
                            <CardHeader>
                                <CardTitle className="text-xl">Responsibilities</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-2">
                                    {job.responsibilities?.map((res: string, i: number) => (
                                        <li key={i} className="flex items-start gap-2 text-gray-600 dark:text-gray-300">
                                            <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                                            <span>{res}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <Card className="border-none shadow-sm bg-white dark:bg-gray-900">
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <GraduationCap className="h-5 w-5 text-indigo-500" /> Requirements
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {job.requirements?.minCGPA && (
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">Minimum CGPA</p>
                                        <p className="font-semibold">{job.requirements.minCGPA}</p>
                                    </div>
                                )}
                                {job.requirements?.experience && (
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">Experience</p>
                                        <p className="font-semibold">{job.requirements.experience}</p>
                                    </div>
                                )}
                                {job.requirements?.degreeRequired?.length > 0 && (
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">Degrees</p>
                                        <div className="flex flex-wrap gap-2 mt-1">
                                            {job.requirements.degreeRequired.map((deg: string, i: number) => (
                                                <Badge key={i} variant="outline">{deg}</Badge>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {job.requirements?.requiredSkills?.length > 0 && (
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">Skills</p>
                                        <div className="flex flex-wrap gap-2 mt-1">
                                            {job.requirements.requiredSkills.map((skill: string, i: number) => (
                                                <Badge key={i} className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 hover:bg-gray-200">
                                                    {skill}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="border-none shadow-sm bg-white dark:bg-gray-900">
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Sparkles className="h-5 w-5 text-amber-500" /> Benefits
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-2">
                                    {job.benefits?.map((ben: string, i: number) => (
                                        <li key={i} className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-2">
                                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                                            {ben}
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default JobDetails;
