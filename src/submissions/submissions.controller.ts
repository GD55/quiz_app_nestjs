import { Controller, Get, Post, Param, Body, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { SubmissionsService } from './submissions.service';
import { SubmitQuizDto } from './dto/submissions.dto';

@UseGuards(AuthGuard('jwt'))
@Controller()
export class SubmissionsController {
  constructor(private readonly submissionsService: SubmissionsService) { }

  @Post('quizzes/:quizId/submissions')
  async submitQuiz(
    @Param('quizId') quizId: string,
    @Req() req,
    @Body() dto: SubmitQuizDto,
  ) {
    return this.submissionsService.submitQuiz(
      quizId,
      req.user.id,
      dto,
    );
  }

  @Get('submissions/me')
  async getMySubmissions(@Req() req) {
    return this.submissionsService.getMySubmissions(req.user.id);
  }

  @Get('quizzes/:quizId/submission')
  async getMySubmissionForQuiz(
    @Param('quizId') quizId: string,
    @Req() req,
  ) {
    return this.submissionsService.getMySubmissionForQuiz(
      quizId,
      req.user.id,
    );
  }

  @Get('quizzes/:quizId/submissions')
  async getSubmissionsForQuiz(
    @Param('quizId') quizId: string,
    @Req() req,
  ) {
    return this.submissionsService.getSubmissionsForQuiz(
      quizId,
      req.user.id,
    );
  }
}
