'use client';

import { useEffect, useState } from 'react';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { createPublicClient, http } from 'viem';
import { sepolia } from 'viem/chains';
import { CONTRACT_ADDRESS, CONTRACT_ABI, ALCHEMY_RPC_URL } from '@/lib/contract';
import { useI18n } from '@/lib/i18n';
import { NFTCard } from '@/components/nft-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Star, RefreshCw, Link2, Loader2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface NFTData {
  tokenId: bigint;
  rarity: number;
  imageUrl: string;
}

const publicClient = createPublicClient({
  chain: sepolia,
  transport: http(ALCHEMY_RPC_URL),
});

export default function MyNFTsPage() {
  const { address, isConnected } = useAccount();
  const { t } = useI18n();
  const [nfts, setNfts] = useState<NFTData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState('');

  const { data: balance } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const { data: totalMinted } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'totalMinted',
  });

  const { data: boundUserId, refetch: refetchBoundId } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getBoundUserId',
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const isBound = boundUserId && boundUserId > 0n;

  // Bind contract write
  const { writeContract: writeBind, data: bindHash } = useWriteContract();
  const { isLoading: isBinding, isSuccess: bindSuccess } = useWaitForTransactionReceipt({
    hash: bindHash,
  });

  useEffect(() => {
    if (bindSuccess) {
      toast.success(t('toast.bindSuccess'));
      refetchBoundId();
      setUserId('');
    }
  }, [bindSuccess, refetchBoundId, t]);

  const handleBind = () => {
    if (!userId) {
      toast.error(t('toast.enterUserId'));
      return;
    }

    const functionName = isBound ? 'changeBind' : 'bind';
    
    writeBind({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName,
      args: [BigInt(userId)],
    }, {
      onError: (error) => {
        toast.error(t('toast.bindFailed') + error.message);
      },
    });
  };

  const fetchNFTs = async () => {
    if (!address || !totalMinted) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const userNfts: NFTData[] = [];
      const total = Number(totalMinted);
      
      // Check each token to see if owned by user
      for (let i = 1; i <= total; i++) {
        try {
          const owner = await publicClient.readContract({
            address: CONTRACT_ADDRESS,
            abi: CONTRACT_ABI,
            functionName: 'ownerOf',
            args: [BigInt(i)],
          });
          
          if (owner.toLowerCase() === address.toLowerCase()) {
            const [rarity, tokenURI] = await Promise.all([
              publicClient.readContract({
                address: CONTRACT_ADDRESS,
                abi: CONTRACT_ABI,
                functionName: 'tokenRarity',
                args: [BigInt(i)],
              }),
              publicClient.readContract({
                address: CONTRACT_ADDRESS,
                abi: CONTRACT_ABI,
                functionName: 'tokenURI',
                args: [BigInt(i)],
              }),
            ]);
            
            userNfts.push({
              tokenId: BigInt(i),
              rarity: Number(rarity),
              imageUrl: tokenURI as string,
            });
          }
        } catch {
          // Token doesn't exist or error reading, skip
          continue;
        }
      }
      
      setNfts(userNfts);
    } catch (err) {
      setError(t('toast.loadFailed'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (address && totalMinted) {
      fetchNFTs();
    }
  }, [address, totalMinted]);

  if (!isConnected) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <AlertCircle className="mb-4 h-16 w-16 text-muted-foreground" />
          <h2 className="mb-2 text-2xl font-semibold">{t('myNfts.connectWallet')}</h2>
          <p className="text-muted-foreground">
            {t('myNfts.connectWalletDesc')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Star className="h-8 w-8 fill-primary text-primary" />
            <div>
              <h1 className="text-3xl font-bold text-foreground">{t('myNfts.title')}</h1>
              <p className="text-muted-foreground">
                {t('myNfts.ownCount').replace('{count}', balance?.toString() || '0')}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={fetchNFTs}
            disabled={loading}
            className="gap-2 bg-transparent"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            {t('myNfts.refresh')}
          </Button>
        </div>

        {/* Wallet Binding Card */}
        <Card className="mb-8 border-primary/20 bg-card/80 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Link2 className="h-5 w-5 text-primary" />
              {t('bind.title')}
            </CardTitle>
            <CardDescription>
              {t('bind.description')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Current Status */}
            <div className="rounded-lg bg-secondary/50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{t('bind.boundUserId')}</span>
                <span className={isBound ? 'font-mono text-lg text-primary' : 'text-muted-foreground'}>
                  {isBound ? boundUserId?.toString() : t('bind.notBound')}
                </span>
              </div>
            </div>

            {/* Bind Form */}
            <div className="flex gap-3">
              <div className="flex-1 space-y-2">
                <Label htmlFor="userId" className="text-sm">
                  {isBound ? t('bind.newUserId') : t('bind.userId')}
                </Label>
                <Input
                  id="userId"
                  type="number"
                  placeholder={t('bind.enterUserId')}
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  min="1"
                />
                <p className="text-xs text-muted-foreground">
                  {t('bind.userIdHint')}
                </p>
              </div>
              <div className="flex items-end">
                <Button
                  onClick={handleBind}
                  disabled={isBinding || !userId}
                  className="h-10"
                >
                  {isBinding ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {isBound ? t('bind.changing') : t('bind.binding')}
                    </>
                  ) : bindSuccess ? (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      {t('bind.success')}
                    </>
                  ) : (
                    <>
                      <Link2 className="mr-2 h-4 w-4" />
                      {isBound ? t('bind.changeBind') : t('bind.bindUserId')}
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Info hints */}
            <div className="rounded-lg bg-secondary/30 p-3 text-xs text-muted-foreground">
              <p>{t('bind.aboutBindingHint1')}</p>
              <p>{t('bind.aboutBindingHint3')}</p>
            </div>
          </CardContent>
        </Card>

        {/* Error State */}
        {error && (
          <Card className="mb-8 border-destructive/50 bg-destructive/10">
            <CardContent className="flex items-center gap-4 p-4">
              <AlertCircle className="h-5 w-5 text-destructive" />
              <span className="text-destructive">{error}</span>
            </CardContent>
          </Card>
        )}

        {/* Loading State */}
        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-0">
                  <Skeleton className="aspect-square w-full" />
                  <div className="p-4">
                    <Skeleton className="mb-2 h-5 w-24" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && nfts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="mb-4 rounded-full bg-primary/10 p-6">
              <Star className="h-12 w-12 fill-primary/30 text-primary" />
            </div>
            <h2 className="mb-2 text-xl font-semibold text-foreground">{t('myNfts.noNfts')}</h2>
            <p className="mb-6 max-w-md text-muted-foreground">
              {t('myNfts.noNftsDesc')}
            </p>
            <Button asChild>
              <a href="/">{t('myNfts.mintNow')}</a>
            </Button>
          </div>
        )}

        {/* NFT Grid */}
        {!loading && nfts.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {nfts.map((nft) => (
              <NFTCard
                key={nft.tokenId.toString()}
                tokenId={nft.tokenId}
                rarity={nft.rarity}
                imageUrl={nft.imageUrl}
                onTransferSuccess={fetchNFTs}
              />
            ))}
          </div>
        )}

        {/* Stats */}
        {!loading && nfts.length > 0 && (
          <div className="mt-12 grid grid-cols-3 gap-4">
            <Card className="border-zinc-500/30 bg-zinc-500/10">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-zinc-400">
                  {nfts.filter(n => n.rarity === 0).length}
                </div>
                <div className="text-sm text-muted-foreground">{t('mint.common')}</div>
              </CardContent>
            </Card>
            <Card className="border-blue-500/30 bg-blue-500/10">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-400">
                  {nfts.filter(n => n.rarity === 1).length}
                </div>
                <div className="text-sm text-muted-foreground">{t('mint.rare')}</div>
              </CardContent>
            </Card>
            <Card className="border-amber-500/30 bg-amber-500/10">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-amber-400">
                  {nfts.filter(n => n.rarity === 2).length}
                </div>
                <div className="text-sm text-muted-foreground">{t('mint.legendary')}</div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
