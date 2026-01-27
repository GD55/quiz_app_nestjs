import { Controller, Get, Query, BadRequestException, UseGuards } from '@nestjs/common';
import { TriviaService } from './trivia.service';
import { AuthGuard } from '@nestjs/passport';

@UseGuards(AuthGuard('jwt'))
@Controller('trivia')
export class TriviaController {
    constructor(private readonly triviaService: TriviaService) { }

    @Get('questions')
    getQuestions(@Query('count') count?: string) {
        const num = count ? Number(count) : 5;

        if (isNaN(num) || num < 1 || num > 10) {
            throw new BadRequestException('count must be between 1 and 10');
        }

        return this.triviaService.getRandomQuestions(num);
    }
}
