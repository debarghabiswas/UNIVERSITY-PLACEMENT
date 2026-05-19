// API Configuration and Axios Setup
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const INTERVIEW_AGENT_API_BASE_URL =
  import.meta.env.VITE_INTERVIEW_AGENT_API_URL ||
  "http://localhost:4444/api/v1";

// Create axios instance
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const interviewAgentApi = axios.create({
  baseURL: INTERVIEW_AGENT_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const interviewQuestionCache = new Map<
  string,
  Array<{
    questionId: string;
    question: string;
    questionType?: string;
    difficulty?: string;
  }>
>();

type ApiRecord = Record<string, unknown>;

type FeedbackPayload = {
  score?: number;
  strengths?: string[];
  areas_for_improvement?: string[];
  suggestions?: string[];
  feedback?: string;
};

type InterviewQuestionPayload = {
  question: string;
  category?: string;
  sampleAnswer?: string;
};

type InterviewSessionInput = {
  studentId: string;
  placementId: string;
  questions: InterviewQuestionPayload[];
  jobPosition: string;
  companyName: string;
};

const normalizeFeedback = (feedbackData: FeedbackPayload) => {
  const scoreValue = Number(feedbackData?.score ?? 0);
  return {
    score: Number.isFinite(scoreValue) ? scoreValue : 0,
    strengths: feedbackData?.strengths || [],
    improvements: feedbackData?.areas_for_improvement || [],
    sampleAnswer: Array.isArray(feedbackData?.suggestions)
      ? feedbackData.suggestions.join(" ")
      : feedbackData?.feedback || "",
  };
};

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("adminToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminData");
      window.location.href = "/";
    }
    return Promise.reject(error);
  },
);

// Auth APIs
export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await api.post("/auth/admin/login", { email, password });
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get("/auth/admin/me");
    return response.data;
  },

  register: async (data: {
    email: string;
    password: string;
    name: string;
    role?: string;
  }) => {
    const response = await api.post("/auth/admin/register", data);
    return response.data;
  },
};

// Placement APIs
export const placementAPI = {
  // Get all placements
  getAll: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    company?: string;
    interviewPrep?: boolean;
  }) => {
    const response = await api.get("/placements", { params });
    return response.data;
  },

  // Get single placement
  getById: async (id: string) => {
    const response = await api.get(`/placements/${id}`);
    return response.data;
  },

  // Create placement manually
  create: async (data: ApiRecord) => {
    const response = await api.post("/placements", data);
    return response.data;
  },

  // Update placement
  update: async (id: string, data: ApiRecord) => {
    const response = await api.put(`/placements/${id}`, data);
    return response.data;
  },

  // Delete placement
  delete: async (id: string) => {
    const response = await api.delete(`/placements/${id}`);
    return response.data;
  },

  // Get statistics
  getStats: async () => {
    const response = await api.get("/placements/stats/overview");
    return response.data;
  },

  // Update applicant status
  updateApplicantStatus: async (
    placementId: string,
    studentId: string,
    status: string,
  ) => {
    const response = await api.put(
      `/placements/${placementId}/applicants/${studentId}`,
      { status },
    );
    return response.data;
  },
};

