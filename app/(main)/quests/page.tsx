import Image from "next/image";
import { redirect } from "next/navigation";

import { FeedWrapper } from "@/components/feed-wrapper";
import { Promo } from "@/components/promo";
import { StickyWrapper } from "@/components/sticky-wrapper";
import { UserProgress } from "@/components/user-progress";
import { Progress } from "@/components/ui/progress";
import { quests } from "@/constants";
import { getUserProgress, getUserSubscription } from "@/db/queries";

const QuestsPage = async () => {
  const [userProgress, userSubscription] = await Promise.all([
    getUserProgress(),
    getUserSubscription(),
  ]);

  if (!userProgress || !userProgress.activeCourse) redirect("/courses");

  const isPro = !!userSubscription?.isActive;

  return (
    <div className="flex flex-row-reverse gap-[48px] px-6">
      <StickyWrapper>
        <UserProgress
          activeCourse={userProgress.activeCourse}
          hearts={userProgress.hearts}
          heartsLostAt={userProgress.heartsLostAt}
          points={userProgress.points}
          streak={userProgress.streak}
          hasActiveSubscription={isPro}
        />
        {!isPro && <Promo />}
      </StickyWrapper>
      <FeedWrapper>
        <div className="flex w-full flex-col items-center">
          <Image src="/quests.svg" alt="Misi" height={90} width={90} />
          <h1 className="my-6 text-center text-2xl font-bold text-lingo-text">
            Misi
          </h1>
          <p className="mb-6 text-center text-lg text-muted-foreground">
            Kumpulkan XP minggu ini untuk menuntaskan misi. Progres direset
            tiap hari Senin.
          </p>
          <ul className="w-full">
            {quests.map((quest) => {
              const progress = Math.min(
                (userProgress.weeklyPoints / quest.value) * 100,
                100
              );
              const isCompleted = progress === 100;

              return (
                <li
                  className="flex w-full items-center gap-x-4 border-t-2 p-4"
                  key={quest.title}
                >
                  <Image
                    src="/points.svg"
                    alt="Poin"
                    width={60}
                    height={60}
                  />
                  <div className="flex w-full flex-col gap-y-2">
                    <p className="text-xl font-bold text-neutral-700">
                      {quest.title}
                      {isCompleted && (
                        <span className="ml-2 text-sm text-lingo-green">
                          Selesai
                        </span>
                      )}
                    </p>
                    <Progress value={progress} className="h-3" />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </FeedWrapper>
    </div>
  );
};

export default QuestsPage;
