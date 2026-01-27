import { Body, Controller, Delete, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { QuizService } from './quiz.service';
import { CreateQuizDto } from './dto/quiz.dto';
import { AuthGuard } from '@nestjs/passport';

@UseGuards(AuthGuard('jwt'))
@Controller('quizzes')
export class QuizController {
    constructor(private readonly quizService: QuizService) { }

    @Get('me')
    getMyQuizzes(@Req() req) {
        return this.quizService.getMyQuizzes(req.user.id);
    }
    
    @Get()
    getQuizzes() {
        return this.quizService.getQuizzes();
    }
    
    @Post()
    createQuiz(@Req() req, @Body() dto: CreateQuizDto) {
        const userId = req.user.id;
        return this.quizService.createQuiz(userId, dto);
    }

    @Get(':id')
    getQuiz(@Param('id') id: string) {
        return this.quizService.getQuiz(id);
    }

    @Put(':id')
    updateQuiz(
        @Param('id') id: string,
        @Req() req,
        @Body() dto: CreateQuizDto,
    ) {
        return this.quizService.updateQuiz(id, req.user.id, dto);
    }

    @Delete(':id')
    deleteQuiz(@Param('id') id: string, @Req() req) {
        return this.quizService.deleteQuiz(id, req.user.id);
    }

    @Post(':id/publish')
    publishQuiz(@Param('id') id: string, @Req() req) {
        return this.quizService.publishQuiz(id, req.user.id);
    }
}