// AI-based Job Creation APIs
export const aiAPI = {
  // Step 1: Upload JD and extract
  uploadJD: async (file: File) => {
    const formData = new FormData();
    formData.append("jdFile", file);

    const response = await api.post("/ai/upload-jd", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // Step 2: Confirm extracted job
  confirmJD: async (data: ApiRecord) => {
    const response = await api.post("/ai/confirm-jd", data);
    return response.data;
  },

  // Get placement with JD details
  getPlacementWithJD: async (id: string) => {
    const response = await api.get(`/ai/placement/${id}`);
    return response.data;
  },

  // Duplicate job for multiple positions
  duplicateJob: async (id: string, data: ApiRecord) => {
    const response = await api.post(`/ai/duplicate-job/${id}`, data);
    return response.data;
  },
};

// Student APIs
export const studentAPI = {
  getAll: async (params?: { page?: number; limit?: number }) => {
    const response = await api.get("/students", { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get(`/students/${id}`);
    return response.data;
  },

  // Get student profile by Firebase UID
  getProfile: async (firebaseUid: string) => {
    const response = await api.get(`/student/profile/${firebaseUid}`);
    return response.data;
  },

  // Create/Update student profile
  updateProfile: async (firebaseUid: string, data: ApiRecord) => {
    const response = await api.post(`/student/profile/${firebaseUid}`, data);
    return response.data;
  },

  // Upload and parse CV
  uploadCV: async (file: File) => {
    const formData = new FormData();
    formData.append("cv", file);

    const response = await api.post("/student/cv/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // Apply for job
  applyForJob: async (placementId: string, studentId: string) => {
    const response = await api.post("/student/applications", {
      placementId,
      studentId,
    });
    return response.data;
  },

  // Get applications
  getMyApplications: async (studentId: string) => {
    const response = await api.get(
      `/student/applications?studentId=${studentId}`,
    );
    return response.data;
  },

  // Toggle bookmark
  toggleBookmark: async (placementId: string, firebaseUid: string) => {
    const response = await api.post(`/student/bookmarks/${placementId}`, {
      firebaseUid,
    });
    return response.data;
  },

  // Create interview session + generate questions from Interview Agent API
  getInterviewQuestions: async (
    jdText: string,
    options?: {
      userId?: string;
      jobTitle?: string;
      experienceLevel?: "junior" | "mid" | "senior";
      questionCount?: number;
    },
  ) => {
    const createResponse = await interviewAgentApi.post("/sessions", {
      user_id: options?.userId || "student_user",
      job_title: options?.jobTitle || "Interview Preparation",
      job_description: jdText,
      experience_level: options?.experienceLevel || "mid",
    });

    const sessionId = createResponse.data?.session_id;
    if (!sessionId) {
      throw new Error(
        createResponse.data?.error ||
          createResponse.data?.message ||
          "Interview session could not be created.",
      );
    }

    const questionCount = options?.questionCount || 5;
    const generatedQuestions: Array<{
      questionId: string;
      question: string;
      category?: string;
      difficulty?: string;
    }> = [];
    let lastQuestionError = "";

    for (let i = 0; i < questionCount; i += 1) {
      try {
        const questionResponse = await interviewAgentApi.post(
          `/sessions/${sessionId}/questions`,
        );
        const questionData = questionResponse.data || {};

        const questionId =
          questionData.question_id ||
          questionData.id ||
          questionData.questionId;
        const questionText =
          questionData.question_text ||
          questionData.question ||
          questionData.text;
        const isSuccess = questionData.success !== false;

        if (!isSuccess) {
          lastQuestionError =
            questionData.error ||
            questionData.message ||
            "Question generation was rejected by the interview API.";
          break;
        }

        if (!questionId || !questionText) {
          lastQuestionError =
            questionData.error ||
            questionData.message ||
            "Question payload was incomplete (missing ID or text).";
          break;
        }

        generatedQuestions.push({
          questionId,
          question: questionText,
          category:
            questionData.question_type || questionData.type || "general",
          difficulty: questionData.difficulty,
        });
      } catch (error: unknown) {
        const typedError = error as {
          response?: { data?: { error?: string; message?: string } };
          message?: string;
        };
        lastQuestionError =
          typedError?.response?.data?.error ||
          typedError?.response?.data?.message ||
          typedError?.message ||
          "Failed to generate interview questions.";
        break;
      }
    }

    if (generatedQuestions.length === 0) {
      throw new Error(
        lastQuestionError ||
          "No interview questions were generated. Please try again.",
      );
    }

    interviewQuestionCache.set(
      sessionId,
      generatedQuestions.map((q) => ({
        questionId: q.questionId,
        question: q.question,
        questionType: q.category,
        difficulty: q.difficulty,
      })),
    );

    return {
      success: true,
      sessionId,
      questions: generatedQuestions,
    };
  },

  // Submit answer + evaluate via Interview Agent API
  evaluateAudioAnswer: async (
    audioBlob: Blob,
    question: string,
    sessionId?: string,
    questionIndex?: number,
    answerText?: string,
  ) => {
    if (!sessionId) {
      throw new Error(
        "Interview session is missing. Please regenerate the interview questions.",
      );
    }

    const transcript = answerText?.trim();
    if (!transcript) {
      throw new Error(
        "Provide an actual text transcript of the answer, as the current input only contains audio file metadata.",
      );
    }

    const cachedQuestions = interviewQuestionCache.get(sessionId) || [];
    const matchedByIndex =
      typeof questionIndex === "number" && questionIndex >= 0
        ? cachedQuestions[questionIndex]
        : undefined;
    const matchedQuestion =
      matchedByIndex || cachedQuestions.find((q) => q.question === question);

    if (!matchedQuestion?.questionId) {
      throw new Error(
        "Question mapping is missing for this session. Please refresh and try again.",
      );
    }

    const answerResponse = await interviewAgentApi.post(
      `/sessions/${sessionId}/answers`,
      {
        question_id: matchedQuestion.questionId,
        answer_text: transcript,
      },
    );

    if (!answerResponse.data?.success || !answerResponse.data?.answer_id) {
      throw new Error("Failed to submit answer.");
    }

    const feedbackResponse = await interviewAgentApi.post("/feedback", {
      session_id: sessionId,
      question_id: matchedQuestion.questionId,
      answer_id: answerResponse.data.answer_id,
    });

    return {
      success: Boolean(feedbackResponse.data?.success),
      feedback: normalizeFeedback(feedbackResponse.data),
      raw: feedbackResponse.data,
    };
  },

  // Create interview session
  createInterviewSession: async (sessionData: InterviewSessionInput) => {
    const response = await interviewAgentApi.post("/sessions", {
      user_id: sessionData.studentId,
      job_title: sessionData.jobPosition,
      job_description: `${sessionData.companyName} interview preparation`,
      experience_level: "mid",
    });

    return {
      success: Boolean(response.data?.success),
      sessionId: response.data?.session_id,
      userId: response.data?.user_id,
      createdAt: response.data?.created_at,
    };
  },

  // Save interview attempt (question + answer + feedback)
  saveInterviewAttempt: async (
    sessionId: string,
    questionIndex: number,
    question: string,
    audioBlob: Blob,
    feedback: FeedbackPayload,
  ) => {
    return {
      success: true,
      message:
        "Answer and feedback are already persisted through Interview Agent APIs.",
      sessionId,
      questionIndex,
      question,
      feedback,
    };
  },

  // Complete interview session
  completeInterviewSession: async (sessionId: string) => {
    const endResponse = await interviewAgentApi.post(
      `/sessions/${sessionId}/end`,
    );
    let sessionStats = null;

    try {
      const summaryResponse = await interviewAgentApi.get(
        `/sessions/${sessionId}/summary`,
      );
      sessionStats = summaryResponse.data;
    } catch (error) {
      console.warn("Could not fetch interview summary after completion", error);
    }

    return {
      success: Boolean(endResponse.data?.success),
      sessionStats,
    };
  },

  // Get student's interview sessions
  getStudentInterviewSessions: async (
    studentId: string,
    placementId?: string,
  ) => {
    const response = await interviewAgentApi.get(
      `/users/${studentId}/sessions`,
    );
    return {
      ...response.data,
      placementId,
    };
  },

  // Get single interview session
  getInterviewSession: async (sessionId: string) => {
    const response = await interviewAgentApi.get(`/sessions/${sessionId}`);
    return response.data;
  },
};

export default api;
