import { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useStudentAuth } from "@/contexts/StudentAuthContext";
import { placementAPI, studentAPI } from "@/lib/api";
import {
  Loader2,
  Mic,
  Square,
  ChevronRight,
  ChevronLeft,
  Play,
  RotateCcw,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";

type SpeechRecognitionResultLike = {
  isFinal: boolean;
  0: { transcript: string };
};

type SpeechRecognitionEventLike = Event & {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
};

type SpeechRecognitionInstanceLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: Event) => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionConstructorLike = new () => SpeechRecognitionInstanceLike;

const InterviewPrep = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { user, studentData } = useStudentAuth();
  const jobId = location.state?.jobId;

  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [savingAttempt, setSavingAttempt] = useState(false);

  // Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [answerTranscript, setAnswerTranscript] = useState<string>("");
  const [mimeType, setMimeType] = useState<string>("audio/webm"); // Default
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const speechRecognitionRef = useRef<SpeechRecognitionInstanceLike | null>(
    null,
  );
  const transcriptRef = useRef<string>("");

  // Evaluation State
  const [evaluating, setEvaluating] = useState(false);
  const [feedback, setFeedback] = useState<any>(null);

  useEffect(() => {
    // Check supported mime types
    const types = [
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/mp4",
      "audio/ogg",
      "audio/wav",
    ];

    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) {
        setMimeType(type);
        console.log("Using supported audio mime type:", type);
        break;
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [audioUrl]);

  useEffect(() => {
    if (!jobId) {
      toast({
        title: "Error",
        description: "No job selected for preparation.",
        variant: "destructive",
      });
      navigate("/student/dashboard");
      return;
    }

    const fetchJobAndGenerate = async () => {
      try {
        setLoading(true);
        setError(null);
        const jobData = await placementAPI.getById(jobId);
        setJob(jobData.placement);

        // Generate questions if job data is available
        if (jobData.placement?.description) {
          setGeneratingQuestions(true);
          const aiResponse = await studentAPI.getInterviewQuestions(
            jobData.placement.description,
            {
              userId: studentData?._id || user?.uid,
              jobTitle: jobData.placement.position,
              experienceLevel: "mid",
              questionCount: 5,
            },
          );

          if (!aiResponse.success) {
            throw new Error(
              aiResponse.error || "Failed to generate interview questions",
            );
          }

          if (
            !aiResponse.questions ||
            !Array.isArray(aiResponse.questions) ||
            aiResponse.questions.length === 0
          ) {
            throw new Error(
              "No interview questions were generated. Please try again.",
            );
          }

          setQuestions(aiResponse.questions);
          setCurrentQuestionIndex(0);
          setSessionId(aiResponse.sessionId || null);
          setGeneratingQuestions(false);
        } else {
          throw new Error("Job description is not available.");
        }
      } catch (error: any) {
        console.error("Error fetching job or generating questions:", error);
        const errorMessage =
          error.response?.data?.error ||
          error.response?.data?.message ||
          error.message ||
          "Failed to load interview preparation data.";
        setError(errorMessage);

        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
      } finally {
        setLoading(false);
        setGeneratingQuestions(false);
      }
    };

    fetchJobAndGenerate();
  }, [jobId, navigate, toast]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      transcriptRef.current = "";
      setAnswerTranscript("");

      const recognitionApi = window as Window & {
        SpeechRecognition?: SpeechRecognitionConstructorLike;
        webkitSpeechRecognition?: SpeechRecognitionConstructorLike;
      };
      const SpeechRecognition =
        recognitionApi.SpeechRecognition ||
        recognitionApi.webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";

        recognition.onresult = (event: SpeechRecognitionEventLike) => {
          let finalTranscript = "";
          let interimTranscript = "";

          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += `${transcript} `;
            } else {
              interimTranscript += transcript;
            }
          }

          if (finalTranscript.trim()) {
            transcriptRef.current =
              `${transcriptRef.current} ${finalTranscript}`.trim();
          }

          setAnswerTranscript(
            `${transcriptRef.current}${interimTranscript ? ` ${interimTranscript}` : ""}`.trim(),
          );
        };

        recognition.onerror = () => {
          toast({
            title: "Speech Transcription Warning",
            description:
              "The browser speech recognizer had a problem. You can still re-record and try again.",
            variant: "destructive",
          });
        };

        recognition.onend = () => {
          speechRecognitionRef.current = null;
        };

        speechRecognitionRef.current = recognition;
        recognition.start();
      } else {
        toast({
          title: "Speech Transcription Unavailable",
          description:
            "This browser does not support live speech-to-text. Use Chrome or Edge for transcript capture.",
          variant: "destructive",
        });
      }

      // Create recorder with determined mime type
      const options = { mimeType };
      try {
        mediaRecorderRef.current = new MediaRecorder(stream, options);
      } catch (e) {
        // Fallback if options fail
        console.warn("MediaRecorder options failed, using default", e);
        mediaRecorderRef.current = new MediaRecorder(stream);
      }

      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorderRef.current.onerror = (event) => {
        console.error("MediaRecorder error:", event);
        toast({
          title: "Recording Error",
          description:
            "There was a problem while recording audio. Please try again.",
          variant: "destructive",
        });
      };

      mediaRecorderRef.current.onstop = () => {
        const chunkType = chunksRef.current[0]?.type;
        const finalMimeType =
          chunkType || mediaRecorderRef.current?.mimeType || mimeType;
        const blob = new Blob(chunksRef.current, { type: finalMimeType });

        console.log("Recording stopped.", {
          finalMimeType,
          chunks: chunksRef.current.length,
          blobSize: blob.size,
        });

        if (blob.size === 0) {
          toast({
            title: "Empty Recording",
            description:
              "No audio was captured. Please record again and ensure microphone access is allowed.",
            variant: "destructive",
          });
          return;
        }

        if (audioUrl) {
          URL.revokeObjectURL(audioUrl);
        }

        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);

        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((track) => track.stop());
          mediaStreamRef.current = null;
        }

        if (speechRecognitionRef.current) {
          speechRecognitionRef.current.stop();
          speechRecognitionRef.current = null;
        }
      };

      mediaRecorderRef.current.start(250);
      setIsRecording(true);

      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      setAudioUrl(null);
      setAudioBlob(null);
      setAnswerTranscript("");
      setFeedback(null);
    } catch (err) {
      console.error("Microphone access denied:", err);
      toast({
        title: "Microphone Access Denied",
        description: "Please allow microphone access to record your answer.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      if (mediaRecorderRef.current.state === "recording") {
        mediaRecorderRef.current.requestData();
      }
      mediaRecorderRef.current.stop();
      if (speechRecognitionRef.current) {
        speechRecognitionRef.current.stop();
      }
      setIsRecording(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!audioBlob || !questions[currentQuestionIndex]) return;

    try {
      setEvaluating(true);
      const currentQ = questions[currentQuestionIndex];

      console.log("Submitting audio...", {
        size: audioBlob.size,
        type: audioBlob.type,
      });

      const response = await studentAPI.evaluateAudioAnswer(
        audioBlob,
        currentQ.question,
        sessionId || undefined,
        currentQuestionIndex,
        answerTranscript,
      );

      console.log("Evaluation response:", response);

      if (response.success) {
        setFeedback(response.feedback);

        // Save attempt to MongoDB if session exists
        if (sessionId) {
          try {
            setSavingAttempt(true);
            const saveResponse = await studentAPI.saveInterviewAttempt(
              sessionId,
              currentQuestionIndex,
              currentQ.question,
              audioBlob,
              response.feedback,
            );

            if (saveResponse.success) {
              console.log("✅ Interview attempt saved to database");
              toast({
                title: "Attempt Saved",
                description:
                  "Your answer and feedback have been saved to your session.",
              });
            }
          } catch (saveError: any) {
            console.error("⚠️ Failed to save attempt:", saveError);
            toast({
              title: "Save Warning",
              description:
                "Feedback received but failed to save to database. You can continue with the interview.",
              variant: "destructive",
            });
          } finally {
            setSavingAttempt(false);
          }
        }
      } else {
        toast({
          title: "Evaluation Issue",
          description:
            response.message || "Received failure response from server.",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("Evaluation error:", error);
      toast({
        title: "Evaluation Failed",
        description:
          error.response?.data?.message ||
          "Could not evaluate your answer. Please try again.",
        variant: "destructive",
      });
    } finally {
      setEvaluating(false);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setAudioUrl(null);
      setAudioBlob(null);
      setFeedback(null);
    }
  };

  const handlePrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
      setAudioUrl(null);
      setAudioBlob(null);
      setFeedback(null);
    }
  };

  const handleCompleteSession = async () => {
    if (!sessionId) {
      navigate("/student/dashboard");
      return;
    }

    try {
      const completeResponse =
        await studentAPI.completeInterviewSession(sessionId);
      if (completeResponse.success) {
        toast({
          title: "Session Complete",
          description: "Your interview session has been saved successfully.",
        });
        console.log(
          "✅ Interview session completed:",
          completeResponse.sessionStats,
        );
      }
    } catch (error) {
      console.error("⚠️ Failed to complete session:", error);
    }
    navigate("/student/dashboard");
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="text-center space-y-6">
          <div className="h-16 w-16 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 flex items-center justify-center mx-auto">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600 dark:text-blue-400" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
              Preparing your interview
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
              Analyzing job description and generating personalized questions
              for you.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error || questions.length === 0) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-6">
        <Card className="w-full max-w-lg border-0 shadow-xl bg-white dark:bg-slate-800 overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-red-500 to-rose-500"></div>
          <CardHeader className="pb-4">
            <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400">
                ⚠
              </span>
              Unable to Load Interview Preparation
            </CardTitle>
            <CardDescription className="text-sm text-slate-600 dark:text-slate-400 mt-2">
              We encountered an issue while preparing your mock interview
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-red-50 dark:bg-red-900/10 p-4 rounded-lg border border-red-200 dark:border-red-900/30">
              <p className="text-sm font-medium text-red-900 dark:text-red-200">
                {error || "No interview questions could be generated."}
              </p>
            </div>
            {!error && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  This might be due to:
                </p>
                <ul className="space-y-2">
                  {[
                    "Job description is incomplete",
                    "Temporary AI service issue",
                    "Network connectivity problem",
                  ].map((reason, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400"
                    >
                      <div className="h-1.5 w-1.5 rounded-full bg-slate-400 dark:bg-slate-600"></div>
                      {reason}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
          <CardFooter className="bg-slate-50 dark:bg-slate-900/50 p-4 border-t border-slate-200 dark:border-slate-700 flex gap-3">
            <Button
              onClick={() => window.location.reload()}
              className="flex-1 bg-blue-600 hover:bg-blue-700 font-semibold"
            >
              Try Again
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/student/dashboard")}
              className="flex-1 border-slate-300 dark:border-slate-600"
            >
              Go Back
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-6 md:p-12 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex-1">
            <Button
              variant="ghost"
              onClick={() => navigate("/student/dashboard")}
              className="mb-4 pl-0 hover:bg-transparent hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              <ChevronLeft className="h-4 w-4 mr-1" /> Back to Dashboard
            </Button>
            <div className="space-y-2">
              <div className="flex items-baseline gap-3">
                <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
                  Mock Interview
                </h1>
                <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 text-xs px-3 py-1 font-medium">
                  Question {currentQuestionIndex + 1} of {questions.length}
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <div className="h-1 w-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"></div>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  {job?.position}
                </p>
                <span className="text-slate-400 dark:text-slate-600">at</span>
                <p className="font-medium text-slate-700 dark:text-slate-300">
                  {job?.companyName}
                </p>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                Progress
              </span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500 ease-out"
            style={{
              width: `${((currentQuestionIndex + 1) / questions.length) * 100}%`,
            }}
          ></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Question Area */}
          <div className="lg:col-span-3 space-y-6">
            {/* Question Card */}
            <Card className="border-0 shadow-lg bg-white dark:bg-slate-800 overflow-hidden transition-all hover:shadow-xl">
              <div className="h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-600"></div>
              <CardContent className="p-8 lg:p-10">
                {/* Category & Question */}
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Badge className="bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600 text-xs font-semibold px-3 py-1 uppercase tracking-wide">
                        {questions[currentQuestionIndex]?.category || "General"}
                      </Badge>
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                        Question Type
                      </span>
                    </div>
                    <h2 className="text-2xl lg:text-3xl font-semibold text-slate-900 dark:text-slate-50 leading-relaxed">
                      {questions[currentQuestionIndex]?.question}
                    </h2>
                  </div>

                  {/* Recording Area */}
                  <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-700/30 dark:to-slate-800/50 rounded-2xl p-8 border border-slate-200 dark:border-slate-700 transition-all">
                    {!audioUrl ? (
                      <div className="text-center space-y-6">
                        {/* Mic Icon with Animation */}
                        <div className="flex justify-center">
                          <div
                            className={`
                            h-24 w-24 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg
                            ${
                              isRecording
                                ? "bg-gradient-to-br from-red-500 to-red-600 text-white animate-pulse shadow-red-500/50 scale-110"
                                : "bg-gradient-to-br from-blue-100 to-blue-50 dark:from-blue-900/30 dark:to-blue-800/20 text-blue-600 dark:text-blue-400"
                            }
                          `}
                          >
                            <Mic className="h-10 w-10" />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <p className="font-semibold text-lg text-slate-900 dark:text-slate-50">
                            {isRecording
                              ? "Recording in progress..."
                              : "Ready to record your answer?"}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {isRecording
                              ? "Speak clearly and naturally. Take your time to provide a complete answer."
                              : "Click the button below to begin recording your response"}
                          </p>
                        </div>

                        {/* Recording Button */}
                        {isRecording ? (
                          <Button
                            variant="destructive"
                            size="lg"
                            onClick={stopRecording}
                            className="rounded-full px-8 font-semibold h-12 shadow-lg hover:shadow-xl transition-all"
                          >
                            <Square className="h-4 w-4 mr-2 fill-current" />{" "}
                            Stop Recording
                          </Button>
                        ) : (
                          <Button
                            size="lg"
                            onClick={startRecording}
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-full px-8 font-semibold h-12 shadow-lg hover:shadow-xl transition-all"
                          >
                            <Mic className="h-4 w-4 mr-2" /> Start Recording
                          </Button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {/* Recording Playback */}
                        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border-2 border-green-100 dark:border-green-900/30 shadow-sm space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="h-12 w-12 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-full flex items-center justify-center text-green-600 dark:text-green-400 shadow-sm">
                                <Play className="h-5 w-5" />
                              </div>
                              <div>
                                <p className="font-semibold text-sm text-slate-900 dark:text-slate-50">
                                  Recording Ready
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  Review before submitting
                                </p>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setAudioUrl(null);
                                setAudioBlob(null);
                                setFeedback(null);
                              }}
                              className="text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <RotateCcw className="h-4 w-4" />
                            </Button>
                          </div>
                          <audio
                            src={audioUrl}
                            controls
                            className="w-full h-9 rounded-lg"
                          />
                        </div>

                        <div className="bg-white/80 dark:bg-slate-900/70 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            Transcript
                          </p>
                          <div className="min-h-16 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-700 p-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                            {answerTranscript ||
                              "Your spoken answer will appear here while you record."}
                          </div>
                        </div>

                        {/* Submit Button */}
                        <Button
                          onClick={handleSubmitAnswer}
                          disabled={evaluating || !answerTranscript.trim()}
                          className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 font-semibold h-11 shadow-lg hover:shadow-xl transition-all rounded-lg"
                        >
                          {evaluating ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />{" "}
                              Evaluating your answer...
                            </>
                          ) : (
                            <>
                              <Play className="h-4 w-4 mr-2" /> Submit for
                              Feedback
                            </>
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>

              {/* Navigation Footer */}
              <div className="bg-slate-50 dark:bg-slate-900/50 px-8 lg:px-10 py-5 flex justify-between items-center border-t border-slate-200 dark:border-slate-700">
                <Button
                  variant="outline"
                  onClick={handlePrevQuestion}
                  disabled={currentQuestionIndex === 0}
                  className="border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4 mr-2" /> Previous
                </Button>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  {currentQuestionIndex + 1} of {questions.length}
                </span>
                {currentQuestionIndex === questions.length - 1 ? (
                  <Button
                    onClick={handleCompleteSession}
                    className="bg-green-600 hover:bg-green-700 text-white font-semibold transition-all"
                  >
                    Complete Session <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleNextQuestion}
                    disabled={currentQuestionIndex === questions.length - 1}
                    className={`${currentQuestionIndex === questions.length - 1 ? "opacity-40 cursor-not-allowed" : "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200"} transition-all`}
                  >
                    Next <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                )}
              </div>
            </Card>

            {/* Feedback Section */}
            <AnimatePresence>
              {feedback && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card
                    className={`border-0 shadow-lg overflow-hidden transition-all ${
                      feedback.score >= 7
                        ? "bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-l-4 border-l-green-500"
                        : feedback.score >= 4
                          ? "bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 border-l-4 border-l-amber-500"
                          : "bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 border-l-4 border-l-red-500"
                    }`}
                  >
                    <CardContent className="p-8">
                      {/* Header */}
                      <div className="flex items-center justify-between mb-6 pb-6 border-b border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-3">
                          <div
                            className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                              feedback.score >= 7
                                ? "bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400"
                                : feedback.score >= 4
                                  ? "bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400"
                                  : "bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400"
                            }`}
                          >
                            <SparklesIcon className="h-5 w-5" />
                          </div>
                          <h3
                            className={`text-lg font-semibold ${
                              feedback.score >= 7
                                ? "text-green-900 dark:text-green-200"
                                : feedback.score >= 4
                                  ? "text-amber-900 dark:text-amber-200"
                                  : "text-red-900 dark:text-red-200"
                            }`}
                          >
                            AI Evaluation
                          </h3>
                        </div>
                        <div
                          className={`px-4 py-2 rounded-lg font-bold text-sm ${
                            feedback.score >= 7
                              ? "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300"
                              : feedback.score >= 4
                                ? "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300"
                                : "bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300"
                          }`}
                        >
                          {feedback.score}/10
                        </div>
                      </div>

                      <div className="space-y-6">
                        {/* Strengths */}
                        {feedback.strengths &&
                          feedback.strengths.length > 0 && (
                            <div className="space-y-3">
                              <p
                                className={`font-semibold flex items-center text-sm uppercase tracking-wide ${
                                  feedback.score >= 7
                                    ? "text-green-700 dark:text-green-300"
                                    : feedback.score >= 4
                                      ? "text-amber-700 dark:text-amber-300"
                                      : "text-red-700 dark:text-red-300"
                                }`}
                              >
                                <span className="inline-block mr-2 text-lg">
                                  ✓
                                </span>{" "}
                                Strengths
                              </p>
                              <ul className="space-y-2 ml-6">
                                {feedback.strengths.map(
                                  (point: string, i: number) => (
                                    <li
                                      key={i}
                                      className={`text-sm leading-relaxed ${
                                        feedback.score >= 7
                                          ? "text-green-900 dark:text-green-100"
                                          : feedback.score >= 4
                                            ? "text-amber-900 dark:text-amber-100"
                                            : "text-red-900 dark:text-red-100"
                                      }`}
                                    >
                                      <span className="prose dark:prose-invert text-sm">
                                        <ReactMarkdown>{point}</ReactMarkdown>
                                      </span>
                                    </li>
                                  ),
                                )}
                              </ul>
                            </div>
                          )}

                        {/* Improvements */}
                        {feedback.improvements &&
                          feedback.improvements.length > 0 && (
                            <div className="space-y-3">
                              <p className="font-semibold flex items-center text-sm text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                                <span className="inline-block mr-2 text-lg">
                                  →
                                </span>{" "}
                                Areas to improve
                              </p>
                              <ul className="space-y-2 ml-6">
                                {feedback.improvements.map(
                                  (point: string, i: number) => (
                                    <li
                                      key={i}
                                      className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                                    >
                                      <span className="prose dark:prose-invert text-sm">
                                        <ReactMarkdown>{point}</ReactMarkdown>
                                      </span>
                                    </li>
                                  ),
                                )}
                              </ul>
                            </div>
                          )}

                        {/* Sample Answer */}
                        {feedback.sampleAnswer && (
                          <div className="mt-6 p-5 rounded-xl bg-white/60 dark:bg-slate-900/40 border-2 border-slate-200 dark:border-slate-700 space-y-3">
                            <p className="font-semibold text-sm text-slate-900 dark:text-slate-50 uppercase tracking-wide">
                              <span className="mr-2">💡</span> Sample Strong
                              Answer
                            </p>
                            <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic prose dark:prose-invert">
                              <ReactMarkdown>
                                {feedback.sampleAnswer}
                              </ReactMarkdown>
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Tips Card */}
            <Card className="border-0 shadow-md bg-white dark:bg-slate-800 hover:shadow-lg transition-all">
              <CardHeader className="pb-4">
                <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                  <span className="text-lg">💡</span> Pro Tips
                </CardTitle>
                <CardDescription className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Best practices for this question
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 text-xs font-bold">
                      1
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        Use the STAR Method
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        Situation, Task, Action, Result
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 text-xs font-bold">
                      2
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        Be Specific
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        Use concrete examples and numbers
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400 text-xs font-bold">
                      3
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        Connect to the Role
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        Relate answers to job requirements
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Sample Answer Card */}
            {questions[currentQuestionIndex]?.sampleAnswer && (
              <Card className="border-0 shadow-md bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 hover:shadow-lg transition-all overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-indigo-400 to-blue-500"></div>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                    <span className="text-lg">✨</span> Reference Answer
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-white dark:bg-slate-900/50 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">
                      How a strong answer might sound:
                    </p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
                      "{questions[currentQuestionIndex].sampleAnswer}"
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-3">
              <Card className="border-0 shadow-sm bg-white dark:bg-slate-800 text-center p-4">
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {questions.length}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Total Questions
                </p>
              </Card>
              <Card className="border-0 shadow-sm bg-white dark:bg-slate-800 text-center p-4">
                <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                  {currentQuestionIndex + 1}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Current Question
                </p>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper Icon
function SparklesIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M9 5h4" />
      <path d="M19 17v4" />
      <path d="M15 19h4" />
    </svg>
  );
}

export default InterviewPrep;
