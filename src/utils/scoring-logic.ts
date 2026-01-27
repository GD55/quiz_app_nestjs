import { QuizQuestionDto } from "src/quiz/dto/quiz.dto";
import { SubmissionAnswer } from "src/submissions/dto/submissions.dto";

function roundToTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}

export function scoreSingleQuestion(
  question: QuizQuestionDto,
  selectedOptionIds: string[],
): number {
  if (!selectedOptionIds || selectedOptionIds.length === 0) {
    return 0;
  }

  const correctOptions = question.options.filter(o => o.isCorrect);
  const wrongOptions = question.options.filter(o => !o.isCorrect);

  if (question.type === 'SINGLE') {
    const correctId = correctOptions[0]?.id;
    return selectedOptionIds[0] === correctId ? 1 : -1;
  }

  const correctSet = new Set(correctOptions.map(o => o.id));
  const wrongSet = new Set(wrongOptions.map(o => o.id));

  const correctSelections = selectedOptionIds.filter(id =>
    correctSet.has(id),
  ).length;

  const wrongSelections = selectedOptionIds.filter(id =>
    wrongSet.has(id),
  ).length;

  const correctWeight = 1 / correctOptions.length;
  const wrongWeight = 1 / wrongOptions.length;

  const score =
    correctSelections * correctWeight -
    wrongSelections * wrongWeight;

  return Math.max(score, -1);
}

export function calculateQuizScore(
  questions: QuizQuestionDto[],
  answers: SubmissionAnswer[],
) {
  let totalScore = 0;
  const maxScore = questions.length;

  const questionScores: Record<string, number> = {};

  for (const question of questions) {
    const userAnswer = answers.find(
      a => a.questionId === question.id,
    );

    const selectedOptionIds =
      userAnswer?.selectedOptionIds ?? [];

    const questionScore = scoreSingleQuestion(
      question,
      selectedOptionIds,
    );

    questionScores[question.id] = roundToTwoDecimals(questionScore);
    totalScore += questionScore;
  }

  const percentage = roundToTwoDecimals((totalScore / maxScore) * 100);

  return {
    totalScore: roundToTwoDecimals(totalScore),
    percentage,
    questionScores,
  };
}
