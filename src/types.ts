/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum QAProgressLevel {
  PEMULA = "PEMULA",
  MENENGAH = "MENENGAH",
  MAHIR = "MAHIR"
}

export interface Module {
  id: string;
  level: QAProgressLevel;
  title: string;
  description: string;
  duration: string; // e.g. "45 Menit"
  points: number;
  contentMarkdown: string;
  isUnlocked: boolean;
  isCompleted: boolean;
  quizId: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  title: string;
  level: QAProgressLevel;
  questions: QuizQuestion[];
  minScoreToPass: number; // percentage, e.g. 70
}

export interface UserProgress {
  completedModules: string[]; // List of module IDs
  completedQuizzes: { [quizId: string]: number }; // quizId -> best score percentage
  achievements: {
    id: string;
    title: string;
    description: string;
    icon: string;
    unlockedAt: string;
  }[];
  simulationBugsFound: string[]; // list of bug keys found in Beginner Sim
  simulationApiPassed: boolean; // Intermediate Sim success
  simulationAutomationPassed: boolean; // Advanced Sim success
  points: number;
  lastActive: string; // date string
  streakDays: number;
}

// Beginner Simulation (Manual Testing)
export interface MockBug {
  id: string;
  selector: string; // element reference
  title: string;
  description: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  reproduceSteps: string[];
  expectedBehavior: string;
  actualBehavior: string;
}

export interface BugReportTicket {
  id: string;
  title: string;
  description: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  stepsToReproduce: string;
  expectedResult: string;
  actualResult: string;
  status: "OPEN" | "UNDER_REVIEW" | "APPROVED" | "REJECTED";
  reviewerFeedback?: string;
}

// Intermediate Simulation (API Testing)
export interface ApiEndpoint {
  method: "GET" | "POST" | "PUT" | "DELETE";
  url: string;
  description: string;
  requiredHeaders: { [key: string]: string };
  requiredBody?: string; // stringified JSON outline
  responseSuccess: {
    status: number;
    body: any;
  };
  responseError: {
    status: number;
    body: any;
  };
}

export interface ApiTestResult {
  status: number;
  headers: { [key: string]: string };
  body: any;
  assertions: {
    name: string;
    passed: boolean;
    error?: string;
  }[];
  passed: boolean;
}

// Advanced Simulation (Automation Testing)
export interface AutomationCommand {
  id: string;
  label: string; // Display label, e.g. "Buka URL: 'https://myshop.com'"
  type: "OPEN_URL" | "FIND_ELEMENT" | "CLICK" | "SEND_KEYS" | "ASSERT_VISIBLE" | "ASSERT_TEXT";
  codeSnippet: string; // Code representation, e.g. "await driver.get('https://myshop.com')"
  arg1?: string; // Selector or Value
  arg2?: string; // Input Text or Expected Value
}

export interface AutomationStepRun {
  commandId: string;
  label: string;
  status: "PENDING" | "RUNNING" | "SUCCESS" | "FAILED";
  message?: string;
}
