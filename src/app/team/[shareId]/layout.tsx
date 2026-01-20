import { Metadata } from 'next';

type Props = {
  params: Promise<{ shareId: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { shareId } = await params;
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://my-best-nine.vercel.app';

  return {
    title: 'マイベストナイン - ドリームチーム',
    description: '歴代のプロ野球選手から作成したドリームチーム',
    openGraph: {
      title: 'マイベストナイン - ドリームチーム',
      description: '歴代のプロ野球選手から作成したドリームチーム',
      type: 'website',
      images: [
        {
          url: `${baseUrl}/api/og?id=${shareId}`,
          width: 1200,
          height: 630,
          alt: 'マイベストナイン',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'マイベストナイン - ドリームチーム',
      description: '歴代のプロ野球選手から作成したドリームチーム',
      images: [`${baseUrl}/api/og?id=${shareId}`],
    },
  };
}

export default function TeamLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
