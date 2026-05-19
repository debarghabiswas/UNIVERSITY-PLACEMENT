import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Award,
  BarChart3,
  Brain,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";

import { useStudentAuth } from "@/contexts/StudentAuthContext";
import { studentAPI } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";

interface InterviewFeedback {
  score?: number;
  strengths?: string[];
  improvements?: string[];
  sampleAnswer?: string;
}

interface InterviewAttempt {
  questionIndex?: number;
  question?: string;
  feedback?: InterviewFeedback;
  recordedAt?: string;
}

interface InterviewQuestion {
  category?: string;
}

interface InterviewPlacement {
  position?: string;
  companyName?: string;
}

interface InterviewSessionRecord {
  _id: string;
  createdAt?: string;
  jobPosition?: string;
  companyName?: string;
  status?: "in-progress" | "completed" | "abandoned" | string;
  sessionStatus?: "in-progress" | "completed" | "abandoned" | string;
  placementId?: InterviewPlacement | string;
  questions?: InterviewQuestion[];
  attempts?: InterviewAttempt[];
  sessionStats?: {
    totalQuestions?: number;
    questionsAttempted?: number;
    averageScore?: number;
    bestScore?: number;
    worstScore?: number;
    completedAt?: string;
  };
}

const normalizeSession = (
  session: InterviewSessionRecord,
): InterviewSessionRecord => ({
  ...session,
  sessionStatus: session.sessionStatus || session.status || "in-progress",
  attempts: session.attempts || [],
  questions: session.questions || [],
  sessionStats: session.sessionStats || {},
});

