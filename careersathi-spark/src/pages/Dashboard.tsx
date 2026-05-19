import { motion } from "framer-motion";
import StatsCard from "@/components/StatsCard";
import JobCard from "@/components/JobCard";
import { Button } from "@/components/ui/button";
import { Plus, Loader2, Briefcase, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { placementAPI } from "@/lib/api";

const Dashboard = () => {
  const navigate = useNavigate();

  // Fetch jobs from backend
  const { data: jobs = [], isLoading: jobsLoading } = useQuery({
    queryKey: ['placements'],
    queryFn: async () => {
      const response = await placementAPI.getAll();
      return response.placements || [];
    },
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    staleTime: 5 * 60 * 1000, // Data stays fresh for 5 minutes
  });

  const recentJobs = jobs.slice(0, 3);

  // Calculate real stats - only job-related stats
  const activeJobsCount = jobs.filter((job: any) => new Date(job.applicationDeadline) > new Date()).length;

  const stats = [
    {
      label: "Active Jobs",
      value: activeJobsCount,
      change: "Open positions",
      trend: "up" as const,
    },
    {
      label: "Total Jobs",
      value: jobs.length,
      change: "All postings",
      trend: "up" as const,
    },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Welcome to Brainware University Placement Portal</p>
        </div>
      </div>

      {jobsLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid gap-4 md:grid-cols-2"
        >
          {stats.map((stat) => (
            <motion.div key={stat.label} variants={item}>
              <StatsCard stat={stat} />
            </motion.div>
          ))}
        </motion.div>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-foreground">Recent Job Postings</h2>
          <Button onClick={() => navigate("/jobs/add")}>
            <Plus className="mr-2 h-4 w-4" />
            Add New Job
          </Button>
        </div>

        {jobsLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-muted-foreground">Loading jobs...</span>
          </div>
        ) : recentJobs.length > 0 ? (
          <>
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
            >
              {recentJobs.map((job: any) => (
                <motion.div key={job._id} variants={item}>
                  <JobCard job={job} />
                </motion.div>
              ))}
            </motion.div>

            <div className="flex justify-center pt-4">
              <Button variant="outline" onClick={() => navigate("/jobs")}>
                View All Jobs
              </Button>
            </div>
          </>
        ) : (
          <div className="text-center py-12 border-2 border-dashed rounded-lg">
            <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground mb-4">No jobs created yet</p>
            <Button onClick={() => navigate("/jobs/add")}>
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Job
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
