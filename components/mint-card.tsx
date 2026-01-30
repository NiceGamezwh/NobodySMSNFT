'use client';

import { useState, useEffect } from 'react';
import {
  useAccount,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from 'wagmi';
import {
  CONTRACT_ADDRESS,
  CONTRACT_ABI,
  USDC_ADDRESS,
  USDC_ABI,
} from '@/lib/contract';
import { useI18n } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Star, Check, AlertCircle, Sparkles } from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';

type MintStep = 'idle' | 'approving' | 'approved' | 'minting' | 'pending' | 'success';

export function MintCard() {
  const { address, isConnected } = useAccount();
  const { t } = useI18n();
  const [step, setStep] = useState<MintStep>('idle');

  // Read contract data
  const { data: mintPrice } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'MINT_PRICE',
  });

  const { data: totalMinted, refetch: refetchMinted } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'totalMinted',
  });

  const { data: maxSupply } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'MAX_SUPPLY',
  });

  const { data: usdcBalance } = useReadContract({
    address: USDC_ADDRESS,
    abi: USDC_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address: USDC_ADDRESS,
    abi: USDC_ABI,
    functionName: 'allowance',
    args: address ? [address, CONTRACT_ADDRESS] : undefined,
    query: { enabled: !!address },
  });

  // Write contracts
  const { writeContract: approveUSDC, data: approveHash } = useWriteContract();
  const { writeContract: mintNFT, data: mintHash } = useWriteContract();

  // Wait for transactions
  const { isLoading: isApproving, isSuccess: approveSuccess } = useWaitForTransactionReceipt({
    hash: approveHash,
  });

  const { isLoading: isMinting, isSuccess: mintSuccess } = useWaitForTransactionReceipt({
    hash: mintHash,
  });

  // Update step based on transaction status
  useEffect(() => {
    if (isApproving) setStep('approving');
    if (approveSuccess) {
      setStep('approved');
      refetchAllowance();
      toast.success(t('toast.usdcApproved'));
    }
  }, [isApproving, approveSuccess, refetchAllowance, t]);

  useEffect(() => {
    if (isMinting) setStep('pending');
    if (mintSuccess) {
      setStep('success');
      refetchMinted();
      toast.success(t('toast.mintSuccess'));
      setTimeout(() => setStep('idle'), 3000);
    }
  }, [isMinting, mintSuccess, refetchMinted, t]);

  // Check if already approved
  const isApproved = allowance && mintPrice && allowance >= mintPrice;
  const hasEnoughBalance = usdcBalance && mintPrice && usdcBalance >= mintPrice;
  const isSoldOut = totalMinted && maxSupply && totalMinted >= maxSupply;

  const handleApprove = () => {
    if (!mintPrice) return;
    approveUSDC({
      address: USDC_ADDRESS,
      abi: USDC_ABI,
      functionName: 'approve',
      args: [CONTRACT_ADDRESS, mintPrice],
    }, {
      onError: (error) => {
        toast.error(t('toast.approvalFailed') + error.message);
        setStep('idle');
      },
    });
  };

  const handleMint = () => {
    mintNFT({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'mintBlindBox',
    }, {
      onError: (error) => {
        toast.error(t('toast.mintFailed') + error.message);
        setStep('idle');
      },
    });
    setStep('minting');
  };

  const priceInUSDC = mintPrice ? Number(mintPrice) / 1e6 : 10;
  const balanceInUSDC = usdcBalance ? Number(usdcBalance) / 1e6 : 0;

  return (
    <Card className="border-primary/20 bg-card/90 backdrop-blur-sm">
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center">
          <Star className="h-8 w-8 fill-primary text-primary" />
        </div>
        <CardTitle className="text-2xl text-foreground">{t('mint.title')}</CardTitle>
        <CardDescription>
          {t('mint.description')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Blind Box Preview */}
        <div className="relative mx-auto aspect-square w-48 overflow-hidden rounded-full bg-gradient-to-br from-primary/30 to-accent/30 p-1">
          <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-card">
            <Image
              src="/images/logo.jpg"
              alt="NobodySMS Mystery Box"
              width={120}
              height={120}
              className="rounded-lg animate-pulse"
            />
          </div>
        </div>

        {/* Rarity Chances */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-lg bg-zinc-500/10 p-2">
            <span className="block font-medium text-zinc-400">{t('mint.common')}</span>
            <span className="text-muted-foreground">75%</span>
          </div>
          <div className="rounded-lg bg-blue-500/10 p-2">
            <span className="block font-medium text-blue-400">{t('mint.rare')}</span>
            <span className="text-muted-foreground">20%</span>
          </div>
          <div className="rounded-lg bg-amber-500/10 p-2">
            <span className="block font-medium text-amber-400">{t('mint.legendary')}</span>
            <span className="text-muted-foreground">5%</span>
          </div>
        </div>

        {/* Price & Balance */}
        <div className="rounded-lg bg-secondary/50 p-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{t('mint.price')}</span>
            <span className="font-semibold">{priceInUSDC} USDC</span>
          </div>
          {isConnected && (
            <div className="mt-2 flex justify-between text-sm">
              <span className="text-muted-foreground">{t('mint.yourBalance')}</span>
              <span className={hasEnoughBalance ? 'text-green-400' : 'text-destructive'}>
                {balanceInUSDC.toFixed(2)} USDC
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        {!isConnected ? (
          <div className="text-center text-sm text-muted-foreground">
            <AlertCircle className="mx-auto mb-2 h-8 w-8" />
            {t('mint.connectWalletToMint')}
          </div>
        ) : isSoldOut ? (
          <Button disabled className="w-full">
            {t('mint.soldOut')}
          </Button>
        ) : !hasEnoughBalance ? (
          <Button disabled className="w-full">
            {t('mint.insufficientBalance')}
          </Button>
        ) : !isApproved ? (
          <Button
            onClick={handleApprove}
            disabled={step === 'approving'}
            className="w-full"
          >
            {step === 'approving' ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t('mint.approving')}
              </>
            ) : (
              <>{t('mint.approveUsdc')}</>
            )}
          </Button>
        ) : (
          <Button
            onClick={handleMint}
            disabled={step === 'minting' || step === 'pending' || step === 'success'}
            className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90"
          >
            {step === 'minting' || step === 'pending' ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t('mint.minting')}
              </>
            ) : step === 'success' ? (
              <>
                <Check className="mr-2 h-4 w-4" />
                {t('mint.minted')}
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                {t('mint.mintBlindBox')}
              </>
            )}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
