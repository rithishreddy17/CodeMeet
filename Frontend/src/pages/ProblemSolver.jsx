import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ArrowLeft, Play, Send, Loader2, CheckCircle, XCircle, Code2, FileText, Award, X, BookOpen } from 'lucide-react';
import Editor from '@monaco-editor/react';
import ReactMarkdown from 'react-markdown';
import AuthHeader from '../components/layout/AuthHeader';
import { API_URL } from '../config/api';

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
  }, [problemId]);

  useEffect(() => {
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
  };

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setLanguage(newLang);
    
    // Set starter code if available
    if (problem?.starterCode && problem.starterCode[newLang]) {
      setCode(problem.starterCode[newLang]);
    } else {
      setCode(starterCode[newLang]);
    }
  };

  const handleRun = async () => {
    if (!code.trim()) {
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
          code,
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
    if (!code.trim()) {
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
          code,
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
        <div className="w-[38%] bg-slate-900 border-r border-slate-800 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Title, Difficulty, Tags, and Accepted Status */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-white">{problem.title}</h3>
                {isAccepted && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-700/70 text-green-100 text-xs font-medium rounded-full">
                    <CheckCircle size={14} /> Accepted
                  </span>
                )}
              </div>
              
              {/* Difficulty and Tags */}
              <div className="flex flex-wrap gap-2">
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium
                  ${problem.difficulty === 'Easy'   ? 'bg-green-700/40 text-green-300'  : ''}
                  ${problem.difficulty === 'Medium' ? 'bg-yellow-700/40 text-yellow-300' : ''}
                  ${problem.difficulty === 'Hard'   ? 'bg-red-700/40 text-red-300'       : ''}`}>
                  {problem.difficulty}
                </span>
                {problem.tags?.map((tag) => (
                  <span key={tag} className="text-xs bg-cyan-900/40 text-cyan-300 px-2.5 py-1 rounded-full">{tag}</span>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <BookOpen className="w-5 h-5 text-cyan-400" />
                <h2 className="text-base font-semibold text-white">Description</h2>
              </div>
              <div className="text-slate-300 prose prose-invert prose-sm max-w-none leading-relaxed">
                <ReactMarkdown>{problem.description}</ReactMarkdown>
              </div>
            </div>

            {/* Constraints */}
            {problem.constraints && (
              <div>
                <h4 className="text-sm font-medium text-slate-400 mb-2">Constraints</h4>
                <pre className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs overflow-x-auto border border-slate-700">{problem.constraints}</pre>
              </div>
            )}

            {/* Example - Show only first one */}
            {problem.testCases && problem.testCases.length > 0 && (
              <div>
                <h4 className="text-base font-semibold text-cyan-300 mb-3">Example 1</h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Input</label>
                    <pre className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs overflow-x-auto whitespace-pre-wrap border border-slate-700">{problem.testCases[0].input}</pre>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Output</label>
                    <pre className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs overflow-x-auto whitespace-pre-wrap border border-slate-700">{problem.testCases[0].output}</pre>
                  </div>
                  {problem.testCases[0].explanation && (
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5">Explanation</label>
                      <div className="bg-slate-950 p-3.5 rounded-lg text-slate-300 text-xs border border-slate-700">{problem.testCases[0].explanation}</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tags */}
            {problem.tags && problem.tags.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-white mb-3">Topics</h3>
                <div className="flex flex-wrap gap-2">
                  {problem.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1.5 bg-cyan-600/10 border border-cyan-600/30 text-cyan-400 rounded-lg text-sm font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Code Editor */}
        <div className="flex-1 flex flex-col bg-[#1e1e1e]">
          {/* Editor */}
          <div className="flex-1">
            <Editor
              height="100%"
              language={monacoLang}
              theme="vs-dark"
              value={code}
              onChange={(value) => setCode(value || '')}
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
          <div className="bg-slate-900 p-5 border-t border-slate-800">
            <h4 className="text-cyan-400 font-semibold mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Test Case & Execution
            </h4>
            
            <div className="grid grid-cols-3 gap-4 mb-4">
              {/* Input */}
              <div>
                <label className="block text-xs text-slate-400 mb-2 uppercase tracking-wider">Input</label>
                <pre className="bg-slate-950 p-3 rounded-lg text-green-400 text-sm h-28 overflow-auto border border-slate-700 font-mono">
{problem.testCases?.[0]?.input || 'No input'}
                </pre>
              </div>

              {/* Expected Output */}
              <div>
                <label className="block text-xs text-slate-400 mb-2 uppercase tracking-wider">Expected Output</label>
                <pre className="bg-slate-950 p-3 rounded-lg text-blue-400 text-sm h-28 overflow-auto border border-slate-700 font-mono">
{runOutput?.expectedOutput || problem.testCases?.[0]?.output || 'No output'}
                </pre>
              </div>

              {/* Your Output */}
              <div>
                <label className="flex items-center justify-between text-xs text-slate-400 mb-2 uppercase tracking-wider">
                  Your Output
                  {(running || submitting) && <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />}
                </label>
                <pre className={`bg-slate-950 p-3 rounded-lg text-sm h-28 overflow-auto border font-mono ${
                  runError 
                    ? 'border-red-500 text-red-400' 
                    : runOutput?.passed 
                    ? 'border-green-500 text-green-400' 
                    : runOutput
                    ? 'border-yellow-500 text-yellow-400'
                    : 'border-slate-700 text-slate-400'
                }`}>
{runError || runOutput?.output || (submissionResult?.status === 'Accepted' ? '✓ All test cases passed!' : 'Run your code to see output')}
                </pre>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleRun}
                disabled={running || submitting}
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                Run Code
              </button>
              
              <button
                onClick={handleSubmit}
                disabled={running || submitting}
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Submit
              </button>
            </div>

            {/* Accepted Message */}
            {submissionResult?.status === 'Accepted' && (
              <div className="mt-4 p-4 bg-gradient-to-r from-green-900/30 to-emerald-900/20 border-2 border-green-500 rounded-xl">
                <div className="flex items-center gap-3">
                  <Award className="w-7 h-7 text-green-400" />
                  <div>
                    <p className="text-green-400 font-bold text-lg">Accepted!</p>
                    <p className="text-green-300 text-sm">All test cases passed successfully 🎉</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Result Sidebar - Show on submission (success or failure) */}
        {showResultSidebar && submissionResult && (
          <div className="w-80 bg-slate-900 border-l border-slate-800 overflow-y-auto animate-in slide-in-from-right duration-300">
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Submission Result</h3>
                <button
                  onClick={() => setShowResultSidebar(false)}
                  className="p-1 hover:bg-slate-800 rounded transition-colors"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              {/* Accepted Status */}
              {submissionResult.status === 'Accepted' && (
                <>
                  <div className="mb-5 p-6 bg-gradient-to-br from-green-900/30 to-emerald-900/20 border-2 border-green-500 rounded-xl">
                    <div className="flex flex-col items-center text-center gap-3">
                      <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
                        <Award className="w-10 h-10 text-green-400" />
                      </div>
                      <div>
                        <p className="text-green-400 font-bold text-2xl">Accepted!</p>
                        <p className="text-green-300 text-sm mt-1">All test cases passed 🎉</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Test Cases Stats */}
                    <div className="bg-slate-950 border border-green-800/50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-slate-400">Test Cases</span>
                        <span className="text-green-400 font-bold">{submissionResult.totalTestCases}/{submissionResult.totalTestCases}</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                        <div className="bg-green-500 h-full transition-all duration-500" style={{ width: '100%' }} />
                      </div>
                    </div>

                    {/* Success Message */}
                    <div className="bg-slate-950 border border-green-800/50 rounded-lg p-4">
                      <p className="text-sm text-slate-300">
                        <CheckCircle className="inline w-4 h-4 text-green-400 mr-1" />
                        Your solution has been accepted and saved to your profile.
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => navigate('/practice')}
                        className="w-full px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors"
                      >
                        Back to Practice
                      </button>
                      <button
                        onClick={() => setShowResultSidebar(false)}
                        className="w-full px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-medium transition-colors"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* Failed Status */}
              {submissionResult.status !== 'Accepted' && (
                <>
                  <div className="mb-5 p-4 bg-red-900/20 border border-red-800 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <XCircle className="w-5 h-5 text-red-400" />
                      <span className="text-red-400 font-bold">{submissionResult.status}</span>
                    </div>
                    <p className="text-sm text-slate-300">
                      Passed {submissionResult.passedTestCases} / {submissionResult.totalTestCases} test cases
                    </p>
                  </div>

                  {/* Already Accepted Note */}
                  {submissionResult.alreadyAccepted && (
                    <div className="mb-5 p-4 bg-green-900/20 border border-green-700/50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-green-400">Problem Already Accepted</p>
                          <p className="text-xs text-slate-400 mt-1">
                            You previously solved this problem. Your accepted status is preserved.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

              {/* Progress Bar */}
              <div className="mb-5">
                <div className="flex justify-between text-sm text-slate-400 mb-2">
                  <span>Progress</span>
                  <span>{Math.round((submissionResult.passedTestCases / submissionResult.totalTestCases) * 100)}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                  <div 
                    className="bg-red-500 h-full transition-all duration-300"
                    style={{ width: `${(submissionResult.passedTestCases / submissionResult.totalTestCases) * 100}%` }}
                  />
                </div>
              </div>

              {/* Failed Test Case */}
              {submissionResult.failedTestCase && (
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-white">Failed Test Case #{submissionResult.failedTestCase.index + 1}</h4>
                  
                  <div className="bg-slate-950 border border-slate-700 rounded-lg p-3 space-y-3">
                    <div>
                      <p className="text-xs text-slate-400 mb-1 uppercase tracking-wider">Input</p>
                      <pre className="text-green-400 text-sm font-mono overflow-x-auto">
{submissionResult.failedTestCase.input}
                      </pre>
                    </div>
                    
                    <div>
                      <p className="text-xs text-slate-400 mb-1 uppercase tracking-wider">Expected Output</p>
                      <pre className="text-blue-400 text-sm font-mono overflow-x-auto">
{submissionResult.failedTestCase.expected}
                      </pre>
                    </div>
                    
                    <div>
                      <p className="text-xs text-slate-400 mb-1 uppercase tracking-wider">Your Output</p>
                      <pre className="text-red-400 text-sm font-mono overflow-x-auto">
{submissionResult.failedTestCase.got}
                      </pre>
                    </div>
                  </div>
                </div>
              )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProblemSolver;
