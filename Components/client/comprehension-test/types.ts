export type Option = {

  text?: string;

  label?: string;

};



export type Question = {

  id: string;

  questionText: string;

  options: Option[] | unknown;

  correctOption: number;

  solution: string;

  marksPositive: number;

  marksNegative: number;

  level: string;

};



export type Passage = {

  id: number;

  passageText: string;

  questions: Question[];

};



export type QuizData = {

  id: number;

  title: string;

  category: string;

  subject: string;

  topic: string;

  timeLimit: number;

  description?: string;

  comprehensionPassages: Passage[];

};



export type FlattenedQuestion = {

  id: string;

  passageId: number;

  passageIndex: number;

  passageText: string;

  questionIndexInPassage: number;

  questionText: string;

  options: { text: string }[];

  correctOption: number; // 0-based or 1-based

  solution: string;

  marksPositive: number;

  marksNegative: number;

  level: string;

};
