import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateQuizDto, QuestionType } from './dto/quiz.dto';
import { sanitizeQuizQuestions } from '../utils/quiz-sanitizer';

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
    try {
      this.validateQuestions(dto.questions);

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
    try {
      const quiz = await this.getOwnedDraftQuiz(quizId, authorId);

      this.validateQuestions(dto.questions);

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
    try {
      const quiz = await this.getOwnedQuiz(quizId, authorId);

      await this.prisma.quiz.delete({
        where: { id: quiz.id },
      });

      return { message: 'Quiz deleted successfully' };
    } catch (error) {
      throw new BadRequestException('Failed to delete quiz');
    }
  }

  async publishQuiz(quizId: string, authorId: string) {
    try {
      const quiz = await this.getOwnedDraftQuiz(quizId, authorId);

      this.validateQuestions(quiz.questions as any[]);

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

  // ----------------- helpers -----------------

  private async getOwnedQuiz(quizId: string, authorId: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
    });

    if (!quiz) throw new NotFoundException('Quiz not found');
    if (quiz.authorId !== authorId)
      throw new ForbiddenException('Not your quiz');

    return quiz;
  }

  private async getOwnedDraftQuiz(quizId: string, authorId: string) {
    const quiz = await this.getOwnedQuiz(quizId, authorId);

    if (quiz.status !== 'DRAFT') {
      throw new ForbiddenException('Published quiz cannot be modified');
    }

    return quiz;
  }

  private validateQuestions(questions: any[]) {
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
