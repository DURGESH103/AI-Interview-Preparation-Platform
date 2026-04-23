"use client";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Send, Loader2, Volume2 } from "lucide-react";
import { HREvaluation } from "@/types";
import api from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface HRInterviewProps {
  interviewId: string;
  role?: string;
  onEvaluated: (evaluation: HREvaluation, question: string) => void;
}

interface Message {
  role: "ai" | "user";
  content: string;
  evaluation?: HREvaluation;
}

export default function HRInterview({ interviewId, role, onEvaluated }: HRInterviewProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [answer, setAnswer] = useState("");
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const fetchNextQuestion = async (previousQA: { question: string; answer: string }[] = []) => {
    setIsLoading(true);
    try {
      const { data } = await api.post("/interviews/hr-question", { previousQA, role });
      setCurrentQuestion(data.question);
      setMessages((prev) => [...prev, { role: "ai", content: data.question }]);
    } catch {
      toast.error("Failed to get next question");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNextQuestion();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const toggleListening = () => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      toast.error("Speech recognition not supported in this browser");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0].transcript)
        .join("");
      setAnswer(transcript);
    };

    recognition.onend = () => setIsListening(false);
    recognition.start();
    recognitionRef.current = recognition;
    setIsListening(true);
  };

  const handleSubmit = async () => {
    if (!answer.trim() || !currentQuestion) return;
    setIsSubmitting(true);

    const userAnswer = answer;
    setMessages((prev) => [...prev, { role: "user", content: userAnswer }]);
    setAnswer("");

    try {
      const { data } = await api.post("/interviews/submit-hr", {
        interviewId,
        questionText: currentQuestion,
        answer: userAnswer,
      });

      onEvaluated(data.evaluation, currentQuestion);

      const previousQA = messages
        .filter((m) => m.role === "ai")
        .map((m, i) => ({
          question: m.content,
          answer: messages[i * 2 + 1]?.content || "",
        }));

      await fetchNextQuestion([...previousQA, { question: currentQuestion, answer: userAnswer }]);
    } catch {
      toast.error("Submission failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
        {messages.map((msg, i) => (
          <div key={i} className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}>
            <div
              className={cn(
                "max-w-[80%] rounded-xl px-4 py-3 text-sm",
                msg.role === "ai"
                  ? "bg-zinc-800 text-zinc-100 rounded-tl-none"
                  : "bg-violet-600 text-white rounded-tr-none"
              )}
            >
              {msg.role === "ai" && (
                <div className="flex items-center gap-1.5 mb-1">
                  <Volume2 className="w-3 h-3 text-violet-400" />
                  <span className="text-xs text-violet-400 font-medium">AI Interviewer</span>
                </div>
              )}
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-zinc-800 rounded-xl rounded-tl-none px-4 py-3">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="w-2 h-2 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-zinc-800 pt-4 space-y-3">
        <Textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Type your answer or use the microphone..."
          className="bg-zinc-800 border-zinc-700 text-white resize-none min-h-[80px] text-sm"
          onKeyDown={(e) => {
            if (e.key === "Enter" && e.ctrlKey) handleSubmit();
          }}
        />
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            onClick={toggleListening}
            className={cn(
              "border-zinc-700 h-8 text-xs",
              isListening ? "border-red-500 text-red-400 bg-red-500/10" : "text-zinc-300 hover:text-white"
            )}
          >
            {isListening ? <MicOff className="w-3 h-3 mr-1" /> : <Mic className="w-3 h-3 mr-1" />}
            {isListening ? "Stop" : "Speak"}
          </Button>
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500">Ctrl+Enter to submit</span>
            <Button
              size="sm"
              onClick={handleSubmit}
              disabled={isSubmitting || !answer.trim()}
              className="bg-violet-600 hover:bg-violet-700 h-8 text-xs"
            >
              {isSubmitting ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Send className="w-3 h-3 mr-1" />}
              Submit
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
