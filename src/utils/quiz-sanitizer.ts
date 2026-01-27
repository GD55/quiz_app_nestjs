import { QuizQuestionDto, QuizOptionDto, SanitizedQuizQuestion } from '../quiz/dto/quiz.dto';

export function sanitizeQuizQuestions(questions: QuizQuestionDto[]): SanitizedQuizQuestion[] {
  return questions.map(question => ({
    ...question,
    options: question.options.map((option: QuizOptionDto) => ({
      id: option.id,
      text: option.text
    }))
  }));
}
