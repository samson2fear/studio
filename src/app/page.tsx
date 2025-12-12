import { Dynamo } from '@/components/dynamo';

export default function Home() {
  return (
    <div className="flex h-svh w-full flex-col items-center justify-center p-4 overflow-hidden">
      <div className="text-center absolute top-10 sm:top-16 z-20">
        <h1 className="text-4xl md:text-5xl font-bold font-headline text-primary tracking-tighter">
          Dynamo Delight
        </h1>
        <p className="text-muted-foreground mt-2 text-sm md:text-base">
          Turn the handle to generate light and sound.
        </p>
      </div>
      <Dynamo />
    </div>
  );
}
