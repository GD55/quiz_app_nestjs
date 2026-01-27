import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { QuizModule } from './quiz/quiz.module';
import { SubmissionsModule } from './submissions/submissions.module';
import { TriviaModule } from './trivia/trivia.module';

@Module({
  imports: [PrismaModule, AuthModule, QuizModule, SubmissionsModule, TriviaModule]
})
export class AppModule { }
