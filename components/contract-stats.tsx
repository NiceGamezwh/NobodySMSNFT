'use client';

import { useReadContract } from 'wagmi';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/lib/contract';
import { useI18n } from '@/lib/i18n';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Star, Coins, TrendingUp } from 'lucide-react';

export function ContractStats() {
  const { t } = useI18n();

  const { data: maxSupply, isLoading: loadingMax } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'MAX_SUPPLY',
  });

  const { data: totalMinted, isLoading: loadingMinted } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'totalMinted',
  });

  const { data: mintPrice, isLoading: loadingPrice } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'MINT_PRICE',
  });

  const stats = [
    {
      label: t('stats.totalSupply'),
      value: maxSupply?.toString() || '300',
      icon: Star,
      loading: loadingMax,
    },
    {
      label: t('stats.minted'),
      value: totalMinted?.toString() || '0',
      icon: TrendingUp,
      loading: loadingMinted,
    },
    {
      label: t('mint.price'),
      value: mintPrice ? `${Number(mintPrice) / 1e6} USDC` : '10 USDC',
      icon: Coins,
      loading: loadingPrice,
    },
  ];

  const mintedNum = Number(totalMinted || 0);
  const maxNum = Number(maxSupply || 300);
  const progress = maxNum > 0 ? (mintedNum / maxNum) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-primary/20 bg-card/80 backdrop-blur-sm">
            <CardContent className="flex flex-col items-center p-4 text-center">
              <stat.icon className="mb-2 h-5 w-5 fill-primary/20 text-primary" />
              <span className="text-xs text-muted-foreground">{stat.label}</span>
              {stat.loading ? (
                <Skeleton className="mt-1 h-6 w-16" />
              ) : (
                <span className="text-lg font-bold text-foreground">{stat.value}</span>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
      
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">{t('stats.mintProgress')}</span>
          <span className="font-semibold text-primary">{mintedNum} / {maxNum}</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
