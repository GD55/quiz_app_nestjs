import { randomUUID } from 'crypto';

export function shuffleArray<T>(array: T[]): T[] {
    return array.sort(() => Math.random() - 0.5);
}

export function getRandomQuestions<T>(questions: T[], count: number): T[] {
    const shuffled = shuffleArray([...questions]);
    return shuffled.slice(0, count);
}

export function transformTriviaQuestions(apiQuestions: any[]) {
    return apiQuestions.map((q) => {
        const allOptions = [
            ...q.incorrect_answers.map((text) => ({
                id: randomUUID(),
                text,
                isCorrect: false,
            })),
            {
                id: randomUUID(),
                text: q.correct_answer,
                isCorrect: true,
            },
        ];

        return {
            id: randomUUID(),
            text: q.question,
            type: 'SINGLE',
            options: shuffleArray(allOptions),
        };
    });
}
