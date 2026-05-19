import { motion } from "framer-motion";
import JobCard from "@/components/JobCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { placementAPI } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const Jobs = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("active");
  const { toast } = useToast();

  // Fetch jobs from backend
  const { data: jobs = [], isLoading, isError, error } = useQuery({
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

  // Show error toast if fetch fails
  if (isError) {
    toast({
      title: "Error loading jobs",
      description: error instanceof Error ? error.message : "Failed to fetch jobs",
      variant: "destructive",
    });
  }

  const filteredJobs = jobs.filter(
    (job: any) => {
      const matchesSearch = job.position?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.jobTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.companyName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.location?.toLowerCase().includes(searchQuery.toLowerCase());

      const isExpired = new Date(job.applicationDeadline) < new Date();

      let matchesStatus = false;
      if (statusFilter === "all") {
        matchesStatus = true;
      } else if (statusFilter === "active") {
        matchesStatus = job.status === "active" && !isExpired;
      } else if (statusFilter === "closed") {
        matchesStatus = job.status === "closed" || isExpired;
      }

      return matchesSearch && matchesStatus;
    }
  );

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Job Management</h1>
          <p className="text-muted-foreground">Manage all placement opportunities</p>
        </div>
        <Button onClick={() => navigate("/jobs/add")}>
          <Plus className="mr-2 h-4 w-4" />
          Add New Job
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search jobs by title, company, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">Active Jobs</SelectItem>
            <SelectItem value="closed">Closed Jobs</SelectItem>
            <SelectItem value="all">All Jobs</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-3 text-muted-foreground">Loading jobs...</span>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <p>
              Showing {filteredJobs.length} of {jobs.length} jobs
            </p>
          </div>

          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
          >
            {filteredJobs.map((job: any) => (
              <motion.div key={job._id} variants={item}>
                <JobCard job={job} />
              </motion.div>
            ))}
          </motion.div>

          {filteredJobs.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                {jobs.length === 0
                  ? "No jobs created yet. Click 'Add New Job' to create one."
                  : "No jobs found matching your search."}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Jobs;
