export class CreateQuizDto {
    title: string;
    questions: QuizQuestionDto[];
}

export enum QuestionType {
    SINGLE = 'SINGLE',
    MULTIPLE = 'MULTIPLE',
}

export class QuizOptionDto {
    id: string;
    text: string;
    isCorrect: boolean;
}

export class QuizQuestionDto {
    id: string;
    text: string;
    type: QuestionType;
    options: QuizOptionDto[];
}

export class SanitizedQuizOption {
    id: string;
    text: string;
}

export class SanitizedQuizQuestion {
    id: string;
    text: string;
    type: QuestionType;
    options: SanitizedQuizOption[];
}
