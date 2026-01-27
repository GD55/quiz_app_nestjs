import { Injectable, OnModuleInit } from '@nestjs/common';
import { writeFileSync, existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { sanitizeQuizQuestions } from 'src/utils/quiz-sanitizer';
import { getRandomQuestions, transformTriviaQuestions } from 'src/utils/trivia-utils';

@Injectable()
export class TriviaService implements OnModuleInit {
    private readonly FILE_PATH = join(process.cwd(), 'trivia', 'trivia-questions.json');

    async onModuleInit() {
        try {
            if (existsSync(this.FILE_PATH)) {
                console.log('Trivia questions file already exists');
                return;
            }

            await this.fetchAndSaveTriviaQuestions();
        } catch (error) {
            throw error;
        }
    }

    private async fetchAndSaveTriviaQuestions() {
        console.log('Fetching trivia questions from API');

        try {
            const response = await fetch(
                'https://opentdb.com/api.php?amount=10&type=multiple',
            );
            if (!response.ok) {
                throw new Error(`API request failed with status ${response.status}`);
            }
            const data = await response.json();
            const questions = transformTriviaQuestions(data.results);

            writeFileSync(this.FILE_PATH, JSON.stringify(questions, null, 2));
            console.log(`Saved ${questions.length} transformed trivia questions`);
        } catch (error) {
            throw error;
        }
    }

    getRandomQuestions(count: number) {
        try {
            if (!existsSync(this.FILE_PATH)) {
                throw new Error('Trivia questions file not found. Please ensure the service initialized correctly.');
            }

            const raw = readFileSync(this.FILE_PATH, 'utf-8');
            const questions = JSON.parse(raw);

            if (!Array.isArray(questions) || questions.length === 0) {
                throw new Error('No trivia questions available');
            }

            if (count > questions.length) {
                console.warn(`Requested ${count} questions but only ${questions.length} available`);
            }

            const selected = getRandomQuestions(questions, count);

            return sanitizeQuizQuestions(selected);
        } catch (error) {
            throw error;
        }
    }
}
