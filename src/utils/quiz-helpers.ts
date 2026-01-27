import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { QuestionType } from '../quiz/dto/quiz.dto';

export class QuizHelpers {
  static async getOwnedQuiz(prisma: PrismaService, quizId: string, authorId: string) {
    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
    });

    if (!quiz) throw new NotFoundException('Quiz not found');
    if (quiz.authorId !== authorId)
      throw new ForbiddenException('Not your quiz');

    return quiz;
  }

  static async getOwnedDraftQuiz(prisma: PrismaService, quizId: string, authorId: string) {
    const quiz = await QuizHelpers.getOwnedQuiz(prisma, quizId, authorId);

    if (quiz.status !== 'DRAFT') {
      throw new ForbiddenException('Published quiz cannot be modified');
    }

    return quiz;
  }

  static validateQuestions(questions: any[]) {
    if (!questions || questions.length === 0) {
      throw new BadRequestException('Quiz must have at least one question');
    }

    if (questions.length > 10) {
      throw new BadRequestException('Quiz can have max 10 questions');
    }

    for (const q of questions) {
      if (!q.options || q.options.length < 1 || q.options.length > 5) {
        throw new BadRequestException(
          'Each question must have 1 to 5 options',
        );
      }

      const correctCount = q.options.filter(o => o.isCorrect).length;

      if (q.type === QuestionType.SINGLE && correctCount !== 1) {
        throw new BadRequestException(
          'SINGLE question must have exactly one correct answer',
        );
      }

      if (q.type === QuestionType.MULTIPLE && correctCount < 1) {
        throw new BadRequestException(
          'MULTIPLE question must have at least one correct answer',
        );
      }
    }
  }
}
