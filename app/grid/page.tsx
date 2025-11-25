// ABOUTME: Grid view page - main scheduling interface
// ABOUTME: Displays students as columns with time slots and TA-colored appointment blocks

import GridView from '@/app/components/GridView';

export default function GridPage({
  searchParams,
}: {
  searchParams: { date?: string };
}) {
  return <GridView initialDate={searchParams.date} />;
}





