import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateQuizDto } from './dto/quiz.dto';
import { sanitizeQuizQuestions } from '../utils/quiz-sanitizer';
import { QuizHelpers } from '../utils/quiz-helpers';

@Injectable()
export class QuizService {
  constructor(private readonly prisma: PrismaService) { }

  async getMyQuizzes(userId: string) {
    const quizzes = await this.prisma.quiz.findMany({
      where: { authorId: userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        status: true,
        createdAt: true
      },
    });

    return quizzes;
  }

  async getQuizzes() {
    const quizzes = await this.prisma.quiz.findMany({
      where: {
        status: 'PUBLISHED'
      },
      select: {
        id: true,
        title: true,
        status: true,
        createdAt: true
      }
    });

    return quizzes;
  }

  async createQuiz(authorId: string, dto: CreateQuizDto) {
    QuizHelpers.validateQuestions(dto.questions);

    try {
      const quiz = await this.prisma.quiz.create({
        data: {
          title: dto.title,
          questions: dto.questions as any,
          authorId,
        },
      });

      return {
        id: quiz.id,
        title: quiz.title,
        status: quiz.status,
        createdAt: quiz.createdAt
      };
    } catch (error) {
      throw new BadRequestException('Failed to create quiz');
    }
  }

  async updateQuiz(quizId: string, authorId: string, dto: CreateQuizDto) {
    const quiz = await QuizHelpers.getOwnedDraftQuiz(this.prisma, quizId, authorId);

    QuizHelpers.validateQuestions(dto.questions);

    try {
      const updatedQuiz = await this.prisma.quiz.update({
        where: { id: quiz.id },
        data: {
          title: dto.title,
          questions: dto.questions as any,
        },
      });

      return {
        id: updatedQuiz.id,
        title: updatedQuiz.title,
        status: updatedQuiz.status,
        createdAt: updatedQuiz.createdAt
      };
    } catch (error) {
      throw new BadRequestException('Failed to update quiz');
    }
  }

  async getQuiz(quizId: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
    });

    if (!quiz) throw new NotFoundException('Quiz not found');
    if (quiz.status !== 'PUBLISHED') {
      throw new NotFoundException('Quiz not available');
    }

    const sanitizedQuestions = sanitizeQuizQuestions(quiz.questions as any[]);

    return {
      ...quiz,
      questions: sanitizedQuestions
    };
  }

  async deleteQuiz(quizId: string, authorId: string) {
    const quiz = await QuizHelpers.getOwnedQuiz(this.prisma, quizId, authorId);

    try {
      await this.prisma.quiz.delete({
        where: { id: quiz.id },
      });

      return { message: 'Quiz deleted successfully' };
    } catch (error) {
      throw new BadRequestException('Failed to delete quiz');
    }
  }

  async publishQuiz(quizId: string, authorId: string) {
    const quiz = await QuizHelpers.getOwnedDraftQuiz(this.prisma, quizId, authorId);

    QuizHelpers.validateQuestions(quiz.questions as any[]);

    try {
      const publishedQuiz = await this.prisma.quiz.update({
        where: { id: quiz.id },
        data: {
          status: 'PUBLISHED',
          publishedAt: new Date(),
        },
      });

      return {
        id: publishedQuiz.id,
        title: publishedQuiz.title,
        status: publishedQuiz.status,
        createdAt: publishedQuiz.createdAt,
        publishedAt: publishedQuiz.publishedAt
      };
    } catch (error) {
      throw new BadRequestException('Failed to publish quiz');
    }
  }
}
