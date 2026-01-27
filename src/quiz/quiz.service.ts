import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateQuizDto, QuestionType } from './dto/quiz.dto';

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

    if (!quizzes) throw new NotFoundException('Quiz not found');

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

    if (!quizzes) throw new NotFoundException('Quiz not found');

    return quizzes;
  }

  async createQuiz(authorId: string, dto: CreateQuizDto) {
    this.validateQuestions(dto.questions);

    return this.prisma.quiz.create({
      data: {
        title: dto.title,
        questions: dto.questions as any,
        authorId,
      },
    });
  }

  async updateQuiz(quizId: string, authorId: string, dto: CreateQuizDto) {
    const quiz = await this.getOwnedDraftQuiz(quizId, authorId);

    this.validateQuestions(dto.questions);

    return this.prisma.quiz.update({
      where: { id: quiz.id },
      data: {
        title: dto.title,
        questions: dto.questions as any,
      },
    });
  }

  // get quiz by id
  // author can get unpublished quizzes
  // strip isCorrect from questions and only get published quizzes
  async getQuiz(quizId: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
    });

    if (!quiz) throw new NotFoundException('Quiz not found');

    return quiz
  }

  async deleteQuiz(quizId: string, authorId: string) {
    const quiz = await this.getOwnedQuiz(quizId, authorId);

    return this.prisma.quiz.delete({
      where: { id: quiz.id },
    });
  }

  async publishQuiz(quizId: string, authorId: string) {
    const quiz = await this.getOwnedDraftQuiz(quizId, authorId);

    this.validateQuestions(quiz.questions as any[]);

    return this.prisma.quiz.update({
      where: { id: quiz.id },
      data: {
        status: 'PUBLISHED',
        publishedAt: new Date(),
      },
    });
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
