-- CreateEnum
CREATE TYPE "QuizType" AS ENUM ('quiz', 'comprehension');

-- AlterTable
ALTER TABLE "ComprehensionQuestion" ALTER COLUMN "solution" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "Quiz" ADD COLUMN     "type" "QuizType" NOT NULL DEFAULT 'quiz';
