import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ArrowLeft, Play, Send, Loader2, CheckCircle, XCircle, Code2, FileText, Award, X, BookOpen } from 'lucide-react';
import Editor from '@monaco-editor/react';
import AuthHeader from '../components/layout/AuthHeader';
import { API_URL } from '../config/api';
import { ProblemDetailsPanel, TestCaseSection, ResultSidebar } from '../components/problemSolver';

const LANGUAGE_OPTIONS = [
  { value: 'javascript', label: 'JavaScript', monacoLang: 'javascript' },
  { value: 'python', label: 'Python', monacoLang: 'python' },
  { value: 'java', label: 'Java', monacoLang: 'java' },
  { value: 'cpp', label: 'C++', monacoLang: 'cpp' },
  { value: 'c', label: 'C', monacoLang: 'c' },
  { value: 'csharp', label: 'C#', monacoLang: 'csharp' },
  { value: 'go', label: 'Go', monacoLang: 'go' },
  { value: 'rust', label: 'Rust', monacoLang: 'rust' },
];

const ProblemSolver = () => {
  const { problemId } = useParams();
  const navigate = useNavigate();
  const editorRef = useRef(null);
  const codeInitialized = useRef(false);
  
  const [problem, setProblem] = useState(null);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [runOutput, setRunOutput] = useState(null);
  const [runError, setRunError] = useState(null);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [showResultSidebar, setShowResultSidebar] = useState(false);
  const [isAccepted, setIsAccepted] = useState(false);

  const starterCode = {
    javascript: '// Write your solution here\nfunction solution(input) {\n    // Your code\n    return result;\n}\n',
    python: '# Write your solution here\ndef solution(input):\n    # Your code\n    return result\n',
    java: '// Write your solution here\npublic class Solution {\n    public static String solution(String input) {\n        // Your code\n        return result;\n    }\n}\n',
    cpp: '// Write your solution here\n#include <iostream>\n#include <string>\nusing namespace std;\n\nstring solution(string input) {\n    // Your code\n    return result;\n}\n',
    c: '// Write your solution here\n#include <stdio.h>\n#include <string.h>\n\nchar* solution(char* input) {\n    // Your code\n    return result;\n}\n',
    csharp: '// Write your solution here\nusing System;\n\npublic class Solution {\n    public static string Solve(string input) {\n        // Your code\n        return result;\n    }\n}\n',
    go: '// Write your solution here\npackage main\n\nimport "fmt"\n\nfunc solution(input string) string {\n    // Your code\n    return result\n}\n',
    rust: '// Write your solution here\nfn solution(input: &str) -> String {\n    // Your code\n    result\n}\n'
  };

  useEffect(() => {
    fetchProblem();
    checkSubmissionStatus();
    // Reset initialization flag when problem changes
    codeInitialized.current = false;
  }, [problemId]);

  useEffect(() => {
    // Only initialize code once when problem first loads
    if (!problem || codeInitialized.current) return;
    
    // Load saved code or use starter code
    const savedCode = localStorage.getItem(`problem_${problemId}_code`);
    const savedLang = localStorage.getItem(`problem_${problemId}_lang`);
    
    if (savedLang) {
      setLanguage(savedLang);
    }
    
    if (savedCode) {
      setCode(savedCode);
    } else if (problem?.starterCode && problem.starterCode[language]) {
      setCode(problem.starterCode[language]);
    } else {
      setCode(starterCode[language]);
    }
    
    codeInitialized.current = true;
  }, [problemId, problem]);

  useEffect(() => {
    // Auto-save code to localStorage
    if (code) {
      localStorage.setItem(`problem_${problemId}_code`, code);
      localStorage.setItem(`problem_${problemId}_lang`, language);
    }
  }, [code, problemId, language]);

  const fetchProblem = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await axios.get(`${API_URL}/api/admin-problems/${problemId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setProblem(response.data);
    } catch (error) {
      console.error('Fetch problem error:', error);
      toast.error('Failed to fetch problem');
    } finally {
      setLoading(false);
    }
  };

  const checkSubmissionStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await axios.get(`${API_URL}/api/code/practice/solved`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        const solvedProblems = response.data.solvedProblems;
        setIsAccepted(solvedProblems.includes(problemId));
      }
    } catch (error) {
      console.error('Check submission status error:', error);
      // Don't show error toast, it's not critical
    }
  };

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    
    // Update code state from editor content
    editor.onDidChangeModelContent(() => {
      const value = editor.getValue();
      setCode(value);
    });
  };

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setLanguage(newLang);
    
    // Set starter code if available
    let newCode;
    if (problem?.starterCode && problem.starterCode[newLang]) {
      newCode = problem.starterCode[newLang];
    } else {
      newCode = starterCode[newLang];
    }
    
    setCode(newCode);
    
    // Update editor value directly
    if (editorRef.current) {
      editorRef.current.setValue(newCode);
    }
  };

  const handleRun = async () => {
    // Get current code from editor
    const currentCode = editorRef.current ? editorRef.current.getValue() : code;
    
    if (!currentCode.trim()) {
      toast.error('Please write some code first');
      return;
    }

    setRunning(true);
    setRunOutput(null);
    setRunError(null);
    setSubmissionResult(null);
    setShowResultSidebar(false);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/api/code/practice/execute`,
        {
          code: currentCode,
          language,
          problemId,
          testCaseIndex: 0 // Run first test case
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        setRunOutput(response.data);
        toast.success('Code executed successfully');
      } else {
        setRunError(response.data.error || 'Execution failed');
        toast.error('Code execution failed');
      }
    } catch (error) {
      console.error('Run error:', error);
      setRunError(error.response?.data?.error || 'Failed to run code');
      toast.error('Failed to run code');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    // Get current code from editor
    const currentCode = editorRef.current ? editorRef.current.getValue() : code;
    
    if (!currentCode.trim()) {
      toast.error('Please write some code first');
      return;
    }

    setSubmitting(true);
    setSubmissionResult(null);
    setRunOutput(null);
    setRunError(null);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/api/code/practice/submit`,
        {
          code: currentCode,
          language,
          problemId
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setSubmissionResult(response.data);
      
      if (response.data.status === 'Accepted') {
        setShowResultSidebar(true); // Show success sidebar
        setIsAccepted(true); // Update accepted status
        
        if (response.data.alreadyAccepted) {
          toast.success('Already Accepted! This problem is solved ✓');
        } else {
          toast.success('Accepted! All test cases passed! 🎉');
          // Clear saved code from localStorage on new success
          localStorage.removeItem(`problem_${problemId}_code`);
          localStorage.removeItem(`problem_${problemId}_lang`);
        }
      } else {
        setShowResultSidebar(true);
        
        if (response.data.alreadyAccepted) {
          toast.error('Wrong answer, but problem remains Accepted ✓');
        } else {
          toast.error('Some test cases failed');
        }
      }
    } catch (error) {
      console.error('Submit error:', error);
      toast.error('Failed to submit code');
    } finally {
      setSubmitting(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-400 bg-green-400/10 border-green-400/30';
      case 'Medium': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30';
      case 'Hard': return 'text-red-400 bg-red-400/10 border-red-400/30';
      default: return 'text-gray-400 bg-gray-400/10 border-gray-400/30';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a12] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-purple-400 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading problem...</p>
        </div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="min-h-screen bg-[#0a0a12]">
        <AuthHeader />
        <div className="flex items-center justify-center h-[80vh]">
          <div className="text-center">
            <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg mb-4">Problem not found</p>
            <button
              onClick={() => navigate('/practice')}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              ← Back to Practice
            </button>
          </div>
        </div>
      </div>
    );
  }

  const monacoLang = LANGUAGE_OPTIONS.find(l => l.value === language)?.monacoLang || 'javascript';

  return (
    <div className="min-h-screen bg-[#0a0a12] flex flex-col">
      <AuthHeader />

      {/* Header */}
      <div className="bg-slate-900 border-b border-slate-800 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/practice')}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
              title="Back to Practice"
            >
              <ArrowLeft className="w-5 h-5 text-gray-400 hover:text-white" />
            </button>
            <div className="flex items-center gap-3">
              <Code2 className="w-6 h-6 text-cyan-400" />
              <h1 className="text-lg font-bold text-white">{problem.title}</h1>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getDifficultyColor(problem.difficulty)}`}>
                {problem.difficulty}
              </span>
              {isAccepted && (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-500/20 text-green-400 border border-green-500/50 flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Accepted
                </span>
              )}
            </div>
          </div>

          <select
            value={language}
            onChange={handleLanguageChange}
            className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-500"
          >
            {LANGUAGE_OPTIONS.map((l) => (
              <option key={l.value} value={l.value}>{l.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Problem Details */}
        <ProblemDetailsPanel problem={problem} isAccepted={isAccepted} />

        {/* Right Panel - Code Editor */}
        <div className="flex-1 flex flex-col bg-[#1e1e1e]">
          {/* Editor */}
          <div className="flex-1">
            <Editor
              height="100%"
              language={monacoLang}
              theme="vs-dark"
              defaultValue={code}
              onMount={handleEditorDidMount}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: 'on',
                automaticLayout: true,
                wordWrap: 'on',
                scrollBeyondLastLine: false,
                smoothScrolling: true,
                cursorBlinking: 'smooth',
                tabSize: 2,
                insertSpaces: true,
              }}
            />
          </div>

          {/* Test Cases Section */}
          <TestCaseSection
            problem={problem}
            running={running}
            submitting={submitting}
            runOutput={runOutput}
            runError={runError}
            submissionResult={submissionResult}
            handleRun={handleRun}
            handleSubmit={handleSubmit}
          />
        </div>

        {/* Result Sidebar - Show on submission (success or failure) */}
        {showResultSidebar && submissionResult && (
          <ResultSidebar 
            submissionResult={submissionResult} 
            setShowResultSidebar={setShowResultSidebar} 
          />
        )}
      </div>
    </div>
  );
};

export default ProblemSolver;
