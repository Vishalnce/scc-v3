/*
  Warnings:

  - Added the required column `level` to the `CurrentAffairsQuiz` table without a default value. This is not possible if the table is not empty.
  - Added the required column `marksNegative` to the `CurrentAffairsQuiz` table without a default value. This is not possible if the table is not empty.
  - Added the required column `marksPositive` to the `CurrentAffairsQuiz` table without a default value. This is not possible if the table is not empty.
  - Added the required column `postId` to the `CurrentAffairsQuiz` table without a default value. This is not possible if the table is not empty.
  - Made the column `questionText` on table `CurrentAffairsQuiz` required. This step will fail if there are existing NULL values in that column.
  - Made the column `solutionText` on table `CurrentAffairsQuiz` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "CurrentAffairsQuiz" ADD COLUMN     "level" TEXT NOT NULL,
ADD COLUMN     "marksNegative" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "marksPositive" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "postId" TEXT NOT NULL,
ALTER COLUMN "questionText" SET NOT NULL,
ALTER COLUMN "solutionText" SET NOT NULL;

-- CreateTable
CREATE TABLE "CurrentAffairsQuizPost" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "timeLimit" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "keywords" TEXT NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "CurrentAffairsQuizPost_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CurrentAffairsQuizPost_title_key" ON "CurrentAffairsQuizPost"("title");

-- AddForeignKey
ALTER TABLE "CurrentAffairsQuiz" ADD CONSTRAINT "CurrentAffairsQuiz_postId_fkey" FOREIGN KEY ("postId") REFERENCES "CurrentAffairsQuizPost"("id") ON DELETE CASCADE ON UPDATE CASCADE;
