import { redirect } from "next/navigation";

import { getLesson, getUserProgress, getUserSubscription } from "@/db/queries";

import { Quiz } from "../quiz";

type Props = {
  // Next 16: params selalu berupa Promise, akses sinkron sudah dihapus.
  params: Promise<{ lessonId: string }>;
};

const LessonIdPage = async ({ params }: Props) => {
  const { lessonId } = await params;

  const [lesson, userProgress, userSubscription] = await Promise.all([
    getLesson(Number(lessonId)),
    getUserProgress(),
    getUserSubscription(),
  ]);

  if (!lesson || !userProgress) redirect("/learn");

  const initialPercentage =
    (lesson.challenges.filter((challenge) => challenge.completed).length /
      lesson.challenges.length) *
    100;

  return (
    <Quiz
      initialLessonId={lesson.id}
      initialLessonChallenges={lesson.challenges}
      initialHearts={userProgress.hearts}
      initialHeartsLostAt={userProgress.heartsLostAt}
      initialPercentage={initialPercentage}
      userSubscription={userSubscription}
    />
  );
};

export default LessonIdPage;
