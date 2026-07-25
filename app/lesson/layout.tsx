type Props = {
  children: React.ReactNode;
};

/** Layar kuis tampil penuh — tanpa sidebar, supaya fokus ke soal. */
const LessonLayout = ({ children }: Props) => {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-full w-full flex-col content-center justify-center">
        {children}
      </div>
    </div>
  );
};

export default LessonLayout;
