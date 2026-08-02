import Image from "next/image";
import { redirect } from "next/navigation";

import { FeedWrapper } from "@/components/feed-wrapper";
import { Promo } from "@/components/promo";
import { Quests } from "@/components/quests";
import { StickyWrapper } from "@/components/sticky-wrapper";
import { UserProgress } from "@/components/user-progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  getTopTenUsers,
  getUserProgress,
  getUserSubscription,
} from "@/db/queries";

const LeaderboardPage = async () => {
  const [userProgress, userSubscription, leaderboard] = await Promise.all([
    getUserProgress(),
    getUserSubscription(),
    getTopTenUsers(),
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
        <Quests points={userProgress.weeklyPoints} />
      </StickyWrapper>
      <FeedWrapper>
        <div className="flex w-full flex-col items-center">
          <Image
            src="/leaderboard.svg"
            alt="Peringkat"
            height={90}
            width={90}
          />
          <h1 className="my-6 text-center text-2xl font-bold text-lingo-text">
            Papan peringkat
          </h1>
          <p className="mb-6 text-center text-lg text-muted-foreground">
            Lihat posisimu di antara pelajar lain.
          </p>
          <Separator className="mb-4 h-0.5 rounded-full" />
          {leaderboard.map((user, index) => (
            <div
              key={user.userId}
              className="flex w-full items-center rounded-xl p-2 px-4 hover:bg-gray-200/50"
            >
              <p className="mr-4 font-bold text-lingo-blue">{index + 1}</p>
              <Avatar className="ml-3 mr-6 size-12 border bg-green-500">
                <AvatarImage
                  src={user.userImageSrc}
                  className="object-cover"
                  alt={user.userName}
                />
                <AvatarFallback>{user.userName.charAt(0)}</AvatarFallback>
              </Avatar>
              <p className="flex-1 font-bold text-neutral-800">
                {user.userName}
              </p>
              <p className="text-muted-foreground">{user.points} XP</p>
            </div>
          ))}
        </div>
      </FeedWrapper>
    </div>
  );
};

export default LeaderboardPage;
