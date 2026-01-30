'use client';

import { useState, useEffect } from 'react';
import {
  useAccount,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from 'wagmi';
import { createPublicClient, http, formatUnits } from 'viem';
import { sepolia } from 'viem/chains';
import { CONTRACT_ADDRESS, CONTRACT_ABI, USDC_ADDRESS, USDC_ABI, ALCHEMY_RPC_URL } from '@/lib/contract';
import { useI18n } from '@/lib/i18n';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { 
  Shield, 
  Wallet, 
  Settings, 
  UserPlus, 
  Loader2, 
  AlertTriangle,
  DollarSign,
  Star,
  Hash,
  Search
} from 'lucide-react';
import { toast } from 'sonner';
import { isAddress } from 'viem';

const publicClient = createPublicClient({
  chain: sepolia,
  transport: http(ALCHEMY_RPC_URL),
});

export default function AdminPage() {
  const { address, isConnected } = useAccount();
  const { t } = useI18n();
  const [newOwner, setNewOwner] = useState('');
  const [newCoordinator, setNewCoordinator] = useState('');
  const [contractUsdcBalance, setContractUsdcBalance] = useState<bigint>(0n);
  const [queryTokenId, setQueryTokenId] = useState('');
  const [queryResult, setQueryResult] = useState<{
    owner: string;
    boundUserId: bigint;
    rarity: number;
    error?: string;
  } | null>(null);
  const [isQuerying, setIsQuerying] = useState(false);

  // Read contract owner
  const { data: owner } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'owner',
  });

  // Read contract data
  const { data: totalMinted } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'totalMinted',
  });

  const { data: maxSupply } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'MAX_SUPPLY',
  });

  const { data: subscriptionId } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 's_subscriptionId',
  });

  const { data: vrfCoordinator } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 's_vrfCoordinator',
  });

  const { data: keyHash } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'keyHash',
  });

  // Fetch contract USDC balance
  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const balance = await publicClient.readContract({
          address: USDC_ADDRESS,
          abi: USDC_ABI,
          functionName: 'balanceOf',
          args: [CONTRACT_ADDRESS],
        });
        setContractUsdcBalance(balance);
      } catch (err) {
        console.error('Failed to fetch USDC balance:', err);
      }
    };
    fetchBalance();
  }, []);

  // Write functions
  const { writeContract: withdrawUSDC, data: withdrawHash } = useWriteContract();
  const { writeContract: transferOwnership, data: transferHash } = useWriteContract();
  const { writeContract: setCoordinator, data: coordinatorHash } = useWriteContract();

  const { isLoading: isWithdrawing, isSuccess: withdrawSuccess } = useWaitForTransactionReceipt({
    hash: withdrawHash,
  });

  const { isLoading: isTransferring, isSuccess: transferSuccess } = useWaitForTransactionReceipt({
    hash: transferHash,
  });

  const { isLoading: isSettingCoordinator, isSuccess: coordinatorSuccess } = useWaitForTransactionReceipt({
    hash: coordinatorHash,
  });

  useEffect(() => {
    if (withdrawSuccess) {
      toast.success(t('toast.withdrawSuccess'));
      setContractUsdcBalance(0n);
    }
  }, [withdrawSuccess, t]);

  useEffect(() => {
    if (transferSuccess) {
      toast.success(t('toast.transferInitiated'));
      setNewOwner('');
    }
  }, [transferSuccess, t]);

  useEffect(() => {
    if (coordinatorSuccess) {
      toast.success(t('toast.coordinatorUpdated'));
      setNewCoordinator('');
    }
  }, [coordinatorSuccess, t]);

  const isOwner = address && owner && address.toLowerCase() === owner.toLowerCase();

  const handleQueryNftBinding = async () => {
    if (!queryTokenId) return;
    
    setIsQuerying(true);
    setQueryResult(null);
    
    try {
      // Step 1: Get NFT owner
      const nftOwner = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'ownerOf',
        args: [BigInt(queryTokenId)],
      });
      
      // Step 2: Get bound user ID for that owner
      const boundUserId = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'getBoundUserId',
        args: [nftOwner],
      });

      // Step 3: Get token rarity
      const rarity = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'tokenRarity',
        args: [BigInt(queryTokenId)],
      });
      
      setQueryResult({
        owner: nftOwner,
        boundUserId: boundUserId,
        rarity: Number(rarity),
      });
    } catch (error) {
      console.error('Query failed:', error);
      setQueryResult({
        owner: '',
        boundUserId: 0n,
        rarity: 0,
        error: t('admin.tokenNotExist'),
      });
    } finally {
      setIsQuerying(false);
    }
  };

  const handleWithdraw = () => {
    withdrawUSDC({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'withdrawUSDC',
    }, {
      onError: (error) => {
        toast.error(t('toast.withdrawFailed') + error.message);
      },
    });
  };

  const handleTransferOwnership = () => {
    if (!newOwner || !isAddress(newOwner)) {
      toast.error(t('toast.invalidAddress'));
      return;
    }
    transferOwnership({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'transferOwnership',
      args: [newOwner as `0x${string}`],
    }, {
      onError: (error) => {
        toast.error(t('toast.transferFailed') + error.message);
      },
    });
  };

  const handleSetCoordinator = () => {
    if (!newCoordinator || !isAddress(newCoordinator)) {
      toast.error(t('toast.invalidAddress'));
      return;
    }
    setCoordinator({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'setCoordinator',
      args: [newCoordinator as `0x${string}`],
    }, {
      onError: (error) => {
        toast.error(t('toast.updateFailed') + error.message);
      },
    });
  };

  if (!isConnected) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Shield className="mb-4 h-16 w-16 text-muted-foreground" />
          <h2 className="mb-2 text-2xl font-semibold">{t('admin.accessRequired')}</h2>
          <p className="text-muted-foreground">
            {t('admin.accessRequiredDesc')}
          </p>
        </div>
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <AlertTriangle className="mb-4 h-16 w-16 text-amber-500" />
          <h2 className="mb-2 text-2xl font-semibold">{t('admin.accessDenied')}</h2>
          <p className="text-muted-foreground">
            {t('admin.accessDeniedDesc')}
          </p>
          <p className="mt-4 font-mono text-xs text-muted-foreground">
            {t('admin.owner')}: {owner}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/20">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">{t('admin.title')}</h1>
              <p className="text-sm text-muted-foreground">{t('admin.description')}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Contract Stats */}
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Star className="h-5 w-5 fill-primary/30 text-primary" />
                {t('admin.contractStats')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-secondary/50 p-3">
                  <div className="text-xs text-muted-foreground">{t('admin.totalMinted')}</div>
                  <div className="text-xl font-semibold">{totalMinted?.toString() || '0'}</div>
                </div>
                <div className="rounded-lg bg-secondary/50 p-3">
                  <div className="text-xs text-muted-foreground">{t('admin.maxSupply')}</div>
                  <div className="text-xl font-semibold">{maxSupply?.toString() || '300'}</div>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('admin.contract')}</span>
                  <span className="font-mono text-xs">{CONTRACT_ADDRESS.slice(0, 10)}...</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('admin.owner')}</span>
                  <span className="font-mono text-xs">{owner?.slice(0, 10)}...</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('admin.vrfSubscription')}</span>
                  <span className="font-mono text-xs">{subscriptionId?.toString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Withdraw USDC */}
          <Card className="border-accent/20 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <DollarSign className="h-5 w-5 text-green-500" />
                {t('admin.withdrawUsdc')}
              </CardTitle>
              <CardDescription>
                {t('admin.withdrawDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg bg-green-500/10 p-4 text-center">
                <div className="text-xs text-muted-foreground">{t('admin.contractBalance')}</div>
                <div className="text-2xl font-bold text-green-500">
                  {formatUnits(contractUsdcBalance, 6)} USDC
                </div>
              </div>
              <Button
                onClick={handleWithdraw}
                disabled={isWithdrawing || contractUsdcBalance === 0n}
                className="w-full"
              >
                {isWithdrawing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t('admin.withdrawing')}
                  </>
                ) : (
                  <>
                    <Wallet className="mr-2 h-4 w-4" />
                    {t('admin.withdrawAll')}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Transfer Ownership */}
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <UserPlus className="h-5 w-5 text-blue-500" />
                {t('admin.transferOwnership')}
              </CardTitle>
              <CardDescription>
                {t('admin.transferDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="newOwner">{t('admin.newOwnerAddress')}</Label>
                <Input
                  id="newOwner"
                  placeholder="0x..."
                  value={newOwner}
                  onChange={(e) => setNewOwner(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>
              <Button
                onClick={handleTransferOwnership}
                disabled={isTransferring || !newOwner}
                variant="outline"
                className="w-full bg-transparent"
              >
                {isTransferring ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t('admin.transferring')}
                  </>
                ) : (
                  <>
                    <UserPlus className="mr-2 h-4 w-4" />
                    {t('admin.initiateTransfer')}
                  </>
                )}
              </Button>
              <p className="text-xs text-muted-foreground">
                {t('admin.transferNote')}
              </p>
            </CardContent>
          </Card>

          {/* Query NFT Binding */}
          <Card className="border-purple-500/20 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Search className="h-5 w-5 text-purple-500" />
                {t('admin.queryNftBinding')}
              </CardTitle>
              <CardDescription>
                {t('admin.queryNftBindingDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="queryTokenId">{t('admin.tokenId')}</Label>
                <div className="flex gap-2">
                  <Input
                    id="queryTokenId"
                    type="number"
                    placeholder={t('admin.enterTokenId')}
                    value={queryTokenId}
                    onChange={(e) => setQueryTokenId(e.target.value)}
                    min="1"
                    className="font-mono text-sm"
                  />
                  <Button
                    onClick={handleQueryNftBinding}
                    disabled={isQuerying || !queryTokenId}
                  >
                    {isQuerying ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
              
              {queryResult && (
                <div className="rounded-lg bg-secondary/50 p-4 space-y-3">
                  <div className="text-sm font-medium text-foreground">{t('admin.queryResult')}</div>
                  {queryResult.error ? (
                    <div className="text-sm text-red-500">{queryResult.error}</div>
                  ) : (
                    <>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">{t('admin.nftRarity')}</span>
                          <span className={
                            queryResult.rarity === 2 ? 'font-semibold text-amber-400' :
                            queryResult.rarity === 1 ? 'font-semibold text-blue-400' :
                            'text-zinc-400'
                          }>
                            {queryResult.rarity === 2 ? t('mint.legendary') :
                             queryResult.rarity === 1 ? t('mint.rare') :
                             t('mint.common')}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">{t('admin.nftOwner')}</span>
                          <span className="font-mono text-xs">{queryResult.owner}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">{t('admin.ownerBoundUserId')}</span>
                          <span className={queryResult.boundUserId > 0n ? 'font-mono text-primary' : 'text-muted-foreground'}>
                            {queryResult.boundUserId > 0n ? queryResult.boundUserId.toString() : t('admin.notBound')}
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* VRF Settings */}
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Settings className="h-5 w-5 text-primary" />
                {t('admin.vrfSettings')}
              </CardTitle>
              <CardDescription>
                {t('admin.vrfDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 rounded-lg bg-secondary/50 p-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('admin.currentCoordinator')}</span>
                  <span className="font-mono">{vrfCoordinator?.slice(0, 10)}...</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('admin.keyHash')}</span>
                  <span className="font-mono">{keyHash?.slice(0, 10)}...</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="newCoordinator">{t('admin.newVrfCoordinator')}</Label>
                <Input
                  id="newCoordinator"
                  placeholder="0x..."
                  value={newCoordinator}
                  onChange={(e) => setNewCoordinator(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>
              <Button
                onClick={handleSetCoordinator}
                disabled={isSettingCoordinator || !newCoordinator}
                variant="outline"
                className="w-full bg-transparent"
              >
                {isSettingCoordinator ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t('admin.updating')}
                  </>
                ) : (
                  <>
                    <Hash className="mr-2 h-4 w-4" />
                    {t('admin.updateCoordinator')}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
