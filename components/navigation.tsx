'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';
import { WalletButton } from './wallet-button';
import { LanguageSwitcher } from './language-switcher';
import { Box, ImageIcon, Shield } from 'lucide-react';
import { useAccount, useReadContract } from 'wagmi';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/lib/contract';

export function Navigation() {
  const pathname = usePathname();
  const { address } = useAccount();
  const { t } = useI18n();

  const navItems = [
    { href: '/', label: t('nav.mint'), icon: Box },
    { href: '/my-nfts', label: t('nav.myNfts'), icon: ImageIcon },
  ];

  const { data: owner } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'owner',
  });

  const isOwner = address && owner && address.toLowerCase() === owner.toLowerCase();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-primary/20 bg-background/90 backdrop-blur-xl">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/images/logo.jpg"
              alt="NobodySMS Logo"
              width={40}
              height={40}
              className="rounded-lg ring-2 ring-primary/30"
            />
            <span className="text-lg font-bold text-primary">NobodySMS</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all',
                  pathname === item.href
                    ? 'bg-primary/15 text-primary'
                    : 'text-muted-foreground hover:bg-primary/5 hover:text-foreground'
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
            {isOwner && (
              <Link
                href="/admin"
                className={cn(
                  'flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all',
                  pathname === '/admin'
                    ? 'bg-accent/20 text-accent'
                    : 'text-muted-foreground hover:bg-accent/10 hover:text-foreground'
                )}
              >
                <Shield className="h-4 w-4" />
                {t('nav.admin')}
              </Link>
            )}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <WalletButton />
        </div>
      </div>
    </header>
  );
}
