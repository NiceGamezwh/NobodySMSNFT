'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { CONTRACT_ADDRESS, CONTRACT_ABI, RARITY_CONFIG } from '@/lib/contract';
import { useI18n } from '@/lib/i18n';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Send, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { isAddress } from 'viem';
import { cn } from '@/lib/utils';

interface NFTCardProps {
  tokenId: bigint;
  rarity: number;
  imageUrl: string;
  onTransferSuccess?: () => void;
}

export function NFTCard({ tokenId, rarity, imageUrl, onTransferSuccess }: NFTCardProps) {
  const { address } = useAccount();
  const { t } = useI18n();
  const [recipientAddress, setRecipientAddress] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const rarityConfig = RARITY_CONFIG[rarity as keyof typeof RARITY_CONFIG] || RARITY_CONFIG[0];

  // Transfer contract write
  const { writeContract: writeTransfer, data: transferHash } = useWriteContract();
  const { isLoading: isTransferring } = useWaitForTransactionReceipt({
    hash: transferHash,
    query: {
      enabled: !!transferHash,
    },
  });

  const handleTransfer = () => {
    if (!address || !recipientAddress) return;
    
    if (!isAddress(recipientAddress)) {
      toast.error(t('toast.invalidAddress'));
      return;
    }

    writeTransfer({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'safeTransferFrom',
      args: [address, recipientAddress as `0x${string}`, tokenId],
    }, {
      onSuccess: () => {
        toast.success(`NFT #${tokenId} ${t('nft.transferring').replace('...', '')}!`);
        setIsDialogOpen(false);
        setRecipientAddress('');
        onTransferSuccess?.();
      },
      onError: (error) => {
        toast.error(t('toast.transferFailed') + error.message);
      },
    });
  };

  return (
    <Card className={cn(
      'group relative overflow-hidden border-2 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg',
      rarityConfig.borderColor,
      rarityConfig.bgColor
    )}>
      <CardContent className="p-0">
        {/* Rarity Badge */}
        <div className={cn(
          'absolute right-2 top-2 z-10 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-sm',
          rarityConfig.bgColor,
          rarityConfig.color
        )}>
          {rarityConfig.name}
        </div>

        {/* Image */}
        <div className="relative aspect-square overflow-hidden">
          <Image
            src={imageUrl || "/placeholder.svg"}
            alt={`NFT #${tokenId}`}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-110"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </div>

        {/* Basic Info */}
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">NFT #{tokenId.toString()}</h3>
              <p className={cn('text-sm', rarityConfig.color)}>{rarityConfig.name}</p>
            </div>
            
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="gap-2 bg-transparent">
                  <Send className="h-3 w-3" />
                  {t('nft.transfer')}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t('nft.transferTo')} NFT #{tokenId.toString()}</DialogTitle>
                  <DialogDescription>
                    {t('nft.enterAddress')}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <Input
                    placeholder="0x..."
                    value={recipientAddress}
                    onChange={(e) => setRecipientAddress(e.target.value)}
                    className="font-mono text-sm"
                  />
                  <Button
                    onClick={handleTransfer}
                    disabled={isTransferring || !recipientAddress}
                    className="w-full"
                  >
                    {isTransferring ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {t('nft.transferring')}
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        {t('nft.confirm')}
                      </>
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
