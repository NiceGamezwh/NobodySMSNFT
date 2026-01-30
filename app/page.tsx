'use client';

import Image from 'next/image';
import { MintCard } from '@/components/mint-card';
import { ContractStats } from '@/components/contract-stats';
import { useI18n } from '@/lib/i18n';
import { CONTRACT_ADDRESS } from '@/lib/contract';
import { Star, ExternalLink, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function MintPage() {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const copyAddress = async () => {
    await navigator.clipboard.writeText(CONTRACT_ADDRESS);
    setCopied(true);
    toast.success(t('nav.copied'));
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-5xl">
        {/* Hero Banner */}
        <div className="relative mb-10 overflow-hidden rounded-2xl">
          <Image
            src="/images/banner.gif"
            alt="NobodySMS - Every Nobody is Somebody"
            width={1500}
            height={500}
            className="w-full object-cover"
            priority
            unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <p className="text-center text-sm font-medium tracking-wider text-primary md:text-base">
              {t('home.slogan')}
            </p>
          </div>
        </div>

        {/* Hero Section */}
        <div className="mb-10 text-center">
          <div className="mb-4 flex items-center justify-center gap-2">
            <Star className="h-6 w-6 fill-primary text-primary" />
            <h1 className="text-balance text-4xl font-bold tracking-tight md:text-5xl">
              <span className="text-primary">{t('home.title')}</span>{' '}
              <span className="text-foreground">{t('home.blindBox')}</span>
            </h1>
            <Star className="h-6 w-6 fill-primary text-primary" />
          </div>
          <p className="mx-auto max-w-2xl text-pretty text-muted-foreground">
            {t('home.description')}
          </p>
        </div>

        {/* Main Content */}
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-6">
            <ContractStats />
            
            {/* Info Cards */}
            <div className="grid gap-4">
              <div className="rounded-2xl border border-primary/20 bg-card/80 p-6 backdrop-blur-sm">
                <h3 className="mb-3 flex items-center gap-2 font-semibold text-foreground">
                  <Star className="h-4 w-4 fill-primary text-primary" />
                  {t('home.howItWorks')}
                </h3>
                <ol className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">1</span>
                    {t('home.step1')}
                  </li>
                  <li className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">2</span>
                    {t('home.step2')}
                  </li>
                  <li className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">3</span>
                    {t('home.step3')}
                  </li>
                  <li className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">4</span>
                    {t('home.step4')}
                  </li>
                </ol>
              </div>

              <div className="rounded-2xl border border-accent/30 bg-card/80 p-6 backdrop-blur-sm">
                <h3 className="mb-3 flex items-center gap-2 font-semibold text-foreground">
                  <div className="h-2 w-2 rounded-full bg-accent" />
                  {t('home.networkInfo')}
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('home.network')}</span>
                    <span className="rounded-md bg-accent/10 px-2 py-0.5 font-mono text-xs text-accent">Arbitrum One</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('home.payment')}</span>
                    <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-xs text-primary">USDC</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('home.randomness')}</span>
                    <span className="rounded-md bg-secondary px-2 py-0.5 font-mono text-xs text-secondary-foreground">Chainlink VRF v2.5</span>
                  </div>
                </div>
              </div>

              {/* Contract Address */}
              <div className="rounded-2xl border border-primary/20 bg-card/80 p-6 backdrop-blur-sm">
                <h3 className="mb-3 flex items-center gap-2 font-semibold text-foreground">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  {t('home.contractAddress')}
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 rounded-lg bg-secondary/50 p-3">
                    <code className="flex-1 truncate font-mono text-xs text-foreground">
                      {CONTRACT_ADDRESS}
                    </code>
                    <button
                      onClick={copyAddress}
                      className="shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                      title="Copy"
                    >
                      {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>
                  <a
                    href={`https://arbiscan.io/address/${CONTRACT_ADDRESS}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-lg bg-primary/10 px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/20"
                  >
                    {t('home.viewOnArbiscan')}
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <MintCard />
        </div>
      </div>
    </div>
  );
}
