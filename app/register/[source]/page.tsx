import RegisterSourcePage from '@/components/register/RegisterSourcePage';

export default async function Page({ params }: { params: Promise<{ source: string }> }) {
  const { source } = await params;
  return <RegisterSourcePage source={source} />;
}

export function generateStaticParams() {
  return [
    { source: 'solutions' },
    { source: 'workflow' },
    { source: 'market' },
    { source: 'ai-support' },
    { source: 'automation' },
    { source: 'waitlist' },
  ];
}
