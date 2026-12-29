'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useState } from 'react';

interface Props {
  initialPractice?: boolean;
  practice: React.ReactNode;
  statement: React.ReactNode;
  strategies: React.ReactNode;
  onTabVisited?: (tab: string) => void;
}

export function ProblemStudyTabs({ initialPractice, practice, statement, strategies, onTabVisited }: Props) {
  const [, setVisited] = useState<Set<string>>(new Set(['statement']));

  const handleValueChange = (value: string) => {
    setVisited((prev) => {
      const next = new Set(prev);
      next.add(value);
      return next;
    });
    onTabVisited?.(value);
  };

  return (
    <Tabs defaultValue={initialPractice ? "practice" : "statement"} className="w-full min-w-0" onValueChange={handleValueChange}>
      <TabsList className="flex w-full flex-wrap h-auto gap-1 p-1">
        <TabsTrigger value="statement" className="flex-1 min-w-[8rem]">
          Enunciado
        </TabsTrigger>
        <TabsTrigger value="practice" className="flex-1 min-w-[8rem]">Praticar</TabsTrigger>
        <TabsTrigger value="strategies" className="flex-1 min-w-[8rem]">
          Soluções
        </TabsTrigger>
      </TabsList>
      <TabsContent value="statement" className="mt-6 min-w-0">
        {statement}
      </TabsContent>
      <TabsContent value="practice" className="mt-6 min-w-0">{practice}</TabsContent>
      <TabsContent value="strategies" className="mt-6 min-w-0">
        {strategies}
      </TabsContent>
    </Tabs>
  );
}
