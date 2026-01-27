export type SubmissionAnswer = {
  questionId: string;
  selectedOptionIds: string[]; // empty array = skipped
};

export class SubmitQuizDto {
  answers: SubmissionAnswer[];
}
