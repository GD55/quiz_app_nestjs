/*
  Warnings:

  - You are about to drop the column `totalScore` on the `Submission` table. All the data in the column will be lost.
  - Added the required column `percentage` to the `Submission` table without a default value. This is not possible if the table is not empty.
  - Added the required column `questionScores` to the `Submission` table without a default value. This is not possible if the table is not empty.
  - Added the required column `score` to the `Submission` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Submission" DROP COLUMN "totalScore",
ADD COLUMN     "percentage" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "questionScores" JSONB NOT NULL,
ADD COLUMN     "score" DOUBLE PRECISION NOT NULL;
