import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubmitQuizDto } from './dto/submissions.dto';
import { QuizQuestionDto } from '../quiz/dto/quiz.dto';
import { calculateQuizScore } from 'src/utils/scoring-logic';

@Injectable()
export class SubmissionsService {
  constructor(private prisma: PrismaService) { }

  async submitQuiz(
    quizId: string,
    userId: string,
    answers: SubmitQuizDto,
  ) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
    });

    if (!quiz || quiz.status !== 'PUBLISHED') {
      throw new BadRequestException('Quiz not available');
    }

    // if (userId === quiz.authorId) {
    //   throw new BadRequestException('You cannot submit your own quiz');
    // }

    const existingSubmission =
      await this.prisma.submission.findFirst({
        where: { quizId, userId },
      });

    if (existingSubmission) {
      throw new BadRequestException(
        'Quiz already submitted',
      );
    }

    const questions = quiz.questions as unknown as QuizQuestionDto[];

    const { totalScore, percentage, questionScores } =
      calculateQuizScore(questions, answers.answers);

    try {
      return this.prisma.submission.create({
        data: {
          quizId,
          userId,
          answers: answers.answers,
          totalScore,
          percentage,
          questionScores,
        },
      });
    } catch (error) {
      throw new BadRequestException('Failed to submit quiz');
    }
  }


  async getMySubmissions(userId: string) {
    return this.prisma.submission.findMany({
      where: { userId },
      orderBy: { submittedAt: 'desc' },
    });
  }

  async getMySubmissionForQuiz(quizId: string, userId: string) {
    return this.prisma.submission.findUnique({
      where: {
        quizId_userId: {
          quizId,
          userId,
        },
      },
    });
  }

  async getSubmissionsForQuiz(quizId: string, userId: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
      select: { authorId: true }
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    if (quiz.authorId !== userId) {
      throw new ForbiddenException('Only quiz authors can view submissions');
    }

    return this.prisma.submission.findMany({
      where: { quizId },
      orderBy: { submittedAt: 'desc' },
    });
  }
}
