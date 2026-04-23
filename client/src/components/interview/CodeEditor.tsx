"use client";
import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Play, Lightbulb, Send, Loader2 } from "lucide-react";
import { Question, CodeEvaluation } from "@/types";
import api from "@/lib/api";
import { toast } from "sonner";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

const LANGUAGES = ["javascript", "python", "java"] as const;
type Language = typeof LANGUAGES[number];

interface CodeEditorProps {
  question: Question;
  interviewId: string;
  onEvaluated: (evaluation: CodeEvaluation) => void;
}

export default function CodeEditor({ question, interviewId, onEvaluated }: CodeEditorProps) {
  const [language, setLanguage] = useState<Language>("javascript");
  const [code, setCode] = useState(question.starterCode?.javascript || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isHinting, setIsHinting] = useState(false);
  const [hint, setHint] = useState("");

  const handleLanguageChange = useCallback((lang: Language) => {
    setLanguage(lang);
    setCode(question.starterCode?.[lang] || "");
  }, [question.starterCode]);

  const handleSubmit = async () => {
    if (!code.trim()) return toast.error("Write some code first");
    setIsSubmitting(true);
    try {
      const { data } = await api.post("/interviews/submit-code", {
        interviewId,
        questionId: question._id,
        code,
        language,
      });
      onEvaluated(data.evaluation);
      toast.success("Code evaluated!");
    } catch {
      toast.error("Evaluation failed. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleHint = async () => {
    setIsHinting(true);
    try {
      const { data } = await api.post("/interviews/hint", {
        questionId: question._id,
        code,
        language,
      });
      setHint(data.hint);
    } catch {
      toast.error("Could not get hint");
    } finally {
      setIsHinting(false);
    }
  };

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Select value={language} onValueChange={(v) => handleLanguageChange(v as Language)}>
            <SelectTrigger className="w-36 bg-zinc-800 border-zinc-700 text-white h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-zinc-800 border-zinc-700">
              {LANGUAGES.map((l) => (
                <SelectItem key={l} value={l} className="text-white text-xs capitalize">{l}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={handleHint}
            disabled={isHinting}
            className="border-zinc-700 text-zinc-300 hover:text-white h-8 text-xs"
          >
            {isHinting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Lightbulb className="w-3 h-3" />}
            <span className="ml-1">Hint</span>
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="bg-violet-600 hover:bg-violet-700 h-8 text-xs"
          >
            {isSubmitting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
            <span className="ml-1">Submit</span>
          </Button>
        </div>
      </div>

      <div className="flex-1 rounded-lg overflow-hidden border border-zinc-800 min-h-[400px]">
        <MonacoEditor
          height="100%"
          language={language === "javascript" ? "javascript" : language}
          value={code}
          onChange={(v) => setCode(v || "")}
          theme="vs-dark"
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            padding: { top: 16 },
            lineNumbers: "on",
            renderLineHighlight: "line",
            automaticLayout: true,
          }}
        />
      </div>

      {hint && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3 text-sm text-yellow-300">
          <div className="flex items-center gap-2 mb-1">
            <Lightbulb className="w-3 h-3" />
            <span className="font-medium text-xs">AI Hint</span>
          </div>
          {hint}
        </div>
      )}
    </div>
  );
}