const Performance = () => {
  const navigate = useNavigate();
  const { user, studentData, loading: authLoading } = useStudentAuth();
  const studentId = studentData?._id || user?.uid;

  const { data: sessions = [], isLoading } = useQuery<InterviewSessionRecord[]>(
    {
      queryKey: ["student-performance", studentId],
      queryFn: async () => {
        if (!studentId) return [];

        const response =
          await studentAPI.getStudentInterviewSessions(studentId);
        const sessionList = (response.sessions ||
          response.data ||
          []) as InterviewSessionRecord[];

        return Promise.all(
          sessionList.map(async (session) => {
            if (
              session.attempts?.length ||
              session.sessionStats?.averageScore !== undefined
            ) {
              return normalizeSession(session);
            }

            try {
              const detailResponse = await studentAPI.getInterviewSession(
                session._id,
              );
              const detailedSession =
                detailResponse.session || detailResponse.data || detailResponse;
              return normalizeSession(
                detailedSession as InterviewSessionRecord,
              );
            } catch {
              return normalizeSession(session);
            }
          }),
        );
      },
      enabled: Boolean(studentId),
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      staleTime: 5 * 60 * 1000,
    },
  );

  const normalizedSessions = sessions.map(normalizeSession);

  const completedSessions = normalizedSessions.filter(
    (session) => session.sessionStatus === "completed",
  );
  const totalAttempts = normalizedSessions.reduce(
    (count, session) => count + (session.attempts?.length || 0),
    0,
  );
  const totalQuestionsAttempted = normalizedSessions.reduce(
    (count, session) =>
      count +
      (session.sessionStats?.questionsAttempted ||
        session.attempts?.length ||
        0),
    0,
  );

  const averageScore = normalizedSessions.length
    ? normalizedSessions.reduce(
        (sum, session) => sum + (session.sessionStats?.averageScore || 0),
        0,
      ) / sessions.length
    : 0;

  const bestScore = normalizedSessions.length
    ? Math.max(
        ...normalizedSessions.flatMap((session) => {
          const sessionBest = session.sessionStats?.bestScore;
          const attemptBest = session.attempts?.length
            ? Math.max(
                ...session.attempts.map(
                  (attempt) => attempt.feedback?.score || 0,
                ),
              )
            : 0;
          return [sessionBest || 0, attemptBest];
        }),
      )
    : 0;

  const readyScore = Math.round(Math.min(100, averageScore * 10));
  const completionRate = sessions.length
    ? Math.round((completedSessions.length / sessions.length) * 100)
    : 0;

  const categoryStats: Record<string, { total: number; count: number }> =
    normalizedSessions.reduce(
      (acc, session) => {
        (session.attempts || []).forEach((attempt) => {
          const category =
            session.questions?.[attempt.questionIndex]?.category || "General";
          const score = attempt.feedback?.score;

          if (typeof score !== "number") return;

          if (!acc[category]) {
            acc[category] = { total: 0, count: 0 };
          }

          acc[category].total += score;
          acc[category].count += 1;
        });

        return acc;
      },
      {} as Record<string, { total: number; count: number }>,
    );

  const categoryRows = Object.entries(categoryStats)
    .map(([category, value]) => ({
      category,
      score: value.count ? value.total / value.count : 0,
    }))
    .sort((left, right) => right.score - left.score)
    .slice(0, 4);

  const recentSessions = [...sessions]
    .sort(
      (left, right) =>
        new Date(right.createdAt || 0).getTime() -
        new Date(left.createdAt || 0).getTime(),
    )
    .slice(0, 4);

  const latestStrengths = Array.from(
    new Set(
      normalizedSessions
        .flatMap((session) => session.attempts || [])
        .flatMap((attempt) => attempt.feedback?.strengths || []),
    ),
  ).slice(0, 4) as string[];

  const latestImprovements = Array.from(
    new Set(
      normalizedSessions
        .flatMap((session) => session.attempts || [])
        .flatMap((attempt) => attempt.feedback?.improvements || []),
    ),
  ).slice(0, 4) as string[];

  const scoreTone = (score: number) => {
    if (score >= 8) return "text-emerald-600";
    if (score >= 6) return "text-amber-600";
    return "text-rose-600";
  };

  const scoreBadge = (
    score: number,
  ): "default" | "secondary" | "destructive" => {
    if (score >= 8) return "default";
    if (score >= 6) return "secondary";
    return "destructive";
  };

  const scoreLabel = (score: number) => {
    if (score >= 8) return "Strong";
    if (score >= 6) return "Growing";
    return "Needs focus";
  };

  const formatDate = (value?: string) => {
    if (!value) return "Recently";
    return new Date(value).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const loading = authLoading || isLoading;

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-gradient-to-br from-orange-50 via-white to-orange-50 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900">
        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="h-3 w-3 animate-pulse rounded-full bg-primary" />
          Loading your performance...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 font-sans dark:from-gray-900 dark:via-gray-950 dark:to-gray-900">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-orange-100 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <img
                src="/brainware-logo.png"
                alt="Brainware University"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <Button
                variant="ghost"
                onClick={() => navigate("/student/dashboard")}
                className="-ml-3 mb-2 px-3 text-sm text-muted-foreground hover:bg-transparent hover:text-foreground"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Button>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
                Your Performance
              </h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Track interview practice, progress, and the skills that need the
                most attention.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={() => navigate("/student/dashboard")}
            >
              Explore Jobs
            </Button>
          </div>
        </div>

        {sessions.length === 0 ? (
          <Card className="border-orange-100 bg-white/90 shadow-sm backdrop-blur dark:border-gray-800 dark:bg-gray-900/90">
            <CardContent className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-[#004D80] dark:bg-gray-800">
                <Target className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                No interview sessions yet
              </h2>
              <p className="mt-2 max-w-xl text-sm text-gray-500 dark:text-gray-400">
                Start an interview practice session to see your score trends,
                completion rate, strengths, and improvement areas here.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button
                  className="bg-[#004D80] text-white hover:bg-[#003d66]"
                  onClick={() => navigate("/student/interview-prep")}
                >
                  <Sparkles className="mr-2 h-4 w-4" />
                  Start Practice
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate("/student/dashboard")}
                >
                  Back to Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
            >
              {[
                {
                  label: "Interview Sessions",
                  value: sessions.length,
                  change: `${completedSessions.length} completed`,
                  icon: CalendarClock,
                },
                {
                  label: "Average Score",
                  value: `${averageScore.toFixed(1)}/10`,
                  change: `${readyScore}% interview ready`,
                  icon: TrendingUp,
                },
                {
                  label: "Best Score",
                  value: `${bestScore.toFixed(1)}/10`,
                  change: `${completionRate}% completion rate`,
                  icon: Award,
                },
                {
                  label: "Questions Attempted",
                  value: totalQuestionsAttempted,
                  change: `${totalAttempts} total attempts`,
                  icon: Clock3,
                },
              ].map((stat) => (
                <Card
                  key={stat.label}
                  className="border-orange-100 bg-white/90 shadow-sm backdrop-blur dark:border-gray-800 dark:bg-gray-900/90"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                          {stat.label}
                        </p>
                        <h2 className="mt-2 text-3xl font-bold text-gray-900 dark:text-gray-100">
                          {stat.value}
                        </h2>
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                          {stat.change}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-orange-50 p-3 text-[#004D80] dark:bg-gray-800">
                        <stat.icon className="h-5 w-5" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </motion.div>

            <div className="grid gap-6 xl:grid-cols-3">
              <Card className="xl:col-span-2 border-orange-100 bg-white/90 shadow-sm backdrop-blur dark:border-gray-800 dark:bg-gray-900/90">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-[#004D80]" />
                    Skill Progress
                  </CardTitle>
                  <CardDescription>
                    Average interview performance by question category.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  {categoryRows.length > 0 ? (
                    categoryRows.map((row) => {
                      const percent = Math.round(
                        Math.min(100, (row.score / 10) * 100),
                      );

                      return (
                        <div key={row.category} className="space-y-2">
                          <div className="flex items-center justify-between gap-3 text-sm">
                            <span className="font-medium text-gray-700 dark:text-gray-300">
                              {row.category}
                            </span>
                            <span
                              className={`font-semibold ${scoreTone(row.score)}`}
                            >
                              {row.score.toFixed(1)}/10
                            </span>
                          </div>
                          <Progress
                            value={percent}
                            className="h-3 bg-orange-100 dark:bg-gray-800"
                          />
                        </div>
                      );
                    })
                  ) : (
                    <div className="rounded-2xl border border-dashed border-orange-200 p-6 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
                      Category-based scores will appear after you complete a few
                      interview attempts.
                    </div>
                  )}

                  <Separator className="bg-orange-100 dark:bg-gray-800" />

                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="rounded-2xl bg-orange-50 p-4 dark:bg-gray-800/70">
                      <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Ready score
                      </p>
                      <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {readyScore}%
                      </p>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Based on your average feedback score.
                      </p>
                    </div>
                    <div className="rounded-2xl bg-orange-50 p-4 dark:bg-gray-800/70">
                      <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Consistency
                      </p>
                      <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {completionRate}%
                      </p>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        How many sessions you completed.
                      </p>
                    </div>
                    <div className="rounded-2xl bg-orange-50 p-4 dark:bg-gray-800/70">
                      <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Attempts
                      </p>
                      <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {totalAttempts}
                      </p>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Total recorded answers across sessions.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-orange-100 bg-white/90 shadow-sm backdrop-blur dark:border-gray-800 dark:bg-gray-900/90">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-[#004D80]" />
                    Insights
                  </CardTitle>
                  <CardDescription>
                    What is working and what needs attention.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      Strengths
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {latestStrengths.length > 0 ? (
                        latestStrengths.map((item) => (
                          <Badge
                            key={item}
                            variant="secondary"
                            className="rounded-full px-3 py-1"
                          >
                            {item}
                          </Badge>
                        ))
                      ) : (
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Complete more attempts to surface strengths.
                        </p>
                      )}
                    </div>
                  </div>

                  <Separator className="bg-orange-100 dark:bg-gray-800" />

                  <div>
                    <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                      <Sparkles className="h-4 w-4 text-amber-500" />
                      Improve next
                    </div>
                    <div className="space-y-2">
                      {latestImprovements.length > 0 ? (
                        latestImprovements.map((item) => (
                          <div
                            key={item}
                            className="rounded-xl border border-orange-100 bg-orange-50 px-3 py-2 text-sm text-gray-700 dark:border-gray-800 dark:bg-gray-800/70 dark:text-gray-300"
                          >
                            {item}
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Your next session feedback will appear here.
                        </p>
                      )}
                    </div>
                  </div>

                  <Separator className="bg-orange-100 dark:bg-gray-800" />

                  <div className="rounded-2xl bg-[#004D80]/5 p-4 dark:bg-[#004D80]/10">
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      Next goal
                    </p>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                      Push your average score beyond{" "}
                      <span className="font-semibold">8/10</span> by revisiting
                      low-scoring categories and practicing one interview a day.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="border-orange-100 bg-white/90 shadow-sm backdrop-blur dark:border-gray-800 dark:bg-gray-900/90">
              <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>Recent Sessions</CardTitle>
                  <CardDescription>
                    Review the latest practice runs and their outcomes.
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  onClick={() => navigate("/student/interview-prep")}
                >
                  Start New Session
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentSessions.map((session) => {
                  const placement = session.placementId;
                  const sessionTitle =
                    typeof placement === "object" && placement
                      ? `${placement.position} · ${placement.companyName}`
                      : `${session.jobPosition || "Interview Practice"} · ${session.companyName || "Practice Session"}`;
                  const score = session.sessionStats?.averageScore || 0;
                  const progressValue = Math.round(Math.min(100, score * 10));

                  return (
                    <div
                      key={session._id}
                      className="rounded-2xl border border-orange-100 bg-orange-50/60 p-4 dark:border-gray-800 dark:bg-gray-800/40"
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                              {sessionTitle}
                            </h3>
                            <Badge
                              variant={scoreBadge(score)}
                              className="rounded-full"
                            >
                              {scoreLabel(score)}
                            </Badge>
                            <Badge variant="outline" className="rounded-full">
                              {session.sessionStatus}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {formatDate(session.createdAt)}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            {session.sessionStats?.questionsAttempted ||
                              session.attempts?.length ||
                              0}{" "}
                            questions attempted
                          </p>
                        </div>

                        <div className="min-w-[220px] space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-500 dark:text-gray-400">
                              Average score
                            </span>
                            <span
                              className={`font-semibold ${scoreTone(score)}`}
                            >
                              {score.toFixed(1)}/10
                            </span>
                          </div>
                          <Progress
                            value={progressValue}
                            className="h-3 bg-orange-100 dark:bg-gray-800"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default Performance;
